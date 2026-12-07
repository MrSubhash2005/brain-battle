import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser, jsonDatabaseError, jsonError } from "@/lib/auth/session-user";
import { calculateLevelFromXp } from "@/lib/data/constants";
import {
  completeMatchSessionViaRpc,
  findGameSessionById,
  findUserById,
  saveGameResult,
  saveGameSession,
  updateUser,
} from "@/lib/db/repository";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { calculateMatchXp, determineMatchWinner } from "@/lib/game/engine";
import {
  evaluateAndGrantAchievements,
  recordMatchLearningProgress,
} from "@/lib/services/progression";
import type { GameResultRecord } from "@/types";

const finishSchema = z.object({
  sessionId: z.string().min(1),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = finishSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("sessionId is required", 400);
  }

  try {
    const session = await findGameSessionById(parsed.data.sessionId);
    if (!session) {
      return jsonError("Game session not found.", 404);
    }

    if (session.userId) {
      const user = await getAuthenticatedUser();
      if (!user || user.id !== session.userId) {
        return jsonError("Unauthorized to finish this match.", 403);
      }
    }

    const totalQuestions = session.attempts.length;
    const correctCount = session.attempts.filter((a) => a.player1Correct).length;
    const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const averageTimeMs =
      totalQuestions > 0
        ? Math.round(
            session.attempts.reduce((sum, a) => sum + a.player1TimeMs, 0) / totalQuestions
          )
        : 0;

    // Idempotency guard: if already completed, return saved summary without double-awarding XP
    if (session.status === "completed") {
      return NextResponse.json({
        ok: true,
        summary: {
          sessionId: session.id,
          winner: session.winner,
          ropePosition: session.ropePosition,
          player1Score: session.player1Score,
          player2Score: session.player2Score,
          correctCount,
          totalQuestions,
          accuracy,
          averageTimeMs,
          xpEarned: session.xpEarned ?? 0,
          newlyUnlockedAchievements: session.newlyUnlockedAchievements ?? [],
          attempts: session.attempts,
        },
      });
    }

    if (session.attempts.length < session.questionIds.length) {
      return jsonError("Match cannot be finished before all questions are resolved.", 400);
    }

    let winner = determineMatchWinner(
      session.ropePosition,
      session.player1Score,
      session.player2Score
    );

    let xpEarned = calculateMatchXp({
      winner,
      correctCount,
      totalQuestions,
      config: session.config,
    });

    let newlyUnlockedAchievements: string[] = [];

    if (!process.env.VITEST && !isSupabaseAdminConfigured()) {
      const rpcResult = await completeMatchSessionViaRpc(session.id);
      winner = rpcResult.winner ?? winner;
      xpEarned = rpcResult.xpEarned;
      newlyUnlockedAchievements = rpcResult.newlyUnlockedAchievements;
    } else {
      if (session.userId) {
        const user = await findUserById(session.userId);
        if (user) {
          const resultRecord: GameResultRecord = {
            id: crypto.randomUUID(),
            sessionId: session.id,
            userId: user.id,
            mode: session.config.mode,
            classLevel: session.config.classLevel,
            subject: session.config.subject,
            difficulty: session.config.difficulty,
            aiDifficulty: session.config.mode === "pvc" ? session.config.aiDifficulty : undefined,
            player1Name: session.config.player1Name,
            player2Name: session.config.player2Name,
            player1Score: session.player1Score,
            player2Score: session.player2Score,
            finalRopePosition: session.ropePosition,
            winner,
            totalQuestions,
            correctCount,
            accuracy,
            averageTimeMs,
            xpEarned,
            createdAt: new Date().toISOString(),
          };

          await saveGameResult(resultRecord);

          const nextXp = user.xp + xpEarned;
          const { level } = calculateLevelFromXp(nextXp);
          const nextCurrentStreak =
            winner === "player1"
              ? user.stats.currentStreak + 1
              : winner === "tie"
              ? user.stats.currentStreak
              : 0;

          const updatedUser = await updateUser(user.id, {
            xp: nextXp,
            level,
            stats: {
              ...user.stats,
              totalGames: user.stats.totalGames + 1,
              wins: user.stats.wins + (winner === "player1" ? 1 : 0),
              losses: user.stats.losses + (winner === "player2" ? 1 : 0),
              ties: user.stats.ties + (winner === "tie" ? 1 : 0),
              questionsAnswered: user.stats.questionsAnswered + totalQuestions,
              correctAnswers: user.stats.correctAnswers + correctCount,
              currentStreak: nextCurrentStreak,
              bestStreak: Math.max(user.stats.bestStreak, nextCurrentStreak),
            },
          });

          const progress = await recordMatchLearningProgress(user.id, session);
          if (updatedUser) {
            const ach = await evaluateAndGrantAchievements({
              user: updatedUser,
              progress,
              latestMatchCorrect: correctCount,
              latestMatchTotal: totalQuestions,
            });
            newlyUnlockedAchievements = ach.unlockedIds;
          }
        }
      }

      session.status = "completed";
      session.winner = winner;
      session.xpEarned = xpEarned;
      session.newlyUnlockedAchievements = newlyUnlockedAchievements;
      session.completedAt = new Date().toISOString();
      await saveGameSession(session);
    }

    return NextResponse.json({
      ok: true,
      summary: {
        sessionId: session.id,
        winner,
        ropePosition: session.ropePosition,
        player1Score: session.player1Score,
        player2Score: session.player2Score,
        correctCount,
        totalQuestions,
        accuracy,
        averageTimeMs,
        xpEarned,
        newlyUnlockedAchievements,
        attempts: session.attempts,
      },
    });
  } catch (err) {
    return jsonDatabaseError(err, "Unable to complete match and save results.");
  }
}

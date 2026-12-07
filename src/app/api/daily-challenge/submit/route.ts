import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser, jsonDatabaseError, jsonError } from "@/lib/auth/session-user";
import { calculateLevelFromXp } from "@/lib/data/constants";
import { getQuestionById } from "@/lib/data/questions";
import {
  getDailyAttempt,
  getLearningProgress,
  saveDailyAttempt,
  saveLearningProgress,
  submitDailyChallengeViaRpc,
  updateUser,
} from "@/lib/db/repository";
import { isAnswerCorrect } from "@/lib/game/engine";
import {
  getOrCreateDailyChallenge,
  getPreviousDateKey,
  getServerDateKey,
} from "@/lib/services/daily-challenge";
import {
  evaluateAndGrantAchievements,
  getEligibleAchievementIds,
} from "@/lib/services/progression";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import type { ClassLevel, DailyChallengeAttempt } from "@/types";

const submitSchema = z.object({
  classLevel: z.coerce.number().int().min(1).max(8).optional() as z.ZodType<ClassLevel | undefined>,
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      answer: z.string().max(120).nullable(),
    })
  ),
  timeTakenMs: z.number().int().min(100).max(600000).default(15000),
});

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return jsonError("Please log in to submit and save your Daily Challenge reward.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid Daily Challenge submission.", 400);
  }

  try {
    const dateKey = getServerDateKey();
    const alreadyCompleted = await getDailyAttempt(user.id, dateKey);
    if (alreadyCompleted) {
      return jsonError(
        "You have already completed today's Daily Challenge! Come back tomorrow for a fresh set.",
        409
      );
    }

    const classLevel = parsed.data.classLevel ?? user.classLevel;
    const { challenge } = await getOrCreateDailyChallenge(classLevel, dateKey);

    const answerMap = new Map(parsed.data.answers.map((a) => [a.questionId, a.answer]));

    const review: Array<{
      questionId: string;
      prompt: string;
      submitted: string | null;
      correctAnswer: string;
      isCorrect: boolean;
      explanation: string;
    }> = [];

    let correctCount = 0;
    const progress = await getLearningProgress(user.id);

    for (const qId of challenge.questionIds) {
      const q = getQuestionById(qId);
      if (!q) continue;
      const submitted = answerMap.get(qId) ?? null;
      const correct = isAnswerCorrect(q, submitted);
      if (correct) correctCount += 1;

      progress.bySubject[q.subject].attempted += 1;
      if (correct) progress.bySubject[q.subject].correct += 1;
      progress.byDifficulty[q.difficulty].attempted += 1;
      if (correct) progress.byDifficulty[q.difficulty].correct += 1;

      review.push({
        questionId: q.id,
        prompt: q.prompt,
        submitted,
        correctAnswer: q.correctAnswer,
        isCorrect: correct,
        explanation: q.explanation,
      });
    }

    progress.updatedAt = new Date().toISOString();

    const totalQuestions = review.length;
    const score = correctCount * 20 + Math.max(0, Math.round((60000 - parsed.data.timeTakenMs) / 2000));
    const accuracyRatio = totalQuestions > 0 ? correctCount / totalQuestions : 0;
    const xpEarned = Math.round(challenge.bonusXp * Math.max(0.4, accuracyRatio) + correctCount * 10);

    const yesterday = getPreviousDateKey(dateKey);
    const nextDailyStreak =
      user.stats.lastDailyChallengeDate === yesterday
        ? user.stats.dailyChallengeStreak + 1
        : 1;

    const attempt: DailyChallengeAttempt = {
      id: crypto.randomUUID(),
      userId: user.id,
      displayName: user.displayName,
      avatar: user.avatar,
      classLevel,
      dateKey,
      score,
      correctCount,
      totalQuestions,
      timeTakenMs: parsed.data.timeTakenMs,
      xpEarned,
      createdAt: new Date().toISOString(),
    };

    let unlockedAchievements: string[] = [];

    if (!process.env.VITEST && !isSupabaseAdminConfigured()) {
      const candidateAchievements = getEligibleAchievementIds({
        stats: {
          ...user.stats,
          questionsAnswered: user.stats.questionsAnswered + totalQuestions,
          correctAnswers: user.stats.correctAnswers + correctCount,
          dailyChallengeStreak: nextDailyStreak,
          lastDailyChallengeDate: dateKey,
        },
        progress,
        dailyChallengeAccuracy: accuracyRatio,
      });

      unlockedAchievements = await submitDailyChallengeViaRpc({
        classLevel,
        dateKey,
        score,
        correctCount,
        totalQuestions,
        timeTakenMs: parsed.data.timeTakenMs,
        xpEarned,
        nextStreak: nextDailyStreak,
        progress,
        candidateAchievements,
      });
    } else {
      await saveLearningProgress(progress);
      await saveDailyAttempt(attempt);

      const nextXp = user.xp + xpEarned;
      const { level } = calculateLevelFromXp(nextXp);
      const updatedUser = await updateUser(user.id, {
        xp: nextXp,
        level,
        stats: {
          ...user.stats,
          questionsAnswered: user.stats.questionsAnswered + totalQuestions,
          correctAnswers: user.stats.correctAnswers + correctCount,
          dailyChallengeStreak: nextDailyStreak,
          lastDailyChallengeDate: dateKey,
        },
      });

      if (updatedUser) {
        const ach = await evaluateAndGrantAchievements({
          user: updatedUser,
          progress,
          dailyChallengeAccuracy: accuracyRatio,
        });
        unlockedAchievements = ach.unlockedIds;
      }
    }

    return NextResponse.json({
      ok: true,
      attempt,
      review,
      dailyStreak: nextDailyStreak,
      unlockedAchievements,
    });
  } catch (err) {
    return jsonDatabaseError(err, "Unable to submit Daily Challenge. Please try again.");
  }
}

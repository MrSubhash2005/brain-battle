import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAuthenticatedUser, jsonDatabaseError, jsonError } from "@/lib/auth/session-user";
import { selectQuestionsForMatch, toPublicQuestion } from "@/lib/data/questions";
import { listStoredQuestions, saveGameSession } from "@/lib/db/repository";
import { gameStartSchema, type GameSession } from "@/types";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = gameStartSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid game setup", 400);
  }

  try {
    const user = await getAuthenticatedUser();
    const extraVerified = await listStoredQuestions(true);
    const questions = selectQuestionsForMatch({
      classLevel: parsed.data.classLevel,
      subject: parsed.data.subject,
      difficulty: parsed.data.difficulty,
      count: parsed.data.questionCount,
      extraVerifiedQuestions: extraVerified,
    });

    if (questions.length === 0) {
      return jsonError("No questions available for the chosen filters.", 404);
    }

    const player1Name =
      parsed.data.player1Name.trim() || user?.displayName || "Player 1";
    const player2Name =
      parsed.data.mode === "pvc"
        ? `Robo Brain (${parsed.data.aiDifficulty.toUpperCase()})`
        : parsed.data.player2Name.trim() || "Player 2";

    const session: GameSession = {
      id: crypto.randomUUID(),
      userId: user?.id ?? null,
      config: {
        ...parsed.data,
        questionCount: questions.length,
        player1Name,
        player2Name,
      },
      questionIds: questions.map((q) => q.id),
      currentIndex: 0,
      ropePosition: 0,
      player1Score: 0,
      player2Score: 0,
      player1Streak: 0,
      player2Streak: 0,
      questionStartedAt: Date.now(),
      attempts: [],
      status: "active",
      createdAt: new Date().toISOString(),
    };

    await saveGameSession(session);

    return NextResponse.json(
      {
        ok: true,
        session: {
          id: session.id,
          config: session.config,
          currentIndex: session.currentIndex,
          ropePosition: session.ropePosition,
          player1Score: session.player1Score,
          player2Score: session.player2Score,
          status: session.status,
        },
        questions: questions.map((q) =>
          toPublicQuestion(q, session.config.secondsPerQuestion)
        ),
      },
      { status: 201 }
    );
  } catch (err) {
    return jsonDatabaseError(err, "Unable to start match. Please try again.");
  }
}

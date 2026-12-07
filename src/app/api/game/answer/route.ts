import { NextResponse } from "next/server";
import { getAuthenticatedUser, jsonDatabaseError, jsonError } from "@/lib/auth/session-user";
import { getQuestionById } from "@/lib/data/questions";
import {
  findGameSessionById,
  listStoredQuestions,
  recordMatchRound,
} from "@/lib/db/repository";
import { evaluateRound } from "@/lib/game/engine";
import { gameAnswerSchema, type QuestionAttempt } from "@/types";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = gameAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid answer submission", 400);
  }

  try {
    const session = await findGameSessionById(parsed.data.sessionId);
    if (!session) {
      return jsonError("Game session not found.", 404);
    }

    if (session.userId) {
      const user = await getAuthenticatedUser();
      if (!user || user.id !== session.userId) {
        return jsonError("Unauthorized to submit answers for this match.", 403);
      }
    }

    if (session.status !== "active") {
      return jsonError("This game session has already finished.", 409);
    }

    // Strictly block duplicate submissions or replaying older question indices
    if (parsed.data.questionIndex !== session.currentIndex) {
      return jsonError(
        `Question index mismatch. Expected ${session.currentIndex}, got ${parsed.data.questionIndex}.`,
        409
      );
    }

    const questionId = session.questionIds[session.currentIndex];
    if (!questionId) {
      return jsonError("No active question at current index.", 400);
    }

    const extraQuestions = await listStoredQuestions(true);
    const question = getQuestionById(questionId, extraQuestions);
    if (!question) {
      return jsonError("Question definition missing.", 500);
    }

    const now = Date.now();
    const serverElapsedMs = Math.max(0, now - session.questionStartedAt);
    const effectiveP1TimeMs =
      session.config.mode === "pvc"
        ? Math.max(
            parsed.data.player1TimeMs,
            Math.min(serverElapsedMs, parsed.data.player1TimeMs + 500)
          )
        : parsed.data.player1TimeMs;

    const evaluation = evaluateRound({
      question,
      secondsPerQuestion: session.config.secondsPerQuestion,
      currentRope: session.ropePosition,
      player1Answer: parsed.data.player1Answer,
      player1TimeMs: effectiveP1TimeMs,
      player2Answer: parsed.data.player2Answer ?? null,
      player2TimeMs: parsed.data.player2TimeMs ?? session.config.secondsPerQuestion * 1000,
      mode: session.config.mode,
      aiDifficulty: session.config.aiDifficulty,
    });

    const attempt: QuestionAttempt = {
      questionIndex: session.currentIndex,
      questionId: question.id,
      prompt: question.prompt,
      topic: question.topic,
      subject: question.subject,
      difficulty: question.difficulty,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      player1Answer: evaluation.player1Answer,
      player1Correct: evaluation.player1Correct,
      player1TimeMs: evaluation.player1TimeMs,
      player1TimedOut: evaluation.player1TimedOut,
      player2Answer: evaluation.player2Answer,
      player2Correct: evaluation.player2Correct,
      player2TimeMs: evaluation.player2TimeMs,
      player2TimedOut: evaluation.player2TimedOut,
      ropeDelta: evaluation.ropeDelta,
      ropeAfter: evaluation.ropeAfter,
    };

    session.attempts.push(attempt);
    session.ropePosition = evaluation.ropeAfter;
    session.player1Score += evaluation.player1Points;
    session.player2Score += evaluation.player2Points;
    session.player1Streak = evaluation.player1Correct ? session.player1Streak + 1 : 0;
    session.player2Streak = evaluation.player2Correct ? session.player2Streak + 1 : 0;
    session.currentIndex += 1;
    session.questionStartedAt = Date.now();

    const isMatchComplete = session.currentIndex >= session.questionIds.length;

    await recordMatchRound({
      session,
      attempt,
      player1Points: evaluation.player1Points,
      player2Points: evaluation.player2Points,
    });

    return NextResponse.json({
      ok: true,
      attempt,
      state: {
        currentIndex: session.currentIndex,
        ropePosition: session.ropePosition,
        player1Score: session.player1Score,
        player2Score: session.player2Score,
        player1Streak: session.player1Streak,
        player2Streak: session.player2Streak,
        isMatchComplete,
      },
    });
  } catch (err) {
    return jsonDatabaseError(err, "Unable to save round answer. Please try again.");
  }
}

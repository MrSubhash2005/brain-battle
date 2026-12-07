import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser, jsonError } from "@/lib/auth/session-user";
import { getQuestionById } from "@/lib/data/questions";
import { getLearningProgress, listStoredQuestions, saveLearningProgress } from "@/lib/db/repository";
import { isAnswerCorrect } from "@/lib/game/engine";

const practiceAnswerSchema = z.object({
  questionId: z.string().min(1),
  answer: z.string().max(120).nullable(),
  timeMs: z.number().int().min(0).max(120000).default(3000),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = practiceAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid answer payload", 400);
  }

  const extra = await listStoredQuestions(true);
  const question = getQuestionById(parsed.data.questionId, extra);
  if (!question) {
    return jsonError("Question not found", 404);
  }

  const correct = isAnswerCorrect(question, parsed.data.answer);

  const user = await getAuthenticatedUser();
  if (user) {
    const progress = await getLearningProgress(user.id);
    progress.bySubject[question.subject].attempted += 1;
    if (correct) progress.bySubject[question.subject].correct += 1;
    progress.bySubject[question.subject].totalTimeMs += parsed.data.timeMs;

    progress.byDifficulty[question.difficulty].attempted += 1;
    if (correct) progress.byDifficulty[question.difficulty].correct += 1;

    const key = `${question.subject}::${question.topic}`;
    if (!progress.topics[key]) {
      progress.topics[key] = {
        subject: question.subject,
        topic: question.topic,
        attempted: 0,
        correct: 0,
        totalTimeMs: 0,
      };
    }
    progress.topics[key].attempted += 1;
    if (correct) progress.topics[key].correct += 1;
    progress.topics[key].totalTimeMs += parsed.data.timeMs;
    progress.updatedAt = new Date().toISOString();
    await saveLearningProgress(progress);
  }

  return NextResponse.json({
    ok: true,
    questionId: question.id,
    isCorrect: correct,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation,
  });
}

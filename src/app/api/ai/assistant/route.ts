import { NextResponse } from "next/server";
import { z } from "zod";
import { getLearningAssistantHelp } from "@/lib/ai/claude";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { getAuthenticatedUser, jsonError } from "@/lib/auth/session-user";
import { getQuestionById } from "@/lib/data/questions";
import { listStoredQuestions } from "@/lib/db/repository";
import type { ClassLevel } from "@/types";

const assistantSchema = z.object({
  questionId: z.string().min(1),
  mode: z.enum(["hint", "explain"]).default("explain"),
  studentAnswer: z.string().max(120).nullable().optional(),
});

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  const ip = getClientIp(request);
  const rl = checkRateLimit(`ai-assist:${user?.id ?? ip}`, 15, 60_000);
  if (!rl.allowed) {
    return jsonError(`Too many helper requests. Try again in ${rl.retryAfterSeconds}s.`, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = assistantSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid assistant request", 400);
  }

  const extra = await listStoredQuestions(true);
  const question = getQuestionById(parsed.data.questionId, extra);
  if (!question) {
    return jsonError("Question not found", 404);
  }

  const result = await getLearningAssistantHelp({
    userId: user?.id,
    classLevel: (user?.classLevel ?? question.classLevel) as ClassLevel,
    questionPrompt: question.prompt,
    studentAnswer: parsed.data.studentAnswer,
    correctAnswer: question.correctAnswer,
    baseExplanation: question.explanation,
    mode: parsed.data.mode,
  });

  return NextResponse.json({
    ok: true,
    ...result,
  });
}

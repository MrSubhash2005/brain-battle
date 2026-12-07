import { NextResponse } from "next/server";
import { generateQuestionsRequestSchema, generateQuestionsWithAi } from "@/lib/ai/claude";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { getAuthenticatedUser, jsonError } from "@/lib/auth/session-user";

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return jsonError("Please log in to use AI question generation.", 401);
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`ai-gen:${user.id}:${ip}`, 6, 60_000);
  if (!rl.allowed) {
    return jsonError(`AI rate limit reached. Try again in ${rl.retryAfterSeconds}s.`, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = generateQuestionsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid AI generation request", 400);
  }

  const result = await generateQuestionsWithAi({
    userId: user.id,
    ...parsed.data,
  });

  return NextResponse.json({
    ok: true,
    ...result,
  });
}

import crypto from "crypto";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { getAuthenticatedUser, jsonError } from "@/lib/auth/session-user";
import { saveFeedback } from "@/lib/db/repository";
import { feedbackSchema, type FeedbackEntry } from "@/types";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`feedback:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return jsonError(`Please wait ${rl.retryAfterSeconds}s before sending more feedback.`, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid feedback submission", 400);
  }

  const user = await getAuthenticatedUser();
  const entry: FeedbackEntry = {
    id: crypto.randomUUID(),
    userId: user?.id,
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };

  await saveFeedback(entry);

  return NextResponse.json(
    { ok: true, id: entry.id, message: "Thank you for your feedback!" },
    { status: 201 }
  );
}

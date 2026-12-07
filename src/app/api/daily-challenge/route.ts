import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session-user";
import { toPublicQuestion } from "@/lib/data/questions";
import { getDailyAttempt, listDailyLeaderboard } from "@/lib/db/repository";
import { getOrCreateDailyChallenge, getServerDateKey } from "@/lib/services/daily-challenge";
import type { ClassLevel } from "@/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const user = await getAuthenticatedUser();

  const rawClass = Number(searchParams.get("classLevel") ?? user?.classLevel ?? 4);
  const classLevel = (
    rawClass >= 1 && rawClass <= 8 ? Math.floor(rawClass) : 4
  ) as ClassLevel;

  const dateKey = getServerDateKey();
  const { challenge, questions } = await getOrCreateDailyChallenge(classLevel, dateKey);
  const [attempt, dailyLeaderboard] = await Promise.all([
    user ? getDailyAttempt(user.id, dateKey) : Promise.resolve(null),
    listDailyLeaderboard(dateKey, 15),
  ]);

  return NextResponse.json({
    ok: true,
    dateKey,
    challenge: {
      ...challenge,
      questionCount: questions.length,
    },
    questions: attempt ? [] : questions.map((q) => toPublicQuestion(q, 15)),
    completedToday: Boolean(attempt),
    existingAttempt: attempt,
    dailyLeaderboard: dailyLeaderboard.map((entry, idx) => ({
      rank: idx + 1,
      displayName: entry.displayName,
      avatar: entry.avatar,
      classLevel: entry.classLevel,
      score: entry.score,
      correctCount: entry.correctCount,
      totalQuestions: entry.totalQuestions,
      timeTakenMs: entry.timeTakenMs,
    })),
  });
}

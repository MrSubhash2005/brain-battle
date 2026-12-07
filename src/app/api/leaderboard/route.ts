import { NextResponse } from "next/server";
import { buildLeaderboard, type LeaderboardFilterPeriod } from "@/lib/services/leaderboard";
import { SUBJECTS, type ClassLevel, type SubjectId } from "@/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const rawClass = searchParams.get("classLevel");
  const classNum = rawClass ? Number(rawClass) : undefined;
  const classLevel =
    classNum && classNum >= 1 && classNum <= 8 ? (classNum as ClassLevel) : undefined;

  const rawSubject = searchParams.get("subject");
  const subject =
    rawSubject && SUBJECTS.includes(rawSubject as SubjectId)
      ? (rawSubject as SubjectId)
      : undefined;

  const rawPeriod = searchParams.get("period");
  const period: LeaderboardFilterPeriod =
    rawPeriod === "weekly" || rawPeriod === "monthly" ? rawPeriod : "all";

  const entries = await buildLeaderboard({
    classLevel,
    subject,
    period,
    limit: 25,
  });

  return NextResponse.json({
    ok: true,
    entries,
    filters: { classLevel: classLevel ?? null, subject: subject ?? null, period },
  });
}

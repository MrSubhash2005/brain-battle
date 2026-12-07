import { NextResponse } from "next/server";
import { getAuthenticatedUser, jsonError } from "@/lib/auth/session-user";
import { ACHIEVEMENTS, ADVENTURE_WORLDS, calculateLevelFromXp } from "@/lib/data/constants";
import {
  getDailyAttempt,
  getLearningProgress,
  getUserAchievements,
  getUserGameHistory,
  toSafeUser,
} from "@/lib/db/repository";
import { getServerDateKey } from "@/lib/services/daily-challenge";
import { buildLeaderboard } from "@/lib/services/leaderboard";
import { buildLearningRecommendations } from "@/lib/services/progression";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return jsonError("Authentication required.", 401);
  }

  const [history, progress, userAchievements, dailyAttempt, leaderboardPreview] =
    await Promise.all([
      getUserGameHistory(user.id, 30, 0),
      getLearningProgress(user.id),
      getUserAchievements(user.id),
      getDailyAttempt(user.id, getServerDateKey()),
      buildLeaderboard({ limit: 3 }),
    ]);

  const levelInfo = calculateLevelFromXp(user.xp);
  const recommendations = buildLearningRecommendations(progress);

  const weeklyActivity: Array<{ date: string; label: string; games: number; correct: number }> = [];
  const dayFormatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
  const now = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const dateKey = d.toISOString().slice(0, 10);
    const dayMatches = history.items.filter((m) => m.createdAt.startsWith(dateKey));
    weeklyActivity.push({
      date: dateKey,
      label: dayFormatter.format(d),
      games: dayMatches.length,
      correct: dayMatches.reduce((acc, m) => acc + m.correctCount, 0),
    });
  }

  const unlockedSet = new Set(userAchievements.map((a) => a.achievementId));
  const recentAchievements = userAchievements
    .sort((a, b) => (a.unlockedAt < b.unlockedAt ? 1 : -1))
    .slice(0, 4)
    .map((ua) => ({
      ...ua,
      definition: ACHIEVEMENTS.find((def) => def.id === ua.achievementId),
    }));

  const adventureWorlds = ADVENTURE_WORLDS.map((world) => {
    const subjectCorrect = progress.bySubject[world.id].correct;
    const completedLevels = world.levels.filter((l) => subjectCorrect >= l.requiredCorrect).length;
    return {
      id: world.id,
      name: world.name,
      subtitle: world.subtitle,
      accentColor: world.accentColor,
      subjectCorrect,
      completedLevels,
      totalLevels: world.levels.length,
    };
  });

  const accuracy =
    user.stats.questionsAnswered > 0
      ? Math.round((user.stats.correctAnswers / user.stats.questionsAnswered) * 100)
      : 0;

  return NextResponse.json({
    ok: true,
    user: toSafeUser(user),
    levelInfo,
    accuracy,
    recentMatches: history.items.slice(0, 5),
    totalMatchesRecorded: history.total,
    progress,
    recommendations,
    recentAchievements,
    unlockedAchievementCount: unlockedSet.size,
    totalAchievementCount: ACHIEVEMENTS.length,
    weeklyActivity,
    dailyChallengeCompletedToday: Boolean(dailyAttempt),
    leaderboardPreview,
    adventureWorlds,
  });
}

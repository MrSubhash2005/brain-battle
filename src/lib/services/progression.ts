import { ACHIEVEMENTS, SUBJECT_META, calculateLevelFromXp } from "@/lib/data/constants";
import {
  getLearningProgress,
  getUserAchievements,
  grantUserAchievement,
  saveLearningProgress,
  updateUser,
} from "@/lib/db/repository";
import type {
  AchievementDefinition,
  AvatarAccessory,
  DailyChallengeAttempt,
  Difficulty,
  GameResultRecord,
  GameSession,
  LearningProgress,
  SubjectId,
  UserAchievement,
  UserProfile,
} from "@/types";
import { SUBJECTS } from "@/types";

export async function recordMatchLearningProgress(
  userId: string,
  session: GameSession
): Promise<LearningProgress> {
  const progress = await getLearningProgress(userId);

  for (const attempt of session.attempts) {
    const subj = progress.bySubject[attempt.subject];
    subj.attempted += 1;
    if (attempt.player1Correct) subj.correct += 1;
    subj.totalTimeMs += attempt.player1TimeMs;

    const diff = progress.byDifficulty[attempt.difficulty];
    diff.attempted += 1;
    if (attempt.player1Correct) diff.correct += 1;

    const topicKey = `${attempt.subject}::${attempt.topic}`;
    if (!progress.topics[topicKey]) {
      progress.topics[topicKey] = {
        subject: attempt.subject,
        topic: attempt.topic,
        attempted: 0,
        correct: 0,
        totalTimeMs: 0,
      };
    }
    progress.topics[topicKey].attempted += 1;
    if (attempt.player1Correct) progress.topics[topicKey].correct += 1;
    progress.topics[topicKey].totalTimeMs += attempt.player1TimeMs;
  }

  progress.updatedAt = new Date().toISOString();
  await saveLearningProgress(progress);
  return progress;
}

export function getEligibleAchievementIds(params: {
  stats: UserProfile["stats"];
  progress: LearningProgress;
  latestMatchCorrect?: number;
  latestMatchTotal?: number;
  dailyChallengeAccuracy?: number;
}): string[] {
  const candidates: string[] = [];

  if (params.stats.totalGames >= 1) candidates.push("first_battle");
  if (params.stats.wins >= 1) candidates.push("first_victory");
  if (params.stats.totalGames >= 10) candidates.push("ten_games");
  if (params.stats.questionsAnswered >= 100) candidates.push("hundred_questions");

  if (
    params.latestMatchTotal &&
    params.latestMatchTotal > 0 &&
    params.latestMatchCorrect === params.latestMatchTotal
  ) {
    candidates.push("perfect_round");
  }

  const subjectBadges: Array<{ subject: SubjectId; id: string }> = [
    { subject: "mathematics", id: "maths_master" },
    { subject: "science", id: "science_explorer" },
    { subject: "general_knowledge", id: "gk_champion" },
    { subject: "reasoning", id: "reasoning_champion" },
  ];

  for (const item of subjectBadges) {
    const s = params.progress.bySubject[item.subject];
    if (s.attempted >= 25 && s.correct / s.attempted >= 0.8) {
      candidates.push(item.id);
    }
  }

  if (params.stats.dailyChallengeStreak >= 5) {
    candidates.push("five_day_streak");
  }
  if (params.dailyChallengeAccuracy !== undefined && params.dailyChallengeAccuracy >= 0.8) {
    candidates.push("daily_champion");
  }

  return candidates;
}

export async function evaluateAndGrantAchievements(params: {
  user: UserProfile;
  progress: LearningProgress;
  latestMatchCorrect?: number;
  latestMatchTotal?: number;
  dailyChallengeAccuracy?: number;
}): Promise<{ unlockedIds: string[]; bonusXp: number; unlockedAccessories: AvatarAccessory[] }> {
  const existing = await getUserAchievements(params.user.id);
  const owned = new Set(existing.map((a) => a.achievementId));

  const candidates = getEligibleAchievementIds({
    stats: params.user.stats,
    progress: params.progress,
    latestMatchCorrect: params.latestMatchCorrect,
    latestMatchTotal: params.latestMatchTotal,
    dailyChallengeAccuracy: params.dailyChallengeAccuracy,
  });

  const unlockedIds: string[] = [];
  const unlockedAccessories: AvatarAccessory[] = [];
  let bonusXp = 0;

  for (const id of candidates) {
    if (owned.has(id)) continue;
    const granted = await grantUserAchievement(params.user.id, id);
    if (granted) {
      unlockedIds.push(id);
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def) {
        bonusXp += def.xpReward;
        if (def.unlockAccessory && !params.user.unlockedAccessories.includes(def.unlockAccessory)) {
          unlockedAccessories.push(def.unlockAccessory);
        }
      }
    }
  }

  if (bonusXp > 0 || unlockedAccessories.length > 0) {
    const nextXp = params.user.xp + bonusXp;
    const { level } = calculateLevelFromXp(nextXp);
    await updateUser(params.user.id, {
      xp: nextXp,
      level,
      unlockedAccessories: Array.from(
        new Set([...params.user.unlockedAccessories, ...unlockedAccessories])
      ),
    });
  }

  return { unlockedIds, bonusXp, unlockedAccessories };
}

export interface LearningRecommendation {
  title: string;
  message: string;
  suggestedSubject: SubjectId;
  suggestedDifficulty: Difficulty;
  priority: "strength" | "focus" | "start";
}

export function buildLearningRecommendations(
  progress: LearningProgress
): LearningRecommendation[] {
  const recommendations: LearningRecommendation[] = [];

  const subjectStats = SUBJECTS.map((id) => {
    const s = progress.bySubject[id];
    const accuracy = s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : null;
    return { id, name: SUBJECT_META[id].name, attempted: s.attempted, correct: s.correct, accuracy };
  });

  const attemptedSubjects = subjectStats.filter((s) => s.attempted > 0);

  if (attemptedSubjects.length === 0) {
    return [
      {
        title: "Start Your First Battle",
        message:
          "Play your first 10-question match in any subject so Brain Battle can personalize your study tips!",
        suggestedSubject: "mathematics",
        suggestedDifficulty: "easy",
        priority: "start",
      },
    ];
  }

  // Strongest subject
  const strongest = [...attemptedSubjects].sort(
    (a, b) => (b.accuracy ?? 0) - (a.accuracy ?? 0)
  )[0];

  // Weakest topic across all topics with >= 1 attempt
  const topicEntries = Object.values(progress.topics).filter((t) => t.attempted > 0);
  const weakestTopic = [...topicEntries].sort(
    (a, b) => a.correct / a.attempted - b.correct / b.attempted
  )[0];

  if (strongest && strongest.accuracy !== null && strongest.accuracy >= 70) {
    const topicNote =
      weakestTopic && weakestTopic.correct / weakestTopic.attempted < 0.75
        ? `Try practising ${weakestTopic.topic.toLowerCase()} to improve further.`
        : `Challenge yourself on Hard difficulty in ${strongest.name} next!`;

    recommendations.push({
      title: `Great Momentum in ${strongest.name}`,
      message: `You are doing well in ${strongest.name} (${strongest.accuracy}% accuracy). ${topicNote}`,
      suggestedSubject: weakestTopic ? weakestTopic.subject : strongest.id,
      suggestedDifficulty: strongest.accuracy >= 85 ? "hard" : "medium",
      priority: "strength",
    });
  }

  if (weakestTopic && weakestTopic.correct / weakestTopic.attempted < 0.75) {
    const topicAcc = Math.round((weakestTopic.correct / weakestTopic.attempted) * 100);
    recommendations.push({
      title: `Focus Topic: ${weakestTopic.topic}`,
      message: `Your accuracy in ${weakestTopic.topic} (${SUBJECT_META[weakestTopic.subject].name}) is ${topicAcc}%. A quick practice round will boost your score!`,
      suggestedSubject: weakestTopic.subject,
      suggestedDifficulty: topicAcc < 45 ? "easy" : "medium",
      priority: "focus",
    });
  }

  // Unexplored subject
  const unexplored = subjectStats.find((s) => s.attempted === 0);
  if (unexplored) {
    recommendations.push({
      title: `Explore ${unexplored.name}`,
      message: `You haven't tried ${unexplored.name} yet! Battle in ${SUBJECT_META[unexplored.id].worldName} to unlock new stars and badges.`,
      suggestedSubject: unexplored.id,
      suggestedDifficulty: "easy",
      priority: "start",
    });
  }

  return recommendations.slice(0, 3);
}

export interface BadgeProgressItem {
  id: string;
  title: string;
  description: string;
  conditionLabel: string;
  xpReward: number;
  category: AchievementDefinition["category"];
  color: string;
  unlockAccessory?: AvatarAccessory;
  unlocked: boolean;
  unlockedAt?: string;
  currentValue: number;
  targetValue: number;
  progressPercent: number;
  metricLabel: string;
}

const SUBJECT_BADGE_MAP: Record<string, SubjectId> = {
  maths_master: "mathematics",
  science_explorer: "science",
  gk_champion: "general_knowledge",
  reasoning_champion: "reasoning",
};

export function buildPerformanceBadgeProgress(params: {
  stats: UserProfile["stats"];
  progress: LearningProgress;
  unlockedAchievements: UserAchievement[];
  recentMatches?: GameResultRecord[];
  dailyAttempts?: DailyChallengeAttempt[];
}): BadgeProgressItem[] {
  const unlockedMap = new Map(
    params.unlockedAchievements.map((u) => [u.achievementId, u.unlockedAt])
  );
  const hasPerfectMatch = Boolean(
    params.recentMatches?.some(
      (m) => m.totalQuestions > 0 && m.correctCount === m.totalQuestions
    )
  );
  const bestDailyPct = (params.dailyAttempts ?? []).reduce((best, a) => {
    const pct = a.totalQuestions > 0 ? Math.round((a.correctCount / a.totalQuestions) * 100) : 0;
    return Math.max(best, pct);
  }, 0);

  return ACHIEVEMENTS.map((def) => {
    const unlockedAt = unlockedMap.get(def.id);
    const unlocked = Boolean(unlockedAt);
    let currentValue = unlocked ? 1 : 0;
    let targetValue = 1;
    let metricLabel = unlocked ? "Unlocked!" : "In progress";

    const subjectKey = SUBJECT_BADGE_MAP[def.id];
    if (subjectKey) {
      const s = params.progress.bySubject[subjectKey];
      const acc = s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : 0;
      targetValue = 25;
      currentValue = Math.min(25, s.attempted);
      metricLabel = `${s.attempted}/25 answers • ${acc}% acc (need 80%+)`;
    } else if (def.id === "first_battle") {
      targetValue = 1;
      currentValue = Math.min(1, params.stats.totalGames);
      metricLabel = `${params.stats.totalGames}/1 match completed`;
    } else if (def.id === "first_victory") {
      targetValue = 1;
      currentValue = Math.min(1, params.stats.wins);
      metricLabel = `${params.stats.wins}/1 battle won`;
    } else if (def.id === "ten_games") {
      targetValue = 10;
      currentValue = Math.min(10, params.stats.totalGames);
      metricLabel = `${params.stats.totalGames}/10 matches completed`;
    } else if (def.id === "hundred_questions") {
      targetValue = 100;
      currentValue = Math.min(100, params.stats.questionsAnswered);
      metricLabel = `${params.stats.questionsAnswered}/100 questions answered`;
    } else if (def.id === "perfect_round") {
      targetValue = 100;
      const bestMatchAcc = (params.recentMatches ?? []).reduce(
        (best, m) => Math.max(best, m.accuracy),
        0
      );
      currentValue = unlocked || hasPerfectMatch ? 100 : bestMatchAcc;
      metricLabel =
        unlocked || hasPerfectMatch
          ? "100% accuracy achieved!"
          : `Best match accuracy: ${bestMatchAcc}% / 100%`;
    } else if (def.id === "five_day_streak") {
      targetValue = 5;
      currentValue = Math.min(5, params.stats.dailyChallengeStreak);
      metricLabel = `${params.stats.dailyChallengeStreak}/5 consecutive days`;
    } else if (def.id === "daily_champion") {
      targetValue = 80;
      currentValue = unlocked ? 80 : Math.min(80, bestDailyPct);
      metricLabel = unlocked
        ? "Daily 80%+ achieved!"
        : `Best Daily accuracy: ${bestDailyPct}% / 80%`;
    }

    const progressPercent = unlocked
      ? 100
      : Math.max(0, Math.min(99, Math.round((currentValue / Math.max(1, targetValue)) * 100)));

    return {
      id: def.id,
      title: def.title,
      description: def.description,
      conditionLabel: def.conditionLabel,
      xpReward: def.xpReward,
      category: def.category,
      color: def.color,
      unlockAccessory: def.unlockAccessory,
      unlocked,
      unlockedAt,
      currentValue,
      targetValue,
      progressPercent,
      metricLabel,
    };
  });
}

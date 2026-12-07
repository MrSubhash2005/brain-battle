import { selectDailyQuestions, getQuestionById } from "@/lib/data/questions";
import {
  getDailyChallengeRecord,
  saveDailyChallengeRecord,
} from "@/lib/db/repository";
import type { ClassLevel, DailyChallenge, Question } from "@/types";

const DAILY_THEMES = [
  "Lightning Warmup",
  "Smart Scholar Sprint",
  "All-Rounder Arena",
  "Quick-Thinker Quest",
  "Champion's Brain Boost",
  "Weekend Mind Tug",
  "Curiosity Spark",
];

/**
 * Server-side UTC date key (YYYY-MM-DD) to prevent client clock tampering.
 */
export function getServerDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - 1);
  return dt.toISOString().slice(0, 10);
}

export async function getOrCreateDailyChallenge(
  classLevel: ClassLevel,
  dateKey = getServerDateKey()
): Promise<{ challenge: DailyChallenge; questions: Question[] }> {
  const existing = await getDailyChallengeRecord(dateKey, classLevel);
  if (existing) {
    const resolved = existing.questionIds
      .map((id) => getQuestionById(id))
      .filter((q): q is Question => Boolean(q));
    if (resolved.length > 0) {
      return { challenge: existing, questions: resolved };
    }
  }

  const questions = selectDailyQuestions(dateKey, classLevel, 5);
  const dayNum = Number(dateKey.replace(/-/g, "")) + classLevel;
  const theme = DAILY_THEMES[dayNum % DAILY_THEMES.length];

  const challenge: DailyChallenge = {
    dateKey,
    classLevel,
    title: `Daily Brain Challenge — Class ${classLevel}`,
    theme,
    questionIds: questions.map((q) => q.id),
    bonusXp: 80,
  };

  await saveDailyChallengeRecord(challenge);
  return { challenge, questions };
}

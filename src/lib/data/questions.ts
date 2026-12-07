import type { ClassLevel, Difficulty, PublicQuestion, Question, SubjectId } from "@/types";
import { MATH_QUESTIONS } from "./questions-math";
import { SCIENCE_QUESTIONS } from "./questions-science";
import { GK_QUESTIONS } from "./questions-gk";
import { REASONING_QUESTIONS } from "./questions-reasoning";
import { EXTRA_MATH_AND_SCIENCE_QUESTIONS } from "./questions-extra-1";
import { EXTRA_GK_AND_REASONING_QUESTIONS } from "./questions-extra-2";

export const CURATED_QUESTIONS: Question[] = [
  ...MATH_QUESTIONS,
  ...SCIENCE_QUESTIONS,
  ...GK_QUESTIONS,
  ...REASONING_QUESTIONS,
  ...EXTRA_MATH_AND_SCIENCE_QUESTIONS,
  ...EXTRA_GK_AND_REASONING_QUESTIONS,
];

const QUESTION_MAP = new Map<string, Question>(
  CURATED_QUESTIONS.map((q) => [q.id, q])
);

export function getQuestionById(id: string, extraQuestions: Question[] = []): Question | undefined {
  return QUESTION_MAP.get(id) ?? extraQuestions.find((q) => q.id === id);
}

/**
 * Strip sensitive answer/explanation fields before sending a question to the client.
 */
export function toPublicQuestion(q: Question, overrideSeconds?: number): PublicQuestion {
  return {
    id: q.id,
    classLevel: q.classLevel,
    subject: q.subject,
    topic: q.topic,
    difficulty: q.difficulty,
    type: q.type,
    prompt: q.prompt,
    options: q.options,
    timeLimitSeconds: overrideSeconds ?? q.timeLimitSeconds,
  };
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Deterministically or randomly select non-repeating verified questions for a match.
 * Class is the primary filter; if a narrow difficulty filter has fewer than `count`
 * exact matches in that class, we relax difficulty first (keeping exact Class & Subject)
 * before falling back to adjacent class levels.
 */
export function selectQuestionsForMatch(params: {
  classLevel: ClassLevel;
  subject: SubjectId | "mixed";
  difficulty: Difficulty | "mixed";
  count: number;
  extraVerifiedQuestions?: Question[];
}): Question[] {
  const pool = [...CURATED_QUESTIONS, ...(params.extraVerifiedQuestions ?? [])].filter(
    (q) => q.verificationStatus === "verified"
  );

  const bySubject = (q: Question) =>
    params.subject === "mixed" ? true : q.subject === params.subject;

  const byDifficulty = (q: Question) =>
    params.difficulty === "mixed" ? true : q.difficulty === params.difficulty;

  // Tier 1: Exact class + subject + difficulty
  const tier1 = shuffleArray(
    pool.filter((q) => q.classLevel === params.classLevel && bySubject(q) && byDifficulty(q))
  );

  const selected: Question[] = [...tier1];
  const usedIds = new Set(selected.map((q) => q.id));

  // Tier 2: Exact class + subject (any difficulty)
  if (selected.length < params.count) {
    const tier2 = shuffleArray(
      pool.filter(
        (q) => q.classLevel === params.classLevel && bySubject(q) && !usedIds.has(q.id)
      )
    );
    for (const q of tier2) {
      if (selected.length >= params.count) break;
      selected.push(q);
      usedIds.add(q.id);
    }
  }

  // Tier 3: Adjacent classes (+/- 1) + subject
  if (selected.length < params.count) {
    const tier3 = shuffleArray(
      pool.filter(
        (q) =>
          Math.abs(q.classLevel - params.classLevel) <= 1 &&
          bySubject(q) &&
          !usedIds.has(q.id)
      )
    );
    for (const q of tier3) {
      if (selected.length >= params.count) break;
      selected.push(q);
      usedIds.add(q.id);
    }
  }

  return selected.slice(0, params.count);
}

/**
 * Deterministic daily question selector seeded by YYYY-MM-DD and classLevel.
 */
export function selectDailyQuestions(dateKey: string, classLevel: ClassLevel, count = 5): Question[] {
  const classPool = CURATED_QUESTIONS.filter(
    (q) => q.classLevel === classLevel && q.verificationStatus === "verified"
  );
  // Simple deterministic hash from dateKey + classLevel
  let seed = 0;
  const seedStr = `${dateKey}-c${classLevel}`;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }

  const scored = classPool.map((q, idx) => {
    const hash = ((seed ^ (idx * 2654435761)) >>> 0) % 100000;
    return { q, hash };
  });
  scored.sort((a, b) => a.hash - b.hash);
  return scored.slice(0, Math.min(count, scored.length)).map((item) => item.q);
}

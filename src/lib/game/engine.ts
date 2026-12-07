import type { Difficulty, GameConfig, GameMode, Question } from "@/types";

export const ROPE_MIN = -100;
export const ROPE_MAX = 100;
export const BASE_PULL_POWER = 16;
export const BOTH_CORRECT_EDGE = 6;
export const MAX_SPEED_BONUS_PULL = 4;

export interface AiOpponentProfile {
  accuracy: number;
  minTimeMs: number;
  maxTimeMs: number;
}

export const AI_DIFFICULTY_PROFILES: Record<Difficulty, AiOpponentProfile> = {
  easy: { accuracy: 0.48, minTimeMs: 2600, maxTimeMs: 4600 },
  medium: { accuracy: 0.7, minTimeMs: 1700, maxTimeMs: 3600 },
  hard: { accuracy: 0.88, minTimeMs: 1000, maxTimeMs: 2600 },
};

export function clampRope(value: number): number {
  return Math.max(ROPE_MIN, Math.min(ROPE_MAX, Math.round(value)));
}

export function normalizeAnswerText(value: string | null | undefined): string {
  if (!value) return "";
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function isAnswerCorrect(question: Question, submitted: string | null | undefined): boolean {
  const normalized = normalizeAnswerText(submitted);
  if (!normalized) return false;

  if (normalizeAnswerText(question.correctAnswer) === normalized) {
    return true;
  }

  if (question.acceptedAnswers && question.acceptedAnswers.length > 0) {
    return question.acceptedAnswers.some(
      (accepted) => normalizeAnswerText(accepted) === normalized
    );
  }

  return false;
}

/**
 * Fair AI Opponent simulator.
 * Does NOT inspect question.correctAnswer to decide accuracy or timing;
 * operates purely on configured difficulty probabilities and time window.
 */
export function simulateAiDecision(
  aiDifficulty: Difficulty,
  secondsPerQuestion: number,
  rng: () => number = Math.random
): { isCorrectRoll: boolean; responseTimeMs: number; timedOut: boolean } {
  const profile = AI_DIFFICULTY_PROFILES[aiDifficulty];
  const maxAllowedMs = secondsPerQuestion * 1000;
  const span = Math.max(400, Math.min(profile.maxTimeMs, maxAllowedMs - 200) - profile.minTimeMs);
  const rawTime = Math.round(
    Math.min(maxAllowedMs - 150, profile.minTimeMs + rng() * span)
  );
  const responseTimeMs = Math.max(450, rawTime);
  const isCorrectRoll = rng() < profile.accuracy;

  return {
    isCorrectRoll,
    responseTimeMs,
    timedOut: responseTimeMs >= maxAllowedMs,
  };
}

export function pickAiDisplayAnswer(
  question: Question,
  isCorrectRoll: boolean,
  rng: () => number = Math.random
): string {
  if (isCorrectRoll) {
    return question.correctAnswer;
  }
  const distractors = (question.options ?? []).filter(
    (opt) => normalizeAnswerText(opt) !== normalizeAnswerText(question.correctAnswer)
  );
  if (distractors.length > 0) {
    const idx = Math.floor(rng() * distractors.length);
    return distractors[idx];
  }
  return "No answer";
}

export function calculateSpeedBonusPoints(timeMs: number, secondsPerQuestion: number): number {
  const limitMs = secondsPerQuestion * 1000;
  const ratio = Math.max(0, Math.min(1, timeMs / limitMs));
  if (ratio <= 0.35) return 5;
  if (ratio <= 0.6) return 3;
  if (ratio <= 0.85) return 2;
  return 1;
}

export interface RoundEvaluationInput {
  question: Question;
  secondsPerQuestion: number;
  currentRope: number;
  player1Answer: string | null;
  player1TimeMs: number;
  player2Answer: string | null;
  player2TimeMs: number;
  mode: GameMode;
  aiDifficulty: Difficulty;
  rng?: () => number;
}

export interface RoundEvaluationResult {
  player1Answer: string | null;
  player1Correct: boolean;
  player1TimeMs: number;
  player1TimedOut: boolean;
  player1Points: number;
  player2Answer: string | null;
  player2Correct: boolean;
  player2TimeMs: number;
  player2TimedOut: boolean;
  player2Points: number;
  ropeDelta: number;
  ropeAfter: number;
}

export function evaluateRound(input: RoundEvaluationInput): RoundEvaluationResult {
  const limitMs = input.secondsPerQuestion * 1000;
  const graceLimitMs = limitMs + 800; // Small grace for network latency

  const p1TimedOut =
    input.player1Answer === null ||
    normalizeAnswerText(input.player1Answer) === "" ||
    input.player1TimeMs > graceLimitMs;

  const p1ClampedTime = Math.max(0, Math.min(limitMs, input.player1TimeMs));
  const p1Correct = !p1TimedOut && isAnswerCorrect(input.question, input.player1Answer);

  let p2Answer = input.player2Answer;
  let p2TimeMs = input.player2TimeMs;
  let p2TimedOut = false;
  let p2Correct = false;

  if (input.mode === "pvc") {
    const ai = simulateAiDecision(input.aiDifficulty, input.secondsPerQuestion, input.rng);
    p2TimedOut = ai.timedOut;
    p2TimeMs = ai.responseTimeMs;
    p2Correct = !ai.timedOut && ai.isCorrectRoll;
    p2Answer = ai.timedOut ? null : pickAiDisplayAnswer(input.question, p2Correct, input.rng);
  } else {
    p2TimedOut =
      p2Answer === null ||
      normalizeAnswerText(p2Answer) === "" ||
      p2TimeMs > graceLimitMs;
    p2TimeMs = Math.max(0, Math.min(limitMs, p2TimeMs));
    p2Correct = !p2TimedOut && isAnswerCorrect(input.question, p2Answer);
  }

  const p1Points = p1Correct ? 10 + calculateSpeedBonusPoints(p1ClampedTime, input.secondsPerQuestion) : 0;
  const p2Points = p2Correct ? 10 + calculateSpeedBonusPoints(p2TimeMs, input.secondsPerQuestion) : 0;

  let ropeDelta = 0;

  if (p1Correct && !p2Correct) {
    const speedEdge = Math.round(
      (1 - Math.min(1, p1ClampedTime / limitMs)) * MAX_SPEED_BONUS_PULL
    );
    ropeDelta = BASE_PULL_POWER + speedEdge;
  } else if (!p1Correct && p2Correct) {
    const speedEdge = Math.round(
      (1 - Math.min(1, p2TimeMs / limitMs)) * MAX_SPEED_BONUS_PULL
    );
    ropeDelta = -(BASE_PULL_POWER + speedEdge);
  } else if (p1Correct && p2Correct) {
    if (p1ClampedTime + 150 < p2TimeMs) {
      ropeDelta = BOTH_CORRECT_EDGE;
    } else if (p2TimeMs + 150 < p1ClampedTime) {
      ropeDelta = -BOTH_CORRECT_EDGE;
    } else {
      ropeDelta = 0;
    }
  } else {
    ropeDelta = 0;
  }

  const ropeAfter = clampRope(input.currentRope + ropeDelta);

  return {
    player1Answer: p1TimedOut ? null : input.player1Answer,
    player1Correct: p1Correct,
    player1TimeMs: p1ClampedTime,
    player1TimedOut: p1TimedOut,
    player1Points: p1Points,
    player2Answer: p2TimedOut ? null : p2Answer,
    player2Correct: p2Correct,
    player2TimeMs: p2TimeMs,
    player2TimedOut: p2TimedOut,
    player2Points: p2Points,
    ropeDelta,
    ropeAfter,
  };
}

export function determineMatchWinner(
  ropePosition: number,
  player1Score: number,
  player2Score: number
): "player1" | "player2" | "tie" {
  if (ropePosition > 0) return "player1";
  if (ropePosition < 0) return "player2";
  if (player1Score > player2Score) return "player1";
  if (player2Score > player1Score) return "player2";
  return "tie";
}

export function calculateMatchXp(params: {
  winner: "player1" | "player2" | "tie";
  correctCount: number;
  totalQuestions: number;
  config: GameConfig;
}): number {
  const completionXp = 25;
  const accuracyXp = params.correctCount * 10;
  const perfectBonus = params.correctCount === params.totalQuestions && params.totalQuestions > 0 ? 40 : 0;
  const resultBonus = params.winner === "player1" ? 40 : params.winner === "tie" ? 15 : 5;
  const difficultyMultiplier =
    params.config.mode === "pvc" && params.config.aiDifficulty === "hard"
      ? 1.2
      : params.config.mode === "pvc" && params.config.aiDifficulty === "easy"
      ? 0.9
      : 1;

  return Math.round((completionXp + accuracyXp + perfectBonus + resultBonus) * difficultyMultiplier);
}

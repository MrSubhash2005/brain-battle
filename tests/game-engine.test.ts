import { describe, expect, it } from "vitest";
import {
  CURATED_QUESTIONS,
  selectQuestionsForMatch,
  toPublicQuestion,
} from "@/lib/data/questions";
import {
  calculateMatchXp,
  determineMatchWinner,
  evaluateRound,
  isAnswerCorrect,
  simulateAiDecision,
} from "@/lib/game/engine";
import { SUBJECTS, SUPPORTED_CLASSES } from "@/types";

describe("Question Bank Coverage & Filtering", () => {
  it("contains 10 verified curated questions for every Class (1-8) and Subject (4)", () => {
    for (const cls of SUPPORTED_CLASSES) {
      for (const subj of SUBJECTS) {
        const matches = CURATED_QUESTIONS.filter(
          (q) =>
            q.classLevel === cls &&
            q.subject === subj &&
            q.verificationStatus === "verified"
        );
        expect(matches.length).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it("selects non-repeating class-filtered questions without leaking answers", () => {
    const selected = selectQuestionsForMatch({
      classLevel: 5,
      subject: "mathematics",
      difficulty: "mixed",
      count: 10,
    });
    expect(selected).toHaveLength(10);
    expect(new Set(selected.map((q) => q.id)).size).toBe(10);
    expect(selected.every((q) => q.classLevel === 5 && q.subject === "mathematics")).toBe(
      true
    );

    const pub = toPublicQuestion(selected[0]);
    expect("correctAnswer" in pub).toBe(false);
    expect("explanation" in pub).toBe(false);
  });
});

describe("Tug-of-War Game Engine", () => {
  const sampleQuestion = CURATED_QUESTIONS.find((q) => q.id === "m-c1-01")!;

  it("evaluates MCQ and acceptedAnswers case-insensitively", () => {
    expect(isAnswerCorrect(sampleQuestion, "8")).toBe(true);
    expect(isAnswerCorrect(sampleQuestion, " 8 ")).toBe(true);
    expect(isAnswerCorrect(sampleQuestion, "7")).toBe(false);

    const fillQ = CURATED_QUESTIONS.find((q) => q.id === "m-c1-04")!;
    expect(isAnswerCorrect(fillQ, "thirty")).toBe(true);
    expect(isAnswerCorrect(fillQ, "30")).toBe(true);
  });

  it("moves rope toward Player 1 on correct answer and toward Player 2 on wrong/timeout", () => {
    const p1Right = evaluateRound({
      question: sampleQuestion,
      secondsPerQuestion: 5,
      currentRope: 0,
      player1Answer: sampleQuestion.correctAnswer,
      player1TimeMs: 1200,
      player2Answer: "wrong",
      player2TimeMs: 2500,
      mode: "local_2p",
      aiDifficulty: "medium",
    });
    expect(p1Right.player1Correct).toBe(true);
    expect(p1Right.player2Correct).toBe(false);
    expect(p1Right.ropeDelta).toBeGreaterThan(0);
    expect(p1Right.ropeAfter).toBe(p1Right.ropeDelta);

    const p1TimeoutP2Right = evaluateRound({
      question: sampleQuestion,
      secondsPerQuestion: 5,
      currentRope: 10,
      player1Answer: null,
      player1TimeMs: 5000,
      player2Answer: sampleQuestion.correctAnswer,
      player2TimeMs: 1500,
      mode: "local_2p",
      aiDifficulty: "medium",
    });
    expect(p1TimeoutP2Right.player1TimedOut).toBe(true);
    expect(p1TimeoutP2Right.ropeDelta).toBeLessThan(0);
    expect(p1TimeoutP2Right.ropeAfter).toBeLessThan(10);
  });

  it("clamps rope position strictly within [-100, 100]", () => {
    const clampedHigh = evaluateRound({
      question: sampleQuestion,
      secondsPerQuestion: 5,
      currentRope: 95,
      player1Answer: sampleQuestion.correctAnswer,
      player1TimeMs: 500,
      player2Answer: "999",
      player2TimeMs: 4000,
      mode: "local_2p",
      aiDifficulty: "medium",
    });
    expect(clampedHigh.ropeAfter).toBe(100);
  });

  it("handles winner determination and tie conditions accurately", () => {
    expect(determineMatchWinner(24, 50, 40)).toBe("player1");
    expect(determineMatchWinner(-16, 40, 50)).toBe("player2");
    expect(determineMatchWinner(0, 60, 45)).toBe("player1");
    expect(determineMatchWinner(0, 45, 60)).toBe("player2");
    expect(determineMatchWinner(0, 50, 50)).toBe("tie");
  });

  it("runs a fair probabilistic AI opponent without peeking at answers", () => {
    const easyWins = Array.from({ length: 200 }, (_, i) =>
      simulateAiDecision("easy", 5, () => ((i * 37) % 100) / 100)
    ).filter((d) => d.isCorrectRoll).length;
    const hardWins = Array.from({ length: 200 }, (_, i) =>
      simulateAiDecision("hard", 5, () => ((i * 37) % 100) / 100)
    ).filter((d) => d.isCorrectRoll).length;

    expect(hardWins).toBeGreaterThan(easyWins);
  });

  it("calculates deterministic XP rewards", () => {
    const xp = calculateMatchXp({
      winner: "player1",
      correctCount: 10,
      totalQuestions: 10,
      config: {
        mode: "pvc",
        classLevel: 4,
        subject: "science",
        difficulty: "mixed",
        aiDifficulty: "hard",
        questionCount: 10,
        secondsPerQuestion: 5,
        player1Name: "A",
        player2Name: "B",
      },
    });
    expect(xp).toBeGreaterThan(150);
  });
});

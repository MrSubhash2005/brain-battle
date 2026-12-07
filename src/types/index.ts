import { z } from "zod";

export const SUPPORTED_CLASSES = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export type ClassLevel = (typeof SUPPORTED_CLASSES)[number];

export const SUBJECTS = [
  "mathematics",
  "science",
  "general_knowledge",
  "reasoning",
] as const;
export type SubjectId = (typeof SUBJECTS)[number];

export const QUESTION_TYPES = [
  "mcq",
  "true_false",
  "fill_blank",
  "type_answer",
  "reasoning",
  "thinking_ability",
  "application",
  "problem_solving",
] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const GAME_MODES = ["pvc", "local_2p"] as const;
export type GameMode = (typeof GAME_MODES)[number];

// Future-ready union for online multiplayer room codes
export type ExtensibleGameMode = GameMode | "online_room";

export type VerificationStatus = "verified" | "pending_review" | "rejected";

export interface Question {
  id: string;
  classLevel: ClassLevel;
  subject: SubjectId;
  topic: string;
  difficulty: Difficulty;
  type: QuestionType;
  prompt: string;
  options?: string[]; // Required for mcq, true_false, reasoning/application MCQs
  correctAnswer: string;
  acceptedAnswers?: string[]; // Alternative valid spellings for fill_blank / type_answer
  explanation: string;
  timeLimitSeconds: number;
  source: "curated" | "ai_generated";
  verificationStatus: VerificationStatus;
  createdAt?: string;
}

/**
 * Safe question payload sent to frontend BEFORE answer submission.
 * Never includes correctAnswer, acceptedAnswers, or explanation.
 */
export interface PublicQuestion {
  id: string;
  classLevel: ClassLevel;
  subject: SubjectId;
  topic: string;
  difficulty: Difficulty;
  type: QuestionType;
  prompt: string;
  options?: string[];
  timeLimitSeconds: number;
}

export type AvatarStyle =
  | "brainy"
  | "astronaut"
  | "wizard"
  | "robot"
  | "explorer"
  | "scholar";

export type AvatarAccessory =
  | "none"
  | "glasses"
  | "crown"
  | "headband"
  | "cape"
  | "lightning"
  | "star_pin";

export interface AvatarConfig {
  style: AvatarStyle;
  primaryColor: string;
  accentColor: string;
  accessory: AvatarAccessory;
  badgeId?: string;
}

export interface UserStats {
  totalGames: number;
  wins: number;
  losses: number;
  ties: number;
  questionsAnswered: number;
  correctAnswers: number;
  currentStreak: number;
  bestStreak: number;
  dailyChallengeStreak: number;
  lastDailyChallengeDate?: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  passwordHash: string;
  classLevel: ClassLevel;
  age?: number;
  xp: number;
  level: number;
  favouriteSubject: SubjectId;
  avatar: AvatarConfig;
  unlockedAccessories: AvatarAccessory[];
  stats: UserStats;
  createdAt: string;
  updatedAt: string;
}

export type SafeUser = Omit<UserProfile, "passwordHash" | "email">;

export interface GameConfig {
  mode: GameMode;
  classLevel: ClassLevel;
  subject: SubjectId | "mixed";
  difficulty: Difficulty | "mixed";
  aiDifficulty: Difficulty;
  questionCount: number;
  secondsPerQuestion: number;
  player1Name: string;
  player2Name: string;
}

export interface QuestionAttempt {
  questionIndex: number;
  questionId: string;
  prompt: string;
  topic: string;
  subject: SubjectId;
  difficulty: Difficulty;
  correctAnswer: string;
  explanation: string;
  player1Answer: string | null;
  player1Correct: boolean;
  player1TimeMs: number;
  player1TimedOut: boolean;
  player2Answer: string | null;
  player2Correct: boolean;
  player2TimeMs: number;
  player2TimedOut: boolean;
  ropeDelta: number;
  ropeAfter: number;
}

export interface GameSession {
  id: string;
  userId: string | null; // null if playing guest demo match
  config: GameConfig;
  questionIds: string[];
  currentIndex: number;
  ropePosition: number; // -100 (P2/AI wins) to +100 (P1 wins)
  player1Score: number;
  player2Score: number;
  player1Streak: number;
  player2Streak: number;
  questionStartedAt: number; // Epoch ms
  attempts: QuestionAttempt[];
  status: "active" | "completed";
  winner?: "player1" | "player2" | "tie";
  xpEarned?: number;
  newlyUnlockedAchievements?: string[];
  createdAt: string;
  completedAt?: string;
}

export interface GameResultRecord {
  id: string;
  sessionId: string;
  userId: string;
  mode: GameMode;
  classLevel: ClassLevel;
  subject: SubjectId | "mixed";
  difficulty: Difficulty | "mixed";
  aiDifficulty?: Difficulty;
  player1Name: string;
  player2Name: string;
  player1Score: number;
  player2Score: number;
  finalRopePosition: number;
  winner: "player1" | "player2" | "tie";
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  averageTimeMs: number;
  xpEarned: number;
  createdAt: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  conditionLabel: string;
  xpReward: number;
  category: "milestone" | "mastery" | "streak" | "daily";
  iconName: string;
  color: string;
  unlockAccessory?: AvatarAccessory;
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  unlockedAt: string;
}

export interface DailyChallenge {
  dateKey: string; // YYYY-MM-DD (UTC/server date)
  classLevel: ClassLevel;
  title: string;
  theme: string;
  questionIds: string[];
  bonusXp: number;
}

export interface DailyChallengeAttempt {
  id: string;
  userId: string;
  displayName: string;
  avatar: AvatarConfig;
  classLevel: ClassLevel;
  dateKey: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  timeTakenMs: number;
  xpEarned: number;
  createdAt: string;
}

export interface TopicProgress {
  subject: SubjectId;
  topic: string;
  attempted: number;
  correct: number;
  totalTimeMs: number;
}

export interface LearningProgress {
  userId: string;
  bySubject: Record<
    SubjectId,
    {
      attempted: number;
      correct: number;
      totalTimeMs: number;
    }
  >;
  byDifficulty: Record<
    Difficulty,
    {
      attempted: number;
      correct: number;
    }
  >;
  topics: Record<string, TopicProgress>;
  updatedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  classLevel: ClassLevel;
  avatar: AvatarConfig;
  xp: number;
  level: number;
  wins: number;
  totalGames: number;
  accuracy: number;
}

export interface FeedbackEntry {
  id: string;
  userId?: string;
  name: string;
  role: "student" | "parent" | "teacher" | "visitor";
  category: "feedback" | "bug" | "suggestion" | "question_report";
  message: string;
  rating: number;
  createdAt: string;
}

export interface AIGenerationLog {
  id: string;
  userId?: string;
  action: "generate_questions" | "validate_question" | "learning_assistant";
  classLevel?: ClassLevel;
  subject?: SubjectId;
  usedFallback: boolean;
  status: "success" | "error";
  createdAt: string;
}

// ============================================================================
// ZOD VALIDATION SCHEMAS
// ============================================================================

export const signupSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters")
    .max(24, "Display name must be at most 24 characters")
    .regex(/^[a-zA-Z0-9 _-]+$/, "Use only letters, numbers, spaces, _ or -"),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password is too long"),
  classLevel: z.coerce
    .number()
    .int()
    .min(1)
    .max(8) as z.ZodType<ClassLevel>,
  age: z.coerce.number().int().min(5).max(16).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const gameStartSchema = z.object({
  mode: z.enum(GAME_MODES).default("pvc"),
  classLevel: z.coerce.number().int().min(1).max(8).default(4) as z.ZodType<ClassLevel>,
  subject: z.enum([...SUBJECTS, "mixed"] as const).default("mixed"),
  difficulty: z.enum([...DIFFICULTIES, "mixed"] as const).default("mixed"),
  aiDifficulty: z.enum(DIFFICULTIES).default("medium"),
  questionCount: z.coerce.number().int().min(5).max(15).default(10),
  secondsPerQuestion: z.coerce.number().int().min(5).max(30).default(5),
  player1Name: z.string().trim().min(1).max(24).default("Player 1"),
  player2Name: z.string().trim().min(1).max(24).default("Robo Brain"),
});

export const gameAnswerSchema = z.object({
  sessionId: z.string().min(1),
  questionIndex: z.number().int().min(0),
  player1Answer: z.string().max(120).nullable(),
  player1TimeMs: z.number().int().min(0).max(120000).default(5000),
  player2Answer: z.string().max(120).nullable().optional(),
  player2TimeMs: z.number().int().min(0).max(120000).optional(),
});

export const profileUpdateSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2)
    .max(24)
    .regex(/^[a-zA-Z0-9 _-]+$/)
    .optional(),
  classLevel: z.coerce.number().int().min(1).max(8).optional() as z.ZodType<ClassLevel | undefined>,
  favouriteSubject: z.enum(SUBJECTS).optional(),
  avatar: z
    .object({
      style: z.enum(["brainy", "astronaut", "wizard", "robot", "explorer", "scholar"]),
      primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      accessory: z.enum(["none", "glasses", "crown", "headband", "cape", "lightning", "star_pin"]),
      badgeId: z.string().optional(),
    })
    .optional(),
});

export const feedbackSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(40),
  role: z.enum(["student", "parent", "teacher", "visitor"]).default("student"),
  category: z.enum(["feedback", "bug", "suggestion", "question_report"]).default("feedback"),
  message: z.string().trim().min(10, "Please share at least 10 characters").max(1000),
  rating: z.coerce.number().int().min(1).max(5).default(5),
});

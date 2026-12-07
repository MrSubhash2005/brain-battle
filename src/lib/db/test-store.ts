import type {
  AIGenerationLog,
  AchievementDefinition,
  DailyChallenge,
  DailyChallengeAttempt,
  FeedbackEntry,
  GameResultRecord,
  GameSession,
  LearningProgress,
  Question,
  UserAchievement,
  UserProfile,
} from "@/types";
import { ACHIEVEMENTS } from "@/lib/data/constants";

export interface TestStoreShape {
  users: UserProfile[];
  questions: Question[];
  gameSessions: GameSession[];
  gameResults: GameResultRecord[];
  achievements: AchievementDefinition[];
  userAchievements: UserAchievement[];
  dailyChallenges: DailyChallenge[];
  dailyChallengeAttempts: DailyChallengeAttempt[];
  learningProgress: LearningProgress[];
  feedback: FeedbackEntry[];
  aiGenerationLogs: AIGenerationLog[];
}

function createEmptyStore(): TestStoreShape {
  return {
    users: [],
    questions: [],
    gameSessions: [],
    gameResults: [],
    achievements: [...ACHIEVEMENTS],
    userAchievements: [],
    dailyChallenges: [],
    dailyChallengeAttempts: [],
    learningProgress: [],
    feedback: [],
    aiGenerationLogs: [],
  };
}

let inMemoryTestStore: TestStoreShape | null = null;

export function resetInMemoryTestStore(): void {
  inMemoryTestStore = createEmptyStore();
}

export function getTestStore(): TestStoreShape {
  if (!inMemoryTestStore) {
    inMemoryTestStore = createEmptyStore();
  }
  return inMemoryTestStore;
}

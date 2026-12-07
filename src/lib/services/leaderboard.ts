import { queryPublicLeaderboard } from "@/lib/db/repository";
import type { ClassLevel, LeaderboardEntry, SubjectId } from "@/types";

export type LeaderboardFilterPeriod = "all" | "weekly" | "monthly";

export async function buildLeaderboard(params: {
  classLevel?: ClassLevel;
  subject?: SubjectId;
  period?: LeaderboardFilterPeriod;
  limit?: number;
}): Promise<LeaderboardEntry[]> {
  return await queryPublicLeaderboard(params);
}

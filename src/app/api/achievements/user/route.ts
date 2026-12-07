import { NextResponse } from "next/server";
import { getAuthenticatedUser, jsonError } from "@/lib/auth/session-user";
import { ACHIEVEMENTS } from "@/lib/data/constants";
import { getUserAchievements } from "@/lib/db/repository";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return jsonError("Authentication required.", 401);
  }

  const unlocked = await getUserAchievements(user.id);
  const unlockedMap = new Map(unlocked.map((u) => [u.achievementId, u.unlockedAt]));

  const items = ACHIEVEMENTS.map((def) => ({
    ...def,
    unlocked: unlockedMap.has(def.id),
    unlockedAt: unlockedMap.get(def.id) ?? null,
  }));

  return NextResponse.json({
    ok: true,
    unlockedCount: unlocked.length,
    totalCount: ACHIEVEMENTS.length,
    achievements: items,
  });
}

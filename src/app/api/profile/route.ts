import { NextResponse } from "next/server";
import { getAuthenticatedUser, jsonDatabaseError, jsonError } from "@/lib/auth/session-user";
import {
  getLearningProgress,
  getUserAchievements,
  getUserDailyAttempts,
  getUserGameHistory,
  toSafeUser,
  updatePermittedProfile,
} from "@/lib/db/repository";
import { buildPerformanceBadgeProgress } from "@/lib/services/progression";
import { profileUpdateSchema } from "@/types";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return jsonError("Authentication required.", 401);
    }

    const [history, achievements, progress, dailyAttempts] = await Promise.all([
      getUserGameHistory(user.id, 25, 0),
      getUserAchievements(user.id),
      getLearningProgress(user.id),
      getUserDailyAttempts(user.id, 10),
    ]);

    const badgeProgress = buildPerformanceBadgeProgress({
      stats: user.stats,
      progress,
      unlockedAchievements: achievements,
      recentMatches: history.items,
      dailyAttempts,
    });

    return NextResponse.json({
      ok: true,
      user: toSafeUser(user),
      recentMatches: history.items,
      totalMatches: history.total,
      achievements,
      badgeProgress,
      dailyAttempts,
      progress,
    });
  } catch (err) {
    return jsonDatabaseError(err, "Unable to load profile records.");
  }
}

export async function PATCH(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return jsonError("Authentication required.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid profile update", 400);
  }

  const safePatch: Parameters<typeof updatePermittedProfile>[1] = {};
  if (parsed.data.displayName !== undefined) safePatch.displayName = parsed.data.displayName;
  if (parsed.data.classLevel !== undefined) safePatch.classLevel = parsed.data.classLevel;
  if (parsed.data.favouriteSubject !== undefined) {
    safePatch.favouriteSubject = parsed.data.favouriteSubject;
  }

  if (parsed.data.avatar) {
    const requestedAcc = parsed.data.avatar.accessory;
    const isUnlocked = user.unlockedAccessories.includes(requestedAcc);
    safePatch.avatar = {
      ...parsed.data.avatar,
      accessory: isUnlocked ? requestedAcc : user.avatar.accessory,
    };
  }

  try {
    const updated = await updatePermittedProfile(user.id, safePatch);
    if (!updated) {
      return jsonError("Could not update profile.", 400);
    }

    return NextResponse.json({
      ok: true,
      user: toSafeUser(updated),
    });
  } catch (err) {
    return jsonDatabaseError(err, "Could not save profile updates.");
  }
}

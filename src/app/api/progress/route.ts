import { NextResponse } from "next/server";
import { getAuthenticatedUser, jsonError } from "@/lib/auth/session-user";
import { ADVENTURE_WORLDS, SUBJECT_META } from "@/lib/data/constants";
import { getLearningProgress } from "@/lib/db/repository";
import { buildLearningRecommendations } from "@/lib/services/progression";
import { SUBJECTS } from "@/types";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return jsonError("Authentication required.", 401);
  }

  const progress = await getLearningProgress(user.id);
  const recommendations = buildLearningRecommendations(progress);

  const subjectAnalytics = SUBJECTS.map((id) => {
    const s = progress.bySubject[id];
    const accuracy = s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : 0;
    const avgTimeMs = s.attempted > 0 ? Math.round(s.totalTimeMs / s.attempted) : 0;
    return {
      subject: id,
      name: SUBJECT_META[id].name,
      attempted: s.attempted,
      correct: s.correct,
      incorrect: s.attempted - s.correct,
      accuracy,
      avgTimeMs,
    };
  });

  const topicAnalytics = Object.values(progress.topics)
    .map((t) => ({
      ...t,
      incorrect: t.attempted - t.correct,
      accuracy: t.attempted > 0 ? Math.round((t.correct / t.attempted) * 100) : 0,
      avgTimeMs: t.attempted > 0 ? Math.round(t.totalTimeMs / t.attempted) : 0,
    }))
    .sort((a, b) => b.attempted - a.attempted);

  const adventureWorlds = ADVENTURE_WORLDS.map((world) => {
    const subjectCorrect = progress.bySubject[world.id].correct;
    let foundCurrent = false;
    const levels = world.levels.map((lvl) => {
      const completed = subjectCorrect >= lvl.requiredCorrect;
      let status: "completed" | "current" | "locked" = "locked";
      if (completed) {
        status = "completed";
      } else if (!foundCurrent) {
        status = "current";
        foundCurrent = true;
      }
      const stars = completed
        ? 3
        : status === "current" && subjectCorrect > 0
        ? Math.min(2, Math.floor((subjectCorrect / lvl.requiredCorrect) * 2))
        : 0;
      return {
        ...lvl,
        status,
        stars,
      };
    });

    return {
      ...world,
      subjectCorrect,
      levels,
    };
  });

  return NextResponse.json({
    ok: true,
    progress,
    subjectAnalytics,
    topicAnalytics,
    recommendations,
    adventureWorlds,
  });
}

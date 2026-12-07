/**
 * Safe Legacy Data Importer (.data/brain-battle-db.json -> Supabase PostgreSQL)
 * Preserves existing student progress, matches, achievements, and feedback before
 * retiring the legacy store.
 *
 * Usage: npx tsx scripts/migrate-legacy-to-supabase.ts
 */
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  for (const envFile of [".env.local", ".env"]) {
    const fullPath = path.join(process.cwd(), envFile);
    if (!fs.existsSync(fullPath)) continue;
    for (const line of fs.readFileSync(fullPath, "utf-8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq > 0) {
        const key = trimmed.slice(0, eq).trim();
        const val = trimmed.slice(eq + 1).trim();
        if (!process.env[key]) process.env[key] = val;
      }
    }
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local."
  );
  process.exit(1);
}

const legacyPath = path.join(process.cwd(), ".data", "brain-battle-db.json");
if (!fs.existsSync(legacyPath)) {
  console.log("No .data/brain-battle-db.json file found. Nothing to migrate.");
  process.exit(0);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function run() {
  const raw = JSON.parse(fs.readFileSync(legacyPath, "utf-8"));
  const userIdMap = new Map<string, string>();

  for (const legacyUser of raw.users ?? []) {
    const { data: listed } = await supabase.auth.admin.listUsers();
    const existing = listed?.users.find(
      (u) => u.email?.toLowerCase() === legacyUser.email.toLowerCase()
    );

    let targetUserId: string;
    if (existing) {
      targetUserId = existing.id;
    } else {
      const { data: created, error } = await supabase.auth.admin.createUser({
        email: legacyUser.email,
        email_confirm: true,
        password: `TempPass#${Math.random().toString(36).slice(2, 10)}!`,
        user_metadata: {
          display_name: legacyUser.displayName,
          class_level: legacyUser.classLevel,
        },
      });
      if (error || !created.user) {
        console.error(`Failed creating auth user ${legacyUser.email}:`, error?.message);
        continue;
      }
      targetUserId = created.user.id;
      console.log(`Created Supabase Auth user for ${legacyUser.email} (use password reset to set new password).`);
    }

    userIdMap.set(legacyUser.id, targetUserId);

    await supabase.from("profiles").upsert({
      id: targetUserId,
      display_name: legacyUser.displayName,
      class_level: legacyUser.classLevel,
      age: legacyUser.age ?? null,
      xp: legacyUser.xp,
      level: legacyUser.level,
      favourite_subject: legacyUser.favouriteSubject ?? "mathematics",
      avatar: legacyUser.avatar,
      unlocked_accessories: legacyUser.unlockedAccessories ?? ["none"],
      stats: legacyUser.stats,
      created_at: legacyUser.createdAt,
      updated_at: legacyUser.updatedAt,
    });
  }

  for (const lp of raw.learningProgress ?? []) {
    const uid = userIdMap.get(lp.userId);
    if (!uid) continue;
    await supabase.from("learning_progress").upsert({
      user_id: uid,
      by_subject: lp.bySubject,
      by_difficulty: lp.byDifficulty,
      topics: lp.topics,
      updated_at: lp.updatedAt,
    });
  }

  for (const s of raw.gameSessions ?? []) {
    const uid = s.userId ? userIdMap.get(s.userId) ?? null : null;
    await supabase.from("game_sessions").upsert({
      id: s.id,
      user_id: uid,
      mode: s.config.mode,
      class_level: s.config.classLevel,
      subject: s.config.subject,
      difficulty: s.config.difficulty,
      ai_difficulty: s.config.aiDifficulty,
      question_count: s.config.questionCount,
      seconds_per_question: s.config.secondsPerQuestion,
      player1_name: s.config.player1Name,
      player2_name: s.config.player2Name,
      question_ids: s.questionIds,
      current_index: s.currentIndex,
      rope_position: s.ropePosition,
      player1_score: s.player1Score,
      player2_score: s.player2Score,
      player1_streak: s.player1Streak,
      player2_streak: s.player2Streak,
      question_started_at: s.questionStartedAt,
      status: s.status,
      winner: s.winner ?? null,
      xp_earned: s.xpEarned ?? 0,
      newly_unlocked_achievements: s.newlyUnlockedAchievements ?? [],
      created_at: s.createdAt,
      completed_at: s.completedAt ?? null,
    });

    for (const a of s.attempts ?? []) {
      await supabase.from("game_answers").upsert(
        {
          session_id: s.id,
          user_id: uid,
          question_index: a.questionIndex,
          question_id: a.questionId,
          player1_answer: a.player1Answer,
          player1_correct: a.player1Correct,
          player1_time_ms: a.player1TimeMs,
          player1_timed_out: a.player1TimedOut,
          player2_answer: a.player2Answer,
          player2_correct: a.player2Correct,
          player2_time_ms: a.player2TimeMs,
          player2_timed_out: a.player2TimedOut,
          rope_delta: a.ropeDelta,
          rope_after: a.ropeAfter,
        },
        { onConflict: "session_id,question_index" }
      );
    }
  }

  for (const r of raw.gameResults ?? []) {
    const uid = userIdMap.get(r.userId);
    if (!uid) continue;
    await supabase.from("game_results").upsert({
      id: r.id,
      session_id: r.sessionId,
      user_id: uid,
      mode: r.mode,
      class_level: r.classLevel,
      subject: r.subject,
      difficulty: r.difficulty,
      ai_difficulty: r.aiDifficulty ?? null,
      player1_name: r.player1Name,
      player2_name: r.player2Name,
      player1_score: r.player1Score,
      player2_score: r.player2Score,
      final_rope_position: r.finalRopePosition,
      winner: r.winner,
      total_questions: r.totalQuestions,
      correct_count: r.correctCount,
      accuracy: r.accuracy,
      average_time_ms: r.averageTimeMs,
      xp_earned: r.xpEarned,
      created_at: r.createdAt,
    });
  }

  for (const ua of raw.userAchievements ?? []) {
    const uid = userIdMap.get(ua.userId);
    if (!uid) continue;
    await supabase.from("user_achievements").upsert(
      {
        id: ua.id,
        user_id: uid,
        achievement_id: ua.achievementId,
        unlocked_at: ua.unlockedAt,
      },
      { onConflict: "user_id,achievement_id" }
    );
  }

  for (const dc of raw.dailyChallenges ?? []) {
    await supabase.from("daily_challenges").upsert(
      {
        date_key: dc.dateKey,
        class_level: dc.classLevel,
        title: dc.title,
        theme: dc.theme,
        question_ids: dc.questionIds,
        bonus_xp: dc.bonusXp,
      },
      { onConflict: "date_key,class_level" }
    );
  }

  for (const da of raw.dailyChallengeAttempts ?? []) {
    const uid = userIdMap.get(da.userId);
    if (!uid) continue;
    await supabase.from("daily_challenge_attempts").upsert(
      {
        id: da.id,
        user_id: uid,
        display_name: da.displayName,
        avatar: da.avatar,
        class_level: da.classLevel,
        date_key: da.dateKey,
        score: da.score,
        correct_count: da.correctCount,
        total_questions: da.totalQuestions,
        time_taken_ms: da.timeTakenMs,
        xp_earned: da.xpEarned,
        created_at: da.createdAt,
      },
      { onConflict: "user_id,date_key" }
    );
  }

  for (const fb of raw.feedback ?? []) {
    const uid = fb.userId ? userIdMap.get(fb.userId) ?? null : null;
    await supabase.from("feedback").upsert({
      id: fb.id,
      user_id: uid,
      name: fb.name,
      role: fb.role,
      category: fb.category,
      message: fb.message,
      rating: fb.rating,
      created_at: fb.createdAt,
    });
  }

  console.log("Legacy data migration completed successfully!");
}

run().catch((err) => {
  console.error("Legacy migration failed:", err);
  process.exit(1);
});

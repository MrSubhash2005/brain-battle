import crypto from "crypto";
import type {
  AIGenerationLog,
  AvatarConfig,
  ClassLevel,
  DailyChallenge,
  DailyChallengeAttempt,
  FeedbackEntry,
  GameResultRecord,
  GameSession,
  LeaderboardEntry,
  LearningProgress,
  Question,
  QuestionAttempt,
  SafeUser,
  SubjectId,
  UserAchievement,
  UserProfile,
  UserStats,
} from "@/types";
import { CURATED_QUESTIONS, getQuestionById } from "@/lib/data/questions";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { getTestStore } from "./test-store";

export function toSafeUser(user: UserProfile): SafeUser {
  const { passwordHash: _pw, email: _email, ...safe } = user;
  void _pw;
  void _email;
  return safe;
}

export function createEmptyLearningProgress(userId: string): LearningProgress {
  return {
    userId,
    bySubject: {
      mathematics: { attempted: 0, correct: 0, totalTimeMs: 0 },
      science: { attempted: 0, correct: 0, totalTimeMs: 0 },
      general_knowledge: { attempted: 0, correct: 0, totalTimeMs: 0 },
      reasoning: { attempted: 0, correct: 0, totalTimeMs: 0 },
    },
    byDifficulty: {
      easy: { attempted: 0, correct: 0 },
      medium: { attempted: 0, correct: 0 },
      hard: { attempted: 0, correct: 0 },
    },
    topics: {},
    updatedAt: new Date().toISOString(),
  };
}

function isVitest(): boolean {
  return Boolean(process.env.VITEST);
}

interface ProfileRow {
  id: string;
  display_name: string;
  class_level: number;
  age: number | null;
  xp: number;
  level: number;
  favourite_subject: string;
  avatar: AvatarConfig;
  unlocked_accessories: string[];
  stats: UserStats;
  created_at: string;
  updated_at: string;
}

function mapProfileRowToUser(row: ProfileRow, email = ""): UserProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    email,
    passwordHash: "",
    classLevel: row.class_level as ClassLevel,
    age: row.age ?? undefined,
    xp: row.xp,
    level: row.level,
    favouriteSubject: (row.favourite_subject || "mathematics") as SubjectId,
    avatar: row.avatar,
    unlockedAccessories: (row.unlocked_accessories ?? ["none"]) as UserProfile["unlockedAccessories"],
    stats: row.stats,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getPrivilegedClient() {
  if (isSupabaseAdminConfigured()) {
    return createAdminClient();
  }
  return await createClient();
}

export function isMissingDatabaseSchemaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return (
    msg.includes("Could not find the table") ||
    msg.includes("Could not find the function") ||
    msg.includes("schema cache") ||
    msg.includes("PGRST202") ||
    msg.includes("PGRST205")
  );
}

// ============================================================================
// USERS / PROFILES
// ============================================================================

export async function findUserById(userId: string, email = ""): Promise<UserProfile | null> {
  if (isVitest()) {
    return getTestStore().users.find((u) => u.id === userId) ?? null;
  }
  if (!isSupabaseConfigured()) return null;

  const supabase = await getPrivilegedClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle<ProfileRow>();

  if (error || !data) return null;
  return mapProfileRowToUser(data, email);
}

export async function ensureUserProfile(params: {
  id: string;
  email: string;
  displayName: string;
  classLevel: ClassLevel;
  age?: number;
}): Promise<UserProfile | null> {
  if (isVitest()) {
    const store = getTestStore();
    const existing = store.users.find((u) => u.id === params.id);
    if (existing) return existing;
    const now = new Date().toISOString();
    const created: UserProfile = {
      id: params.id,
      displayName: params.displayName,
      email: params.email,
      passwordHash: "",
      classLevel: params.classLevel,
      age: params.age,
      xp: 0,
      level: 1,
      favouriteSubject: "mathematics",
      avatar: {
        style: "brainy",
        primaryColor: "#8957FF",
        accentColor: "#20D9E8",
        accessory: "none",
      },
      unlockedAccessories: ["none"],
      stats: {
        totalGames: 0,
        wins: 0,
        losses: 0,
        ties: 0,
        questionsAnswered: 0,
        correctAnswers: 0,
        currentStreak: 0,
        bestStreak: 0,
        dailyChallengeStreak: 0,
      },
      createdAt: now,
      updatedAt: now,
    };
    store.users.push(created);
    store.learningProgress.push(createEmptyLearningProgress(params.id));
    return created;
  }

  const existing = await findUserById(params.id, params.email);
  if (existing) return existing;

  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("profiles")
      .upsert({
        id: params.id,
        display_name: params.displayName,
        class_level: params.classLevel,
        age: params.age ?? null,
      })
      .select("*")
      .single<ProfileRow>();

    if (error || !data) return null;

    await supabase
      .from("learning_progress")
      .upsert({ user_id: params.id }, { onConflict: "user_id" });

    return mapProfileRowToUser(data, params.email);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bb_ensure_profile", {
    p_display_name: params.displayName,
    p_class_level: params.classLevel,
    p_age: params.age ?? null,
  });

  if (error || !data) return null;
  return mapProfileRowToUser(data as ProfileRow, params.email);
}

/**
 * Privileged server-side profile update (XP, level, stats, unlocked accessories, etc.)
 */
export async function updateUser(
  userId: string,
  patch: Partial<UserProfile>
): Promise<UserProfile | null> {
  if (isVitest()) {
    const store = getTestStore();
    const idx = store.users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;
    store.users[idx] = {
      ...store.users[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return store.users[idx];
  }

  const supabase = createAdminClient();
  const dbPatch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (patch.displayName !== undefined) dbPatch.display_name = patch.displayName;
  if (patch.classLevel !== undefined) dbPatch.class_level = patch.classLevel;
  if (patch.favouriteSubject !== undefined) dbPatch.favourite_subject = patch.favouriteSubject;
  if (patch.avatar !== undefined) dbPatch.avatar = patch.avatar;
  if (patch.xp !== undefined) dbPatch.xp = patch.xp;
  if (patch.level !== undefined) dbPatch.level = patch.level;
  if (patch.unlockedAccessories !== undefined) {
    dbPatch.unlocked_accessories = patch.unlockedAccessories;
  }
  if (patch.stats !== undefined) dbPatch.stats = patch.stats;

  const { data, error } = await supabase
    .from("profiles")
    .update(dbPatch)
    .eq("id", userId)
    .select("*")
    .single<ProfileRow>();

  if (error || !data) return null;
  return mapProfileRowToUser(data);
}

/**
 * Student-permitted profile update executed via the student's authenticated RLS session.
 */
export async function updatePermittedProfile(
  userId: string,
  patch: {
    displayName?: string;
    classLevel?: ClassLevel;
    favouriteSubject?: SubjectId;
    avatar?: AvatarConfig;
  }
): Promise<UserProfile | null> {
  if (isVitest()) {
    return await updateUser(userId, patch);
  }

  const supabase = await createClient();
  const dbPatch: Record<string, unknown> = {};
  if (patch.displayName !== undefined) dbPatch.display_name = patch.displayName;
  if (patch.classLevel !== undefined) dbPatch.class_level = patch.classLevel;
  if (patch.favouriteSubject !== undefined) dbPatch.favourite_subject = patch.favouriteSubject;
  if (patch.avatar !== undefined) dbPatch.avatar = patch.avatar;

  const { data, error } = await supabase
    .from("profiles")
    .update(dbPatch)
    .eq("id", userId)
    .select("*")
    .single<ProfileRow>();

  if (error || !data) return null;
  return mapProfileRowToUser(data);
}

// ============================================================================
// LEADERBOARD (Privacy-safe RPC)
// ============================================================================

export async function queryPublicLeaderboard(params: {
  classLevel?: ClassLevel;
  subject?: SubjectId;
  period?: "all" | "weekly" | "monthly";
  limit?: number;
}): Promise<LeaderboardEntry[]> {
  const limit = params.limit ?? 25;

  if (isVitest()) {
    const store = getTestStore();
    let users = [...store.users];
    if (params.classLevel) {
      users = users.filter((u) => u.classLevel === params.classLevel);
    }

    if (params.subject || (params.period && params.period !== "all")) {
      const now = Date.now();
      const sinceIso =
        params.period === "weekly"
          ? new Date(now - 7 * 86400_000).toISOString()
          : params.period === "monthly"
          ? new Date(now - 30 * 86400_000).toISOString()
          : undefined;
      const userMap = new Map(users.map((u) => [u.id, u]));
      const agg = new Map<
        string,
        { xp: number; wins: number; games: number; correct: number; totalQ: number }
      >();
      for (const r of store.gameResults) {
        if (!userMap.has(r.userId)) continue;
        if (params.subject && r.subject !== params.subject) continue;
        if (sinceIso && r.createdAt < sinceIso) continue;
        const cur = agg.get(r.userId) ?? { xp: 0, wins: 0, games: 0, correct: 0, totalQ: 0 };
        cur.xp += r.xpEarned;
        cur.games += 1;
        if (r.winner === "player1") cur.wins += 1;
        cur.correct += r.correctCount;
        cur.totalQ += r.totalQuestions;
        agg.set(r.userId, cur);
      }
      const list: LeaderboardEntry[] = [];
      for (const [uid, st] of agg.entries()) {
        const u = userMap.get(uid)!;
        list.push({
          rank: 0,
          userId: u.id,
          displayName: u.displayName,
          classLevel: u.classLevel,
          avatar: u.avatar,
          xp: st.xp,
          level: u.level,
          wins: st.wins,
          totalGames: st.games,
          accuracy: st.totalQ > 0 ? Math.round((st.correct / st.totalQ) * 100) : 0,
        });
      }
      list.sort((a, b) => (b.xp !== a.xp ? b.xp - a.xp : b.wins - a.wins));
      return list.slice(0, limit).map((e, i) => ({ ...e, rank: i + 1 }));
    }

    return users
      .sort((a, b) => (b.xp !== a.xp ? b.xp - a.xp : b.stats.wins - a.stats.wins))
      .slice(0, limit)
      .map((u, idx) => ({
        rank: idx + 1,
        userId: u.id,
        displayName: u.displayName,
        classLevel: u.classLevel,
        avatar: u.avatar,
        xp: u.xp,
        level: u.level,
        wins: u.stats.wins,
        totalGames: u.stats.totalGames,
        accuracy:
          u.stats.questionsAnswered > 0
            ? Math.round((u.stats.correctAnswers / u.stats.questionsAnswered) * 100)
            : 0,
      }));
  }

  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_leaderboard", {
    p_class_level: params.classLevel ?? null,
    p_subject: params.subject ?? null,
    p_period: params.period ?? "all",
    p_limit: limit,
  });

  if (error || !Array.isArray(data)) return [];

  return data.map((row, idx) => ({
    rank: idx + 1,
    userId: row.user_id,
    displayName: row.display_name,
    classLevel: row.class_level as ClassLevel,
    avatar: row.avatar as AvatarConfig,
    xp: row.xp,
    level: row.level,
    wins: row.wins,
    totalGames: row.total_games,
    accuracy: row.accuracy,
  }));
}

// ============================================================================
// GAME SESSIONS, ANSWERS & RESULTS
// ============================================================================

interface GameSessionDbRow {
  id: string;
  user_id: string | null;
  mode: GameSession["config"]["mode"];
  class_level: number;
  subject: GameSession["config"]["subject"];
  difficulty: GameSession["config"]["difficulty"];
  ai_difficulty: GameSession["config"]["aiDifficulty"];
  question_count: number;
  seconds_per_question: number;
  player1_name: string;
  player2_name: string;
  question_ids: string[] | null;
  current_index: number;
  rope_position: number;
  player1_score: number;
  player2_score: number;
  player1_streak: number;
  player2_streak: number;
  question_started_at: number | string;
  status: GameSession["status"];
  winner: GameSession["winner"] | null;
  xp_earned: number | null;
  newly_unlocked_achievements: string[] | null;
  created_at: string;
  completed_at: string | null;
}

interface GameAnswerDbRow {
  question_index: number;
  question_id: string;
  player1_answer: string | null;
  player1_correct: boolean;
  player1_time_ms: number;
  player1_timed_out: boolean;
  player2_answer: string | null;
  player2_correct: boolean;
  player2_time_ms: number;
  player2_timed_out: boolean;
  rope_delta: number;
  rope_after: number;
}

function buildGameSessionFromRows(
  row: GameSessionDbRow,
  answerRows: GameAnswerDbRow[],
  extraQuestions: Question[]
): GameSession {
  const attempts: QuestionAttempt[] = answerRows.map((a) => {
    const q = getQuestionById(a.question_id, extraQuestions);
    return {
      questionIndex: a.question_index,
      questionId: a.question_id,
      prompt: q?.prompt ?? "",
      topic: q?.topic ?? "",
      subject: (q?.subject ?? "mathematics") as SubjectId,
      difficulty: q?.difficulty ?? "medium",
      correctAnswer: q?.correctAnswer ?? "",
      explanation: q?.explanation ?? "",
      player1Answer: a.player1_answer,
      player1Correct: a.player1_correct,
      player1TimeMs: a.player1_time_ms,
      player1TimedOut: a.player1_timed_out,
      player2Answer: a.player2_answer,
      player2Correct: a.player2_correct,
      player2TimeMs: a.player2_time_ms,
      player2TimedOut: a.player2_timed_out,
      ropeDelta: a.rope_delta,
      ropeAfter: a.rope_after,
    };
  });

  return {
    id: row.id,
    userId: row.user_id,
    config: {
      mode: row.mode,
      classLevel: row.class_level as ClassLevel,
      subject: row.subject,
      difficulty: row.difficulty,
      aiDifficulty: row.ai_difficulty,
      questionCount: row.question_count,
      secondsPerQuestion: row.seconds_per_question,
      player1Name: row.player1_name,
      player2Name: row.player2_name,
    },
    questionIds: row.question_ids ?? [],
    currentIndex: row.current_index,
    ropePosition: row.rope_position,
    player1Score: row.player1_score,
    player2Score: row.player2_score,
    player1Streak: row.player1_streak,
    player2Streak: row.player2_streak,
    questionStartedAt: Number(row.question_started_at),
    attempts,
    status: row.status,
    winner: row.winner ?? undefined,
    xpEarned: row.xp_earned ?? undefined,
    newlyUnlockedAchievements: row.newly_unlocked_achievements ?? [],
    createdAt: row.created_at,
    completedAt: row.completed_at ?? undefined,
  };
}

export async function saveGameSession(session: GameSession): Promise<void> {
  if (isVitest()) {
    const store = getTestStore();
    const idx = store.gameSessions.findIndex((s) => s.id === session.id);
    if (idx === -1) store.gameSessions.push(session);
    else store.gameSessions[idx] = session;
    return;
  }

  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { error } = await supabase.from("game_sessions").upsert({
      id: session.id,
      user_id: session.userId,
      mode: session.config.mode,
      class_level: session.config.classLevel,
      subject: session.config.subject,
      difficulty: session.config.difficulty,
      ai_difficulty: session.config.aiDifficulty,
      question_count: session.config.questionCount,
      seconds_per_question: session.config.secondsPerQuestion,
      player1_name: session.config.player1Name,
      player2_name: session.config.player2Name,
      question_ids: session.questionIds,
      current_index: session.currentIndex,
      rope_position: session.ropePosition,
      player1_score: session.player1Score,
      player2_score: session.player2Score,
      player1_streak: session.player1Streak,
      player2_streak: session.player2Streak,
      question_started_at: session.questionStartedAt,
      status: session.status,
      winner: session.winner ?? null,
      xp_earned: session.xpEarned ?? 0,
      newly_unlocked_achievements: session.newlyUnlockedAchievements ?? [],
      created_at: session.createdAt,
      completed_at: session.completedAt ?? null,
    });

    if (error) {
      throw new Error(`Failed to persist game session: ${error.message}`);
    }
    return;
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("bb_create_game_session", {
    p_id: session.id,
    p_mode: session.config.mode,
    p_class_level: session.config.classLevel,
    p_subject: session.config.subject,
    p_difficulty: session.config.difficulty,
    p_ai_difficulty: session.config.aiDifficulty,
    p_question_count: session.config.questionCount,
    p_seconds_per_question: session.config.secondsPerQuestion,
    p_player1_name: session.config.player1Name,
    p_player2_name: session.config.player2Name,
    p_question_ids: session.questionIds,
    p_question_started_at: session.questionStartedAt,
  });

  if (error) {
    throw new Error(`Failed to persist game session: ${error.message}`);
  }
}

export async function recordMatchRound(params: {
  session: GameSession;
  attempt: QuestionAttempt;
  player1Points: number;
  player2Points: number;
}): Promise<void> {
  if (isVitest() || isSupabaseAdminConfigured()) {
    await saveGameAnswer(params.session.id, params.session.userId, params.attempt);
    await saveGameSession(params.session);
    return;
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("bb_record_round", {
    p_session_id: params.session.id,
    p_question_index: params.attempt.questionIndex,
    p_question_id: params.attempt.questionId,
    p_p1_answer: params.attempt.player1Answer,
    p_p1_correct: params.attempt.player1Correct,
    p_p1_time_ms: params.attempt.player1TimeMs,
    p_p1_timed_out: params.attempt.player1TimedOut,
    p_p1_points: params.player1Points,
    p_p2_answer: params.attempt.player2Answer,
    p_p2_correct: params.attempt.player2Correct,
    p_p2_time_ms: params.attempt.player2TimeMs,
    p_p2_timed_out: params.attempt.player2TimedOut,
    p_p2_points: params.player2Points,
    p_rope_delta: params.attempt.ropeDelta,
    p_rope_after: params.attempt.ropeAfter,
    p_next_started_at: params.session.questionStartedAt,
  });

  if (error) {
    throw new Error(`Failed to record round: ${error.message}`);
  }
}

export async function completeMatchSessionViaRpc(sessionId: string): Promise<{
  alreadyCompleted: boolean;
  winner?: GameSession["winner"];
  xpEarned: number;
  newlyUnlockedAchievements: string[];
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bb_complete_game_session", {
    p_session_id: sessionId,
  });

  if (error) {
    throw new Error(`Failed to complete match: ${error.message}`);
  }

  const payload = (data ?? {}) as {
    already_completed?: boolean;
    winner?: GameSession["winner"];
    xp_earned?: number;
    newly_unlocked?: string[];
  };

  return {
    alreadyCompleted: Boolean(payload.already_completed),
    winner: payload.winner,
    xpEarned: payload.xp_earned ?? 0,
    newlyUnlockedAchievements: Array.isArray(payload.newly_unlocked) ? payload.newly_unlocked : [],
  };
}

export async function saveGameAnswer(
  sessionId: string,
  userId: string | null,
  attempt: QuestionAttempt
): Promise<void> {
  if (isVitest()) {
    // Already pushed to session.attempts in memory
    return;
  }

  const supabase = await getPrivilegedClient();
  const { error } = await supabase.from("game_answers").insert({
    session_id: sessionId,
    user_id: userId,
    question_index: attempt.questionIndex,
    question_id: attempt.questionId,
    player1_answer: attempt.player1Answer,
    player1_correct: attempt.player1Correct,
    player1_time_ms: attempt.player1TimeMs,
    player1_timed_out: attempt.player1TimedOut,
    player2_answer: attempt.player2Answer,
    player2_correct: attempt.player2Correct,
    player2_time_ms: attempt.player2TimeMs,
    player2_timed_out: attempt.player2TimedOut,
    rope_delta: attempt.ropeDelta,
    rope_after: attempt.ropeAfter,
  });

  if (error) {
    throw new Error(`Failed to persist game answer: ${error.message}`);
  }
}

export async function findGameSessionById(sessionId: string): Promise<GameSession | null> {
  if (isVitest()) {
    return getTestStore().gameSessions.find((s) => s.id === sessionId) ?? null;
  }

  const extra = await listStoredQuestions(false);

  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data: row, error } = await supabase
      .from("game_sessions")
      .select("*")
      .eq("id", sessionId)
      .maybeSingle<GameSessionDbRow>();

    if (error) {
      if (isMissingDatabaseSchemaError(error.message)) {
        throw new Error(`Database query failed: ${error.message}`);
      }
      return null;
    }
    if (!row) return null;

    const { data: answerRows } = await supabase
      .from("game_answers")
      .select("*")
      .eq("session_id", sessionId)
      .order("question_index", { ascending: true });

    return buildGameSessionFromRows(row, (answerRows ?? []) as GameAnswerDbRow[], extra);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bb_get_game_session", {
    p_session_id: sessionId,
  });

  if (error) {
    if (isMissingDatabaseSchemaError(error.message)) {
      throw new Error(`Database query failed: ${error.message}`);
    }
    return null;
  }
  if (!data || typeof data !== "object") return null;

  const payload = data as { session?: GameSessionDbRow; answers?: GameAnswerDbRow[] };
  if (!payload.session) return null;

  return buildGameSessionFromRows(payload.session, payload.answers ?? [], extra);
}

export async function saveGameResult(result: GameResultRecord): Promise<void> {
  if (isVitest()) {
    getTestStore().gameResults.push(result);
    return;
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("game_results").insert({
    id: result.id,
    session_id: result.sessionId,
    user_id: result.userId,
    mode: result.mode,
    class_level: result.classLevel,
    subject: result.subject,
    difficulty: result.difficulty,
    ai_difficulty: result.aiDifficulty ?? null,
    player1_name: result.player1Name,
    player2_name: result.player2Name,
    player1_score: result.player1Score,
    player2_score: result.player2Score,
    final_rope_position: result.finalRopePosition,
    winner: result.winner,
    total_questions: result.totalQuestions,
    correct_count: result.correctCount,
    accuracy: result.accuracy,
    average_time_ms: result.averageTimeMs,
    xp_earned: result.xpEarned,
    created_at: result.createdAt,
  });

  if (error) {
    throw new Error(`Failed to persist game result: ${error.message}`);
  }
}

export async function getUserGameHistory(
  userId: string,
  limit = 20,
  offset = 0
): Promise<{ items: GameResultRecord[]; total: number }> {
  if (isVitest()) {
    const filtered = getTestStore()
      .gameResults.filter((r) => r.userId === userId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return {
      items: filtered.slice(offset, offset + limit),
      total: filtered.length,
    };
  }

  const supabase = await getPrivilegedClient();
  const { data, count, error } = await supabase
    .from("game_results")
    .select("*", { count: "exact" })
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error || !data) return { items: [], total: 0 };

  return {
    items: data.map((r) => ({
      id: r.id,
      sessionId: r.session_id,
      userId: r.user_id,
      mode: r.mode,
      classLevel: r.class_level as ClassLevel,
      subject: r.subject,
      difficulty: r.difficulty,
      aiDifficulty: r.ai_difficulty ?? undefined,
      player1Name: r.player1_name,
      player2Name: r.player2_name,
      player1Score: r.player1_score,
      player2Score: r.player2_score,
      finalRopePosition: r.final_rope_position,
      winner: r.winner,
      totalQuestions: r.total_questions,
      correctCount: r.correct_count,
      accuracy: r.accuracy,
      averageTimeMs: r.average_time_ms,
      xpEarned: r.xp_earned,
      createdAt: r.created_at,
    })),
    total: count ?? data.length,
  };
}

// ============================================================================
// LEARNING PROGRESS
// ============================================================================

export async function getLearningProgress(userId: string): Promise<LearningProgress> {
  if (isVitest()) {
    return (
      getTestStore().learningProgress.find((p) => p.userId === userId) ??
      createEmptyLearningProgress(userId)
    );
  }

  const supabase = await getPrivilegedClient();
  const { data, error } = await supabase
    .from("learning_progress")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) return createEmptyLearningProgress(userId);

  return {
    userId: data.user_id,
    bySubject: data.by_subject,
    byDifficulty: data.by_difficulty,
    topics: data.topics ?? {},
    updatedAt: data.updated_at,
  };
}

export async function saveLearningProgress(progress: LearningProgress): Promise<void> {
  if (isVitest()) {
    const store = getTestStore();
    const idx = store.learningProgress.findIndex((p) => p.userId === progress.userId);
    if (idx === -1) store.learningProgress.push(progress);
    else store.learningProgress[idx] = progress;
    return;
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("learning_progress").upsert({
    user_id: progress.userId,
    by_subject: progress.bySubject,
    by_difficulty: progress.byDifficulty,
    topics: progress.topics,
    updated_at: progress.updatedAt,
  });

  if (error) {
    throw new Error(`Failed to save learning progress: ${error.message}`);
  }
}

// ============================================================================
// ACHIEVEMENTS
// ============================================================================

export async function getUserAchievements(userId: string): Promise<UserAchievement[]> {
  if (isVitest()) {
    return getTestStore().userAchievements.filter((a) => a.userId === userId);
  }

  const supabase = await getPrivilegedClient();
  const { data, error } = await supabase
    .from("user_achievements")
    .select("*")
    .eq("user_id", userId);

  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    userId: row.user_id,
    achievementId: row.achievement_id,
    unlockedAt: row.unlocked_at,
  }));
}

export async function grantUserAchievement(
  userId: string,
  achievementId: string
): Promise<UserAchievement | null> {
  const existing = await getUserAchievements(userId);
  if (existing.some((a) => a.achievementId === achievementId)) {
    return null;
  }

  const record: UserAchievement = {
    id: crypto.randomUUID(),
    userId,
    achievementId,
    unlockedAt: new Date().toISOString(),
  };

  if (isVitest()) {
    getTestStore().userAchievements.push(record);
    return record;
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("user_achievements")
    .insert({
      id: record.id,
      user_id: userId,
      achievement_id: achievementId,
      unlocked_at: record.unlockedAt,
    })
    .select("*")
    .single();

  if (error || !data) return null;
  return {
    id: data.id,
    userId: data.user_id,
    achievementId: data.achievement_id,
    unlockedAt: data.unlocked_at,
  };
}

// ============================================================================
// DAILY CHALLENGE
// ============================================================================

export async function getDailyChallengeRecord(
  dateKey: string,
  classLevel: ClassLevel
): Promise<DailyChallenge | null> {
  if (isVitest()) {
    return (
      getTestStore().dailyChallenges.find(
        (d) => d.dateKey === dateKey && d.classLevel === classLevel
      ) ?? null
    );
  }
  if (!isSupabaseConfigured()) return null;

  const supabase = await getPrivilegedClient();
  const { data, error } = await supabase
    .from("daily_challenges")
    .select("*")
    .eq("date_key", dateKey)
    .eq("class_level", classLevel)
    .maybeSingle();

  if (error || !data) return null;
  return {
    dateKey: data.date_key,
    classLevel: data.class_level as ClassLevel,
    title: data.title,
    theme: data.theme,
    questionIds: data.question_ids ?? [],
    bonusXp: data.bonus_xp,
  };
}

export async function saveDailyChallengeRecord(challenge: DailyChallenge): Promise<void> {
  if (isVitest()) {
    const store = getTestStore();
    const idx = store.dailyChallenges.findIndex(
      (d) => d.dateKey === challenge.dateKey && d.classLevel === challenge.classLevel
    );
    if (idx === -1) store.dailyChallenges.push(challenge);
    else store.dailyChallenges[idx] = challenge;
    return;
  }
  if (!isSupabaseConfigured()) return;

  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    await supabase.from("daily_challenges").upsert(
      {
        date_key: challenge.dateKey,
        class_level: challenge.classLevel,
        title: challenge.title,
        theme: challenge.theme,
        question_ids: challenge.questionIds,
        bonus_xp: challenge.bonusXp,
      },
      { onConflict: "date_key,class_level" }
    );
    return;
  }

  const supabase = await createClient();
  await supabase.rpc("bb_upsert_daily_challenge", {
    p_date_key: challenge.dateKey,
    p_class_level: challenge.classLevel,
    p_title: challenge.title,
    p_theme: challenge.theme,
    p_question_ids: challenge.questionIds,
    p_bonus_xp: challenge.bonusXp,
  });
}

export async function getDailyAttempt(
  userId: string,
  dateKey: string
): Promise<DailyChallengeAttempt | null> {
  if (isVitest()) {
    return (
      getTestStore().dailyChallengeAttempts.find(
        (a) => a.userId === userId && a.dateKey === dateKey
      ) ?? null
    );
  }
  if (!isSupabaseConfigured()) return null;

  const supabase = await getPrivilegedClient();
  const { data, error } = await supabase
    .from("daily_challenge_attempts")
    .select("*")
    .eq("user_id", userId)
    .eq("date_key", dateKey)
    .maybeSingle();

  if (error || !data) return null;
  return {
    id: data.id,
    userId: data.user_id,
    displayName: data.display_name,
    avatar: data.avatar,
    classLevel: data.class_level as ClassLevel,
    dateKey: data.date_key,
    score: data.score,
    correctCount: data.correct_count,
    totalQuestions: data.total_questions,
    timeTakenMs: data.time_taken_ms,
    xpEarned: data.xp_earned,
    createdAt: data.created_at,
  };
}

export async function saveDailyAttempt(attempt: DailyChallengeAttempt): Promise<void> {
  if (isVitest()) {
    getTestStore().dailyChallengeAttempts.push(attempt);
    return;
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("daily_challenge_attempts").insert({
    id: attempt.id,
    user_id: attempt.userId,
    display_name: attempt.displayName,
    avatar: attempt.avatar,
    class_level: attempt.classLevel,
    date_key: attempt.dateKey,
    score: attempt.score,
    correct_count: attempt.correctCount,
    total_questions: attempt.totalQuestions,
    time_taken_ms: attempt.timeTakenMs,
    xp_earned: attempt.xpEarned,
    created_at: attempt.createdAt,
  });

  if (error) {
    throw new Error(`Failed to save daily challenge attempt: ${error.message}`);
  }
}

export async function submitDailyChallengeViaRpc(params: {
  classLevel: ClassLevel;
  dateKey: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  timeTakenMs: number;
  xpEarned: number;
  nextStreak: number;
  progress: LearningProgress;
  candidateAchievements: string[];
}): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bb_submit_daily_challenge", {
    p_class_level: params.classLevel,
    p_date_key: params.dateKey,
    p_score: params.score,
    p_correct_count: params.correctCount,
    p_total_questions: params.totalQuestions,
    p_time_taken_ms: params.timeTakenMs,
    p_xp_earned: params.xpEarned,
    p_next_streak: params.nextStreak,
    p_learning_progress: {
      bySubject: params.progress.bySubject,
      byDifficulty: params.progress.byDifficulty,
      topics: params.progress.topics,
    },
    p_new_achievements: params.candidateAchievements,
  });

  if (error) {
    throw new Error(`Failed to submit daily challenge: ${error.message}`);
  }

  const payload = (data ?? {}) as { newly_unlocked?: string[] };
  return Array.isArray(payload.newly_unlocked) ? payload.newly_unlocked : [];
}

export async function getUserDailyAttempts(
  userId: string,
  limit = 10
): Promise<DailyChallengeAttempt[]> {
  if (isVitest()) {
    return getTestStore()
      .dailyChallengeAttempts.filter((a) => a.userId === userId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, limit);
  }
  if (!isSupabaseConfigured()) return [];

  const supabase = await getPrivilegedClient();
  const { data, error } = await supabase
    .from("daily_challenge_attempts")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    userId: row.user_id,
    displayName: row.display_name,
    avatar: row.avatar,
    classLevel: row.class_level as ClassLevel,
    dateKey: row.date_key,
    score: row.score,
    correctCount: row.correct_count,
    totalQuestions: row.total_questions,
    timeTakenMs: row.time_taken_ms,
    xpEarned: row.xp_earned,
    createdAt: row.created_at,
  }));
}

export async function listDailyLeaderboard(
  dateKey: string,
  limit = 15
): Promise<Omit<DailyChallengeAttempt, "id" | "userId" | "xpEarned" | "createdAt">[]> {
  if (isVitest()) {
    return getTestStore()
      .dailyChallengeAttempts.filter((a) => a.dateKey === dateKey)
      .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.timeTakenMs - b.timeTakenMs))
      .slice(0, limit);
  }
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_daily_challenge_leaderboard", {
    p_date_key: dateKey,
    p_limit: limit,
  });

  if (error || !Array.isArray(data)) return [];
  return data.map((row) => ({
    displayName: row.display_name,
    avatar: row.avatar as AvatarConfig,
    classLevel: row.class_level as ClassLevel,
    dateKey,
    score: row.score,
    correctCount: row.correct_count,
    totalQuestions: row.total_questions,
    timeTakenMs: row.time_taken_ms,
  }));
}

// ============================================================================
// QUESTIONS, FEEDBACK & AI LOGS
// ============================================================================

export async function listStoredQuestions(onlyVerified = true): Promise<Question[]> {
  if (isVitest()) {
    const qs = getTestStore().questions;
    return onlyVerified ? qs.filter((q) => q.verificationStatus === "verified") : [...qs];
  }
  if (!isSupabaseAdminConfigured()) {
    return onlyVerified
      ? CURATED_QUESTIONS.filter((q) => q.verificationStatus === "verified")
      : CURATED_QUESTIONS;
  }

  try {
    const supabase = createAdminClient();
    let query = supabase.from("questions").select("*");
    if (onlyVerified) {
      query = query.eq("verification_status", "verified");
    }
    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return [];
    }
    return data.map((row) => ({
      id: row.id,
      classLevel: row.class_level as ClassLevel,
      subject: row.subject_id as SubjectId,
      topic: row.topic,
      difficulty: row.difficulty,
      type: row.type,
      prompt: row.prompt,
      options: row.options ?? undefined,
      correctAnswer: row.correct_answer,
      acceptedAnswers: row.accepted_answers ?? undefined,
      explanation: row.explanation,
      timeLimitSeconds: row.time_limit_seconds,
      source: row.source,
      verificationStatus: row.verification_status,
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function saveGeneratedQuestions(questions: Question[]): Promise<void> {
  if (questions.length === 0) return;
  if (isVitest()) {
    getTestStore().questions.push(...questions);
    return;
  }

  const supabase = createAdminClient();
  const rows = questions.map((q) => ({
    id: q.id,
    class_level: q.classLevel,
    subject_id: q.subject,
    topic: q.topic,
    difficulty: q.difficulty,
    type: q.type,
    prompt: q.prompt,
    options: q.options ?? null,
    correct_answer: q.correctAnswer,
    accepted_answers: q.acceptedAnswers ?? null,
    explanation: q.explanation,
    time_limit_seconds: q.timeLimitSeconds,
    source: q.source,
    verification_status: q.verificationStatus,
    created_at: q.createdAt ?? new Date().toISOString(),
  }));

  await supabase.from("questions").insert(rows);
}

export async function saveFeedback(entry: FeedbackEntry): Promise<void> {
  if (isVitest()) {
    getTestStore().feedback.push(entry);
    return;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("feedback").insert({
    id: entry.id,
    user_id: entry.userId ?? null,
    name: entry.name,
    role: entry.role,
    category: entry.category,
    message: entry.message,
    rating: entry.rating,
    created_at: entry.createdAt,
  });

  if (error) {
    throw new Error(`Failed to save feedback: ${error.message}`);
  }
}

export async function saveAiGenerationLog(log: AIGenerationLog): Promise<void> {
  if (isVitest()) {
    getTestStore().aiGenerationLogs.push(log);
    return;
  }
  if (!isSupabaseAdminConfigured()) return;

  const supabase = createAdminClient();
  await supabase.from("ai_generation_logs").insert({
    id: log.id,
    user_id: log.userId ?? null,
    action: log.action,
    class_level: log.classLevel ?? null,
    subject: log.subject ?? null,
    used_fallback: log.usedFallback,
    status: log.status,
    created_at: log.createdAt,
  });
}

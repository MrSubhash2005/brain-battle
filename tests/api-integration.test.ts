import crypto from "crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetInMemoryTestStore } from "@/lib/db/test-store";
import { POST as signupPost } from "@/app/api/auth/signup/route";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import { GET as questionsGet } from "@/app/api/questions/route";
import { POST as gameStartPost } from "@/app/api/game/start/route";
import { POST as gameAnswerPost } from "@/app/api/game/answer/route";
import { POST as gameFinishPost } from "@/app/api/game/finish/route";
import { GET as historyGet } from "@/app/api/game/history/route";
import { GET as leaderboardGet } from "@/app/api/leaderboard/route";
import { GET as dailyGet } from "@/app/api/daily-challenge/route";
import { POST as dailySubmitPost } from "@/app/api/daily-challenge/submit/route";
import { GET as profileGet, PATCH as profilePatch } from "@/app/api/profile/route";
import { GET as dashboardGet } from "@/app/api/dashboard/route";
import { GET as progressGet } from "@/app/api/progress/route";
import { GET as userAchievementsGet } from "@/app/api/achievements/user/route";
import { CURATED_QUESTIONS } from "@/lib/data/questions";

interface MockAuthRecord {
  id: string;
  email: string;
  password: string;
  user_metadata: Record<string, unknown>;
}

const mockAuthUsers: MockAuthRecord[] = [];
let currentSessionUser: MockAuthRecord | null = null;

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      signUp: async ({
        email,
        password,
        options,
      }: {
        email: string;
        password: string;
        options?: { data?: Record<string, unknown> };
      }) => {
        const normalized = email.toLowerCase();
        if (mockAuthUsers.some((u) => u.email === normalized)) {
          return { data: { user: null, session: null }, error: { message: "User already registered" } };
        }
        const rec: MockAuthRecord = {
          id: crypto.randomUUID(),
          email: normalized,
          password,
          user_metadata: options?.data ?? {},
        };
        mockAuthUsers.push(rec);
        currentSessionUser = rec;
        return {
          data: {
            user: { id: rec.id, email: rec.email, user_metadata: rec.user_metadata },
            session: { access_token: "mock-token" },
          },
          error: null,
        };
      },
      signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
        const found = mockAuthUsers.find(
          (u) => u.email === email.toLowerCase() && u.password === password
        );
        if (!found) {
          return { data: { user: null, session: null }, error: { message: "Invalid login credentials" } };
        }
        currentSessionUser = found;
        return {
          data: {
            user: { id: found.id, email: found.email, user_metadata: found.user_metadata },
            session: { access_token: "mock-token" },
          },
          error: null,
        };
      },
      signOut: async () => {
        currentSessionUser = null;
        return { error: null };
      },
      getUser: async () => ({
        data: {
          user: currentSessionUser
            ? {
                id: currentSessionUser.id,
                email: currentSessionUser.email,
                user_metadata: currentSessionUser.user_metadata,
              }
            : null,
        },
        error: null,
      }),
    },
  }),
  createAdminClient: () => ({}),
}));

function makeJsonReq(url: string, method: string, body?: unknown) {
  return new Request(url, {
    method,
    headers: { "Content-Type": "application/json", "x-forwarded-for": "127.0.0.1" },
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe("Brain Battle Supabase API Integration Tests", () => {
  beforeEach(() => {
    resetInMemoryTestStore();
    mockAuthUsers.length = 0;
    currentSessionUser = null;
  });

  it("covers signup, login, profile, questions, gameplay, history, XP, leaderboard, achievements, progress, daily challenge, and logout", async () => {
    // 1. Signup & Profile creation
    const signupRes = await signupPost(
      makeJsonReq("http://localhost/api/auth/signup", "POST", {
        displayName: "Ananya_4",
        email: "ananya@example.com",
        password: "Password123",
        classLevel: 4,
      })
    );
    expect(signupRes.status).toBe(201);
    const signupJson = await signupRes.json();
    expect(signupJson.ok).toBe(true);
    expect(signupJson.user.displayName).toBe("Ananya_4");
    expect("passwordHash" in signupJson.user).toBe(false);
    expect("email" in signupJson.user).toBe(false);

    // 2. Logout & Login verification
    const logoutRes = await logoutPost();
    expect(logoutRes.status).toBe(200);
    expect((await dashboardGet()).status).toBe(401);

    const loginRes = await loginPost(
      makeJsonReq("http://localhost/api/auth/login", "POST", {
        email: "ananya@example.com",
        password: "Password123",
      })
    );
    expect(loginRes.status).toBe(200);

    // 3. Question retrieval hides correct answers
    const qRes = await questionsGet(
      new Request("http://localhost/api/questions?classLevel=4&subject=mathematics&count=5")
    );
    expect(qRes.status).toBe(200);
    const qData = await qRes.json();
    expect(qData.questions).toHaveLength(5);
    expect("correctAnswer" in qData.questions[0]).toBe(false);

    // 4. Game Start (verify answers are NOT leaked)
    const startRes = await gameStartPost(
      makeJsonReq("http://localhost/api/game/start", "POST", {
        mode: "pvc",
        classLevel: 4,
        subject: "mathematics",
        difficulty: "mixed",
        aiDifficulty: "easy",
        questionCount: 5,
        secondsPerQuestion: 5,
        player1Name: "Ananya_4",
      })
    );
    expect(startRes.status).toBe(201);
    const startData = await startRes.json();
    expect(startData.questions).toHaveLength(5);
    expect("correctAnswer" in startData.questions[0]).toBe(false);

    // 5. Submit all 5 answers & verify replay protection
    for (let i = 0; i < startData.questions.length; i += 1) {
      const qId = startData.questions[i].id;
      const fullQ = CURATED_QUESTIONS.find((q) => q.id === qId)!;

      const ansRes = await gameAnswerPost(
        makeJsonReq("http://localhost/api/game/answer", "POST", {
          sessionId: startData.session.id,
          questionIndex: i,
          player1Answer: fullQ.correctAnswer,
          player1TimeMs: 1000,
        })
      );
      expect(ansRes.status).toBe(200);
      const ansData = await ansRes.json();
      expect(ansData.attempt.player1Correct).toBe(true);
    }

    const replayRes = await gameAnswerPost(
      makeJsonReq("http://localhost/api/game/answer", "POST", {
        sessionId: startData.session.id,
        questionIndex: 0,
        player1Answer: "test",
        player1TimeMs: 1000,
      })
    );
    expect(replayRes.status).toBe(409);

    // 6. Finish match -> persists result, XP, achievements, learning progress
    const finishRes = await gameFinishPost(
      makeJsonReq("http://localhost/api/game/finish", "POST", {
        sessionId: startData.session.id,
      })
    );
    expect(finishRes.status).toBe(200);
    const finishData = await finishRes.json();
    expect(finishData.summary.winner).toBe("player1");
    expect(finishData.summary.xpEarned).toBeGreaterThan(0);
    expect(finishData.summary.newlyUnlockedAchievements).toContain("first_battle");
    expect(finishData.summary.newlyUnlockedAchievements).toContain("first_victory");
    expect(finishData.summary.newlyUnlockedAchievements).toContain("perfect_round");

    // 7. History, Dashboard, Progress & Achievements endpoints reflect real state
    const histRes = await historyGet(new Request("http://localhost/api/game/history"));
    expect((await histRes.json()).total).toBe(1);

    const dashData = await (await dashboardGet()).json();
    expect(dashData.user.stats.totalGames).toBe(1);
    expect(dashData.user.stats.wins).toBe(1);
    expect(dashData.accuracy).toBe(100);
    expect(dashData.adventureWorlds).toHaveLength(4);

    const progData = await (await progressGet()).json();
    expect(progData.progress.bySubject.mathematics.correct).toBe(5);

    const achData = await (await userAchievementsGet()).json();
    expect(achData.unlockedCount).toBeGreaterThanOrEqual(3);

    // 8. Privacy-safe Leaderboard
    const lbData = await (
      await leaderboardGet(new Request("http://localhost/api/leaderboard?classLevel=4"))
    ).json();
    expect(lbData.entries).toHaveLength(1);
    expect(lbData.entries[0].displayName).toBe("Ananya_4");
    expect("email" in lbData.entries[0]).toBe(false);

    // 9. Daily Challenge & single-claim guard
    const dcData = await (
      await dailyGet(new Request("http://localhost/api/daily-challenge?classLevel=4"))
    ).json();
    expect(dcData.completedToday).toBe(false);

    const dcSubmitRes = await dailySubmitPost(
      makeJsonReq("http://localhost/api/daily-challenge/submit", "POST", {
        classLevel: 4,
        answers: dcData.questions.map((q: { id: string }) => {
          const full = CURATED_QUESTIONS.find((item) => item.id === q.id)!;
          return { questionId: q.id, answer: full.correctAnswer };
        }),
        timeTakenMs: 12000,
      })
    );
    expect(dcSubmitRes.status).toBe(200);
    expect((await dcSubmitRes.json()).dailyStreak).toBe(1);

    const dcSecondRes = await dailySubmitPost(
      makeJsonReq("http://localhost/api/daily-challenge/submit", "POST", {
        classLevel: 4,
        answers: [],
        timeTakenMs: 5000,
      })
    );
    expect(dcSecondRes.status).toBe(409);

    // 10. Profile records & performance badge progress + profile update (equip unlocked crown)
    const profGetRes = await profileGet();
    expect(profGetRes.status).toBe(200);
    const profGetJson = await profGetRes.json();
    expect(profGetJson.totalMatches).toBe(1);
    expect(profGetJson.recentMatches).toHaveLength(1);
    expect(profGetJson.dailyAttempts).toHaveLength(1);
    expect(profGetJson.badgeProgress.length).toBeGreaterThanOrEqual(11);
    const firstVictoryBadge = profGetJson.badgeProgress.find(
      (b: { id: string; unlocked: boolean }) => b.id === "first_victory"
    );
    expect(firstVictoryBadge?.unlocked).toBe(true);

    const profRes = await profilePatch(
      makeJsonReq("http://localhost/api/profile", "PATCH", {
        displayName: "Ananya_Pro",
        avatar: {
          style: "astronaut",
          primaryColor: "#20D9E8",
          accentColor: "#8957FF",
          accessory: "crown",
        },
      })
    );
    expect(profRes.status).toBe(200);
    const profJson = await profRes.json();
    expect(profJson.user.displayName).toBe("Ananya_Pro");
    expect(profJson.user.avatar.accessory).toBe("crown");
  });

  it("allows instant guest battles without auth and preserves local 2-player flow", async () => {
    const startRes = await gameStartPost(
      makeJsonReq("http://localhost/api/game/start", "POST", {
        mode: "local_2p",
        classLevel: 3,
        subject: "mathematics",
        difficulty: "easy",
        aiDifficulty: "easy",
        questionCount: 5,
        secondsPerQuestion: 10,
        player1Name: "Riya",
        player2Name: "Kabir",
      })
    );
    expect(startRes.status).toBe(201);
    const startData = await startRes.json();
    expect(startData.session.id).toBeTruthy();

    for (let i = 0; i < startData.questions.length; i += 1) {
      const qId = startData.questions[i].id;
      const fullQ = CURATED_QUESTIONS.find((q) => q.id === qId)!;
      const ansRes = await gameAnswerPost(
        makeJsonReq("http://localhost/api/game/answer", "POST", {
          sessionId: startData.session.id,
          questionIndex: i,
          player1Answer: "wrong-answer",
          player1TimeMs: 2500,
          player2Answer: fullQ.correctAnswer,
          player2TimeMs: 1200,
        })
      );
      expect(ansRes.status).toBe(200);
    }

    const finishRes = await gameFinishPost(
      makeJsonReq("http://localhost/api/game/finish", "POST", {
        sessionId: startData.session.id,
      })
    );
    expect(finishRes.status).toBe(200);
    const finishData = await finishRes.json();
    expect(finishData.summary.winner).toBe("player2");
  });

  it("blocks unauthenticated access to protected endpoints", async () => {
    expect((await dashboardGet()).status).toBe(401);
    expect((await progressGet()).status).toBe(401);
    expect((await historyGet(new Request("http://localhost/api/game/history"))).status).toBe(401);
    expect((await userAchievementsGet()).status).toBe(401);
  });
});

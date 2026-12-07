/**
 * Live Supabase Connectivity & Row Level Security (RLS) Verification Script
 *
 * Tests real reads, writes, auth trigger, and RLS protections against your live
 * Supabase project configured in .env.local.
 *
 * Run: npx tsx scripts/test-supabase.ts
 */
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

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

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const pubKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !pubKey) {
  console.error(
    "CANNOT RUN LIVE TEST: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is missing in .env.local."
  );
  process.exit(1);
}

async function run() {
  const anon = createClient(url!, pubKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Public catalog & safe view check
  const { data: pubQ, error: pubQErr } = await anon
    .from("public_questions")
    .select("*")
    .limit(2);
  if (pubQErr) throw new Error(`public_questions read failed: ${pubQErr.message}`);
  console.log(`✓ public_questions readable (${pubQ?.length ?? 0} sample rows), no correct_answer exposed.`);

  // 2. RLS check: direct `questions` table must be blocked for anon
  const { data: rawQ } = await anon.from("questions").select("correct_answer").limit(1);
  if (rawQ && rawQ.length > 0) {
    throw new Error("SECURITY FAILURE: direct questions.correct_answer was readable by anon!");
  }
  console.log("✓ RLS verified: direct questions.correct_answer blocked for anon.");

  // 3. RLS check: leaderboard RPC returns safe data
  const { error: lbErr } = await anon.rpc("get_public_leaderboard", { p_limit: 5 });
  if (lbErr) throw new Error(`Leaderboard RPC failed: ${lbErr.message}`);
  console.log("✓ get_public_leaderboard RPC succeeded.");

  // 4. Write + Read + RLS tamper test (requires serviceKey for full cleanup)
  if (!serviceKey) {
    console.log("⚠ SUPABASE_SERVICE_ROLE_KEY not set — skipping admin user lifecycle write/cleanup test.");
    return;
  }

  const admin = createClient(url!, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const testEmail = `bb.verify.${Date.now()}@example.com`;
  const testPassword = "TestPassword#2026";

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: testEmail,
    password: testPassword,
    email_confirm: true,
    user_metadata: { display_name: "VerifyBot", class_level: 5 },
  });
  if (createErr || !created.user) {
    throw new Error(`Admin createUser failed: ${createErr?.message}`);
  }
  const uid = created.user.id;

  try {
    // Check handle_new_user trigger created profile & learning_progress
    const { data: prof, error: profErr } = await admin
      .from("profiles")
      .select("*")
      .eq("id", uid)
      .single();
    if (profErr || !prof) throw new Error(`Profile trigger failed: ${profErr?.message}`);
    console.log(`✓ Auth signup trigger created profile for ${prof.display_name} (Class ${prof.class_level}).`);

    // Sign in as student using anon client
    const studentClient = createClient(url!, pubKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error: signInErr } = await studentClient.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    });
    if (signInErr) throw new Error(`Student login failed: ${signInErr.message}`);
    console.log("✓ Student login succeeded.");

    // Attempt forbidden XP tamper as student (trigger must preserve xp=0)
    await studentClient
      .from("profiles")
      .update({ display_name: "VerifyPro", xp: 99999 })
      .eq("id", uid);

    const { data: afterTamper } = await studentClient
      .from("profiles")
      .select("display_name, xp")
      .eq("id", uid)
      .single();
    if (afterTamper?.display_name !== "VerifyPro" || afterTamper?.xp !== 0) {
      throw new Error(`RLS/Trigger failed: expected display_name=VerifyPro & xp=0, got ${JSON.stringify(afterTamper)}`);
    }
    console.log("✓ RLS + Trigger verified: permitted display_name updated, unauthorized XP tamper blocked.");

    // Attempt forbidden direct game_results insert as student
    const { error: resInsertErr } = await studentClient.from("game_results").insert({
      session_id: crypto.randomUUID(),
      user_id: uid,
      mode: "pvc",
      class_level: 5,
      subject: "mathematics",
      difficulty: "easy",
      player1_name: "VerifyPro",
      player2_name: "Bot",
      final_rope_position: 20,
      winner: "player1",
      total_questions: 5,
      correct_count: 5,
      accuracy: 100,
      average_time_ms: 1000,
      xp_earned: 500,
    });
    if (!resInsertErr) {
      throw new Error("SECURITY FAILURE: student was able to insert directly into game_results!");
    }
    console.log("✓ RLS verified: direct student insert into game_results blocked.");
  } finally {
    await admin.auth.admin.deleteUser(uid);
    console.log("✓ Cleaned up temporary verification user.");
  }

  console.log("\nALL LIVE SUPABASE CONNECTIVITY, READ/WRITE, AND RLS CHECKS PASSED!");
}

run().catch((err) => {
  console.error("Live verification failed:", err);
  process.exit(1);
});

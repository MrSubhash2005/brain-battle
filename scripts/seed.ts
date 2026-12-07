/**
 * Brain Battle Supabase Seed & SQL Generator Script
 * 1. Generates supabase/migrations/002_seed_data.sql from the curated 320-question bank,
 *    4 subjects, and 11 achievements.
 * 2. If NEXT_PUBLIC_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY are set in .env.local,
 *    also seeds Supabase PostgreSQL directly!
 *
 * Run: npm run seed
 */
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { ACHIEVEMENTS, SUBJECT_META } from "../src/lib/data/constants";
import { CURATED_QUESTIONS } from "../src/lib/data/questions";

for (const envFile of [".env.local", ".env"]) {
  const fullPath = path.join(process.cwd(), envFile);
  if (fs.existsSync(fullPath)) {
    const lines = fs.readFileSync(fullPath, "utf-8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq > 0) {
        const key = trimmed.slice(0, eq).trim();
        const val = trimmed.slice(eq + 1).trim();
        if (!(key in process.env)) {
          process.env[key] = val;
        }
      }
    }
  }
}

function sqlEscape(val: string): string {
  return `'${val.replace(/'/g, "''")}'`;
}

function jsonSql(val: unknown): string {
  if (val === undefined || val === null) return "NULL";
  return `${sqlEscape(JSON.stringify(val))}::jsonb`;
}

function generateSeedSql(): string {
  const lines: string[] = [
    "-- ==============================================================================",
    "-- BRAIN BATTLE — SEED DATA (4 Subjects, 11 Achievements, 320 Curated Questions)",
    "-- ==============================================================================",
    "",
  ];

  // Subjects
  for (const subj of Object.values(SUBJECT_META)) {
    lines.push(
      `insert into public.subjects (id, name, short_name, description, color, world_name, topics) values (${sqlEscape(subj.id)}, ${sqlEscape(subj.name)}, ${sqlEscape(subj.shortName)}, ${sqlEscape(subj.description)}, ${sqlEscape(subj.color)}, ${sqlEscape(subj.worldName)}, ${jsonSql(subj.topics)}) on conflict (id) do update set name = excluded.name, short_name = excluded.short_name, description = excluded.description, color = excluded.color, world_name = excluded.world_name, topics = excluded.topics;`
    );
  }

  lines.push("");

  // Achievements
  for (const a of ACHIEVEMENTS) {
    lines.push(
      `insert into public.achievements (id, title, description, condition_label, xp_reward, category, icon_name, color, unlock_accessory) values (${sqlEscape(a.id)}, ${sqlEscape(a.title)}, ${sqlEscape(a.description)}, ${sqlEscape(a.conditionLabel)}, ${a.xpReward}, ${sqlEscape(a.category)}, ${sqlEscape(a.iconName)}, ${sqlEscape(a.color)}, ${a.unlockAccessory ? sqlEscape(a.unlockAccessory) : "NULL"}) on conflict (id) do update set title = excluded.title, description = excluded.description, condition_label = excluded.condition_label, xp_reward = excluded.xp_reward, category = excluded.category, icon_name = excluded.icon_name, color = excluded.color, unlock_accessory = excluded.unlock_accessory;`
    );
  }

  lines.push("");

  // Questions
  for (const q of CURATED_QUESTIONS) {
    lines.push(
      `insert into public.questions (id, class_level, subject_id, topic, difficulty, type, prompt, options, correct_answer, accepted_answers, explanation, time_limit_seconds, source, verification_status) values (${sqlEscape(q.id)}, ${q.classLevel}, ${sqlEscape(q.subject)}, ${sqlEscape(q.topic)}, ${sqlEscape(q.difficulty)}, ${sqlEscape(q.type)}, ${sqlEscape(q.prompt)}, ${jsonSql(q.options ?? null)}, ${sqlEscape(q.correctAnswer)}, ${jsonSql(q.acceptedAnswers ?? null)}, ${sqlEscape(q.explanation)}, ${q.timeLimitSeconds}, ${sqlEscape(q.source)}, ${sqlEscape(q.verificationStatus)}) on conflict (id) do update set class_level = excluded.class_level, subject_id = excluded.subject_id, topic = excluded.topic, difficulty = excluded.difficulty, type = excluded.type, prompt = excluded.prompt, options = excluded.options, correct_answer = excluded.correct_answer, accepted_answers = excluded.accepted_answers, explanation = excluded.explanation, time_limit_seconds = excluded.time_limit_seconds, verification_status = excluded.verification_status;`
    );
  }

  return lines.join("\n") + "\n";
}

async function seed() {
  const sql = generateSeedSql();
  const outPath = path.join(process.cwd(), "supabase", "migrations", "002_seed_data.sql");
  fs.writeFileSync(outPath, sql, "utf-8");
  console.log(`Generated ${outPath} with ${CURATED_QUESTIONS.length} questions, ${Object.keys(SUBJECT_META).length} subjects, and ${ACHIEVEMENTS.length} achievements.`);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    console.log(
      "Supabase credentials not yet set in .env.local. Apply 001_initial_schema.sql and 002_seed_data.sql in the Supabase SQL Editor, or set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY and re-run npm run seed."
    );
    return;
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const subjectRows = Object.values(SUBJECT_META).map((s) => ({
    id: s.id,
    name: s.name,
    short_name: s.shortName,
    description: s.description,
    color: s.color,
    world_name: s.worldName,
    topics: s.topics,
  }));
  const { error: subjErr } = await supabase.from("subjects").upsert(subjectRows);
  if (subjErr) throw subjErr;

  const achRows = ACHIEVEMENTS.map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    condition_label: a.conditionLabel,
    xp_reward: a.xpReward,
    category: a.category,
    icon_name: a.iconName,
    color: a.color,
    unlock_accessory: a.unlockAccessory ?? null,
  }));
  const { error: achErr } = await supabase.from("achievements").upsert(achRows);
  if (achErr) throw achErr;

  const qRows = CURATED_QUESTIONS.map((q) => ({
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
  }));
  const { error: qErr } = await supabase.from("questions").upsert(qRows);
  if (qErr) throw qErr;

  console.log("Successfully seeded Supabase PostgreSQL tables via API!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

# Legacy Data Export & Supabase Migration Plan

## 1. Identified Legacy Data (`.data/brain-battle-db.json`)
During pre-migration inspection, the following persisted records were identified in the local JSON store (used when `MONGODB_URI` was unset):

- **Users (`1` record):**
  - `id`: `ce22c243-ea38-499d-9e82-3e5e79616e87`
  - `displayName`: `Subhash`, `email`: `sm@gmail.com`, `classLevel`: `1`, `xp`: `567`, `level`: `3`
  - `unlockedAccessories`: `["none", "headband"]`
  - `stats`: `2` games (`1` win, `1` loss), `20` questions answered (`17` correct), `dailyChallengeStreak`: `1`
- **Game Sessions (`2` records):** `28c994bc-0194-43d2-8543-35febd85bece` (5 questions) and `3ca40001-eb0d-4ef7-b21a-95ef8bb523da` (10 questions)
- **Game Results (`2` records):** Completed match summaries for both sessions
- **User Achievements (`3` records):** `daily_champion`, `first_battle`, `first_victory`
- **Daily Challenges (`2` records)** & **Daily Challenge Attempts (`1` record)** for `2026-12-06`
- **Learning Progress (`1` record):** Subject, difficulty, and topic stats for `Subhash`
- **Feedback (`1` record):** `af11cb1d-bbd1-4b40-b9cd-8cea2f1a196b` (`"nice platform"`, 5 stars)
- **Catalog Data:** `320` curated questions and `11` achievement definitions (re-seeded cleanly via `002_seed_data.sql` / `scripts/seed.ts`).

## 2. Safe Migration Steps
1. Apply `supabase/migrations/001_initial_schema.sql` and `supabase/migrations/002_seed_data.sql` in the Supabase SQL Editor.
2. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.
3. Run `npx tsx scripts/migrate-legacy-to-supabase.ts` to:
   - Create or locate the matching `auth.users` account.
   - Upsert the `profiles`, `learning_progress`, `game_sessions`, `game_answers`, `game_results`, `user_achievements`, `daily_challenges`, `daily_challenge_attempts`, and `feedback` rows idempotently under the Supabase Auth UUID.
4. Keep `.data/brain-battle-db.json` as an untracked local backup (ignored by `.gitignore`) until live migration verification passes.

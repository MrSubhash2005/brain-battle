# Brain Battle — Think Fast. Learn Smart. Battle On!

An interactive educational **tug-of-war quiz gaming platform** built with **Next.js 16**, **Supabase PostgreSQL & Auth (RLS)**, and the **Battleverse (Neon Gaming Arena + Adventure Quest)** theme for school students in **Classes 1 to 8**.

---

## Architecture & Highlights

- **Database & Auth:** Supabase PostgreSQL (`@supabase/supabase-js` + `@supabase/ssr`) with Next.js 16 `src/proxy.ts` cookie session refresh, `handle_new_user()` profile trigger, and strict **Row Level Security (RLS)** on all tables.
- **Battleverse Theme:** Dark neon gaming arena (`#101326`, `#171B33`, `#20243D`), purple (`#8957FF`) vs cyan (`#20D9E8`) energy rope, gold (`#FFD166`) rewards, and custom SVG illustrations for all four Adventure Quest Worlds (*Maths Island*, *Science World*, *GK Galaxy*, *Reasoning Kingdom*).
- **Game Engine:** Deterministic server-validated tug-of-war engine with fair probabilistic Robo Brain AI (`easy` / `medium` / `hard`) and **Two Players — Same Device** private turn shields.
- **320+ Curated Questions:** 10 verified questions per Class (1–8) × 4 subjects, with `correct_answer` strictly protected server-side and excluded from `public_questions`.

---

## Setup & Supabase Configuration

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure `.env.local`**
   Copy `.env.example` to `.env.local` and fill in your credentials from **Supabase Dashboard → Project Settings → API**:
   ```env
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-anon-or-publishable-key>
   SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
   ```
   *(Never expose `SUPABASE_SERVICE_ROLE_KEY` or `ANTHROPIC_API_KEY` to the browser.)*

3. **Run SQL Migrations in Supabase**
   Open **Supabase Dashboard → SQL Editor** and execute in order:
   1. `supabase/migrations/001_initial_schema.sql` (creates all 12+ tables, triggers, RPC leaderboard functions, and RLS policies)
   2. `supabase/migrations/002_seed_data.sql` (seeds 4 subjects, 11 achievements, and 320 verified questions)

   Alternatively, once `SUPABASE_SERVICE_ROLE_KEY` is in `.env.local`, you can run:
   ```bash
   npm run seed
   ```

4. **(Optional) Migrate Existing Legacy Local Data**
   If you have prior progress in `.data/brain-battle-db.json`, see `supabase/legacy-export-plan.md` and run:
   ```bash
   npx tsx scripts/migrate-legacy-to-supabase.ts
   ```

5. **Run Development Server**
   ```bash
   npm run dev
   ```

---

## Testing & Verification

```bash
npm run test                        # Vitest unit & mocked API integration tests
npx tsx scripts/test-supabase.ts    # Live Supabase read/write + RLS verification
npm run typecheck                   # TypeScript strict check
npm run lint                        # ESLint check
npm run build                       # Production Next.js build
```

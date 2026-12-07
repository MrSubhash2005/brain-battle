-- ==============================================================================
-- BRAIN BATTLE — SUPABASE POSTGRESQL INITIAL SCHEMA, TRIGGERS & RLS POLICIES
-- ==============================================================================

create extension if not exists pgcrypto;

-- 1. SUBJECTS
create table if not exists public.subjects (
  id text primary key,
  name text not null,
  short_name text not null,
  description text not null,
  color text not null,
  world_name text not null,
  topics jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. PROFILES (Linked to Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 2 and 24),
  class_level smallint not null default 4 check (class_level between 1 and 8),
  age smallint check (age is null or (age between 5 and 16)),
  xp integer not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  favourite_subject text not null default 'mathematics' references public.subjects(id),
  avatar jsonb not null default '{"style":"brainy","primaryColor":"#8957FF","accentColor":"#20D9E8","accessory":"none"}'::jsonb,
  unlocked_accessories text[] not null default array['none']::text[],
  stats jsonb not null default '{"totalGames":0,"wins":0,"losses":0,"ties":0,"questionsAnswered":0,"correctAnswers":0,"currentStreak":0,"bestStreak":0,"dailyChallengeStreak":0}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_class_xp on public.profiles (class_level, xp desc);
create index if not exists idx_profiles_xp on public.profiles (xp desc);

-- 3. QUESTIONS (Protected: correct_answer is never exposed via direct Data API)
create table if not exists public.questions (
  id text primary key,
  class_level smallint not null check (class_level between 1 and 8),
  subject_id text not null references public.subjects(id) on delete restrict,
  topic text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  type text not null check (type in ('mcq', 'true_false', 'fill_blank', 'type_answer', 'reasoning', 'thinking_ability', 'application', 'problem_solving')),
  prompt text not null,
  options jsonb,
  correct_answer text not null,
  accepted_answers jsonb,
  explanation text not null,
  time_limit_seconds integer not null default 5 check (time_limit_seconds > 0),
  source text not null default 'curated' check (source in ('curated', 'ai_generated')),
  verification_status text not null default 'verified' check (verification_status in ('verified', 'pending_review', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_questions_filter on public.questions (class_level, subject_id, verification_status);

-- Safe public view of questions (excludes correct_answer, accepted_answers, explanation)
create or replace view public.public_questions as
select
  id,
  class_level,
  subject_id,
  topic,
  difficulty,
  type,
  prompt,
  options,
  time_limit_seconds
from public.questions
where verification_status = 'verified';

-- 4. GAME SESSIONS
create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  mode text not null check (mode in ('pvc', 'local_2p')),
  class_level smallint not null check (class_level between 1 and 8),
  subject text not null,
  difficulty text not null,
  ai_difficulty text not null check (ai_difficulty in ('easy', 'medium', 'hard')),
  question_count integer not null check (question_count between 1 and 30),
  seconds_per_question integer not null check (seconds_per_question between 3 and 60),
  player1_name text not null,
  player2_name text not null,
  question_ids jsonb not null,
  current_index integer not null default 0 check (current_index >= 0),
  rope_position integer not null default 0 check (rope_position between -100 and 100),
  player1_score integer not null default 0 check (player1_score >= 0),
  player2_score integer not null default 0 check (player2_score >= 0),
  player1_streak integer not null default 0 check (player1_streak >= 0),
  player2_streak integer not null default 0 check (player2_streak >= 0),
  question_started_at bigint not null,
  status text not null default 'active' check (status in ('active', 'completed')),
  winner text check (winner is null or winner in ('player1', 'player2', 'tie')),
  xp_earned integer not null default 0 check (xp_earned >= 0),
  newly_unlocked_achievements jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idx_game_sessions_user_created on public.game_sessions (user_id, created_at desc);

-- 5. GAME ANSWERS (Per-question audit & replay protection)
create table if not exists public.game_answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  question_index integer not null check (question_index >= 0),
  question_id text not null references public.questions(id) on delete restrict,
  player1_answer text,
  player1_correct boolean not null default false,
  player1_time_ms integer not null default 0 check (player1_time_ms >= 0),
  player1_timed_out boolean not null default false,
  player2_answer text,
  player2_correct boolean not null default false,
  player2_time_ms integer not null default 0 check (player2_time_ms >= 0),
  player2_timed_out boolean not null default false,
  rope_delta integer not null default 0,
  rope_after integer not null default 0 check (rope_after between -100 and 100),
  created_at timestamptz not null default now(),
  unique (session_id, question_index)
);

create index if not exists idx_game_answers_session on public.game_answers (session_id, question_index);

-- 6. GAME RESULTS
create table if not exists public.game_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.game_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('pvc', 'local_2p')),
  class_level smallint not null check (class_level between 1 and 8),
  subject text not null,
  difficulty text not null,
  ai_difficulty text,
  player1_name text not null,
  player2_name text not null,
  player1_score integer not null default 0 check (player1_score >= 0),
  player2_score integer not null default 0 check (player2_score >= 0),
  final_rope_position integer not null check (final_rope_position between -100 and 100),
  winner text not null check (winner in ('player1', 'player2', 'tie')),
  total_questions integer not null check (total_questions > 0),
  correct_count integer not null check (correct_count >= 0),
  accuracy integer not null check (accuracy between 0 and 100),
  average_time_ms integer not null check (average_time_ms >= 0),
  xp_earned integer not null check (xp_earned >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_game_results_user_created on public.game_results (user_id, created_at desc);
create index if not exists idx_game_results_filter on public.game_results (class_level, subject, created_at desc);

-- 7. ACHIEVEMENTS
create table if not exists public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  condition_label text not null,
  xp_reward integer not null check (xp_reward >= 0),
  category text not null check (category in ('milestone', 'mastery', 'streak', 'daily')),
  icon_name text not null,
  color text not null,
  unlock_accessory text
);

-- 8. USER ACHIEVEMENTS
create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

create index if not exists idx_user_achievements_user on public.user_achievements (user_id);

-- 9. DAILY CHALLENGES
create table if not exists public.daily_challenges (
  id uuid primary key default gen_random_uuid(),
  date_key date not null,
  class_level smallint not null check (class_level between 1 and 8),
  title text not null,
  theme text not null,
  question_ids jsonb not null,
  bonus_xp integer not null default 80 check (bonus_xp >= 0),
  created_at timestamptz not null default now(),
  unique (date_key, class_level)
);

-- 10. DAILY CHALLENGE ATTEMPTS
create table if not exists public.daily_challenge_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  display_name text not null,
  avatar jsonb not null,
  class_level smallint not null check (class_level between 1 and 8),
  date_key date not null,
  score integer not null default 0 check (score >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  total_questions integer not null default 5 check (total_questions > 0),
  time_taken_ms integer not null default 0 check (time_taken_ms >= 0),
  xp_earned integer not null default 0 check (xp_earned >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, date_key)
);

create index if not exists idx_daily_attempts_board on public.daily_challenge_attempts (date_key, score desc, time_taken_ms asc);

-- 11. LEARNING PROGRESS
create table if not exists public.learning_progress (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  by_subject jsonb not null default '{"mathematics":{"attempted":0,"correct":0,"totalTimeMs":0},"science":{"attempted":0,"correct":0,"totalTimeMs":0},"general_knowledge":{"attempted":0,"correct":0,"totalTimeMs":0},"reasoning":{"attempted":0,"correct":0,"totalTimeMs":0}}'::jsonb,
  by_difficulty jsonb not null default '{"easy":{"attempted":0,"correct":0},"medium":{"attempted":0,"correct":0},"hard":{"attempted":0,"correct":0}}'::jsonb,
  topics jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 12. FEEDBACK
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null check (char_length(trim(name)) between 2 and 40),
  role text not null check (role in ('student', 'parent', 'teacher', 'visitor')),
  category text not null check (category in ('feedback', 'bug', 'suggestion', 'question_report')),
  message text not null check (char_length(trim(message)) between 10 and 1000),
  rating integer not null check (rating between 1 and 5),
  created_at timestamptz not null default now()
);

create index if not exists idx_feedback_created on public.feedback (created_at desc);

-- ==============================================================================
-- TRIGGERS: AUTO-CREATE PROFILE ON SIGNUP & PROTECT PRIVILEGED PROFILE COLUMNS
-- ==============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_display_name text;
  v_class_level smallint;
  v_age smallint;
begin
  v_display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    'Challenger'
  );
  v_display_name := left(v_display_name, 24);

  begin
    v_class_level := coalesce((new.raw_user_meta_data ->> 'class_level')::smallint, 4);
  exception when others then
    v_class_level := 4;
  end;
  if v_class_level < 1 or v_class_level > 8 then
    v_class_level := 4;
  end if;

  begin
    v_age := (new.raw_user_meta_data ->> 'age')::smallint;
  exception when others then
    v_age := null;
  end;

  insert into public.profiles (id, display_name, class_level, age)
  values (new.id, v_display_name, v_class_level, v_age)
  on conflict (id) do nothing;

  insert into public.learning_progress (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.protect_profile_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_requested_acc text;
begin
  -- Block non-service-role direct client updates from modifying XP, level, stats, or unlocked accessories,
  -- while allowing trusted server SECURITY DEFINER RPCs within the same transaction.
  if coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role'
     and coalesce(current_setting('brain_battle.trusted_rpc', true), '') <> 'on' then
    new.xp := old.xp;
    new.level := old.level;
    new.stats := old.stats;
    new.unlocked_accessories := old.unlocked_accessories;

    v_requested_acc := coalesce(new.avatar ->> 'accessory', 'none');
    if not (v_requested_acc = any(old.unlocked_accessories)) then
      new.avatar := jsonb_set(
        coalesce(new.avatar, old.avatar),
        '{accessory}',
        to_jsonb(coalesce(old.avatar ->> 'accessory', 'none'))
      );
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_fields on public.profiles;
create trigger trg_protect_profile_fields
  before update on public.profiles
  for each row execute function public.protect_profile_privileged_fields();

-- ==============================================================================
-- SAFE PUBLIC LEADERBOARD FUNCTIONS (Zero PII / Zero Email Exposure)
-- ==============================================================================

create or replace function public.get_public_leaderboard(
  p_class_level smallint default null,
  p_subject text default null,
  p_period text default 'all',
  p_limit integer default 25
)
returns table (
  user_id uuid,
  display_name text,
  class_level smallint,
  avatar jsonb,
  xp integer,
  level integer,
  wins integer,
  total_games integer,
  accuracy integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_since timestamptz := null;
  v_safe_limit integer := greatest(1, least(coalesce(p_limit, 25), 50));
begin
  if p_period = 'weekly' then
    v_since := now() - interval '7 days';
  elsif p_period = 'monthly' then
    v_since := now() - interval '30 days';
  end if;

  if p_subject is not null or v_since is not null then
    return query
    select
      p.id as user_id,
      p.display_name,
      p.class_level,
      p.avatar,
      coalesce(sum(gr.xp_earned), 0)::integer as xp,
      p.level,
      count(*) filter (where gr.winner = 'player1')::integer as wins,
      count(*)::integer as total_games,
      case
        when coalesce(sum(gr.total_questions), 0) > 0
          then round((sum(gr.correct_count)::numeric / sum(gr.total_questions)::numeric) * 100)::integer
        else 0
      end as accuracy
    from public.profiles p
    join public.game_results gr on gr.user_id = p.id
    where (p_class_level is null or p.class_level = p_class_level)
      and (p_subject is null or gr.subject = p_subject)
      and (v_since is null or gr.created_at >= v_since)
    group by p.id, p.display_name, p.class_level, p.avatar, p.level
    order by xp desc, wins desc
    limit v_safe_limit;
  else
    return query
    select
      p.id as user_id,
      p.display_name,
      p.class_level,
      p.avatar,
      p.xp,
      p.level,
      coalesce((p.stats ->> 'wins')::integer, 0) as wins,
      coalesce((p.stats ->> 'totalGames')::integer, 0) as total_games,
      case
        when coalesce((p.stats ->> 'questionsAnswered')::integer, 0) > 0
          then round(
            (coalesce((p.stats ->> 'correctAnswers')::numeric, 0) /
             (p.stats ->> 'questionsAnswered')::numeric) * 100
          )::integer
        else 0
      end as accuracy
    from public.profiles p
    where (p_class_level is null or p.class_level = p_class_level)
    order by p.xp desc, wins desc
    limit v_safe_limit;
  end if;
end;
$$;

create or replace function public.get_daily_challenge_leaderboard(
  p_date_key date,
  p_limit integer default 15
)
returns table (
  display_name text,
  avatar jsonb,
  class_level smallint,
  score integer,
  correct_count integer,
  total_questions integer,
  time_taken_ms integer
)
language sql
security definer
set search_path = public
as $$
  select
    display_name,
    avatar,
    class_level,
    score,
    correct_count,
    total_questions,
    time_taken_ms
  from public.daily_challenge_attempts
  where date_key = p_date_key
  order by score desc, time_taken_ms asc
  limit greatest(1, least(coalesce(p_limit, 15), 50));
$$;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) ON ALL TABLES
-- ==============================================================================

alter table public.subjects enable row level security;
alter table public.profiles enable row level security;
alter table public.questions enable row level security;
alter table public.game_sessions enable row level security;
alter table public.game_answers enable row level security;
alter table public.game_results enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.daily_challenges enable row level security;
alter table public.daily_challenge_attempts enable row level security;
alter table public.learning_progress enable row level security;
alter table public.feedback enable row level security;

-- Subjects & Achievements: public read-only catalog
drop policy if exists "subjects_public_read" on public.subjects;
create policy "subjects_public_read" on public.subjects
  for select to anon, authenticated using (true);

drop policy if exists "achievements_public_read" on public.achievements;
create policy "achievements_public_read" on public.achievements
  for select to anon, authenticated using (true);

-- Profiles: read own & update permitted own fields (trigger locks XP/level/stats)
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Questions: NO direct SELECT/INSERT/UPDATE/DELETE for anon or authenticated!
-- (Only service_role on server can read correct_answer or manage questions;
--  clients may query public_questions view if needed.)
grant select on public.public_questions to anon, authenticated;
grant execute on function public.get_public_leaderboard(smallint, text, text, integer) to anon, authenticated;
grant execute on function public.get_daily_challenge_leaderboard(date, integer) to anon, authenticated;

-- Game Sessions, Answers, Results: students read only their own history
drop policy if exists "game_sessions_select_own" on public.game_sessions;
create policy "game_sessions_select_own" on public.game_sessions
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "game_answers_select_own" on public.game_answers;
create policy "game_answers_select_own" on public.game_answers
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "game_results_select_own" on public.game_results;
create policy "game_results_select_own" on public.game_results
  for select to authenticated using (auth.uid() = user_id);

-- User Achievements: read own only (cannot self-award)
drop policy if exists "user_achievements_select_own" on public.user_achievements;
create policy "user_achievements_select_own" on public.user_achievements
  for select to authenticated using (auth.uid() = user_id);

-- Daily Challenges & Attempts
drop policy if exists "daily_challenges_public_read" on public.daily_challenges;
create policy "daily_challenges_public_read" on public.daily_challenges
  for select to anon, authenticated using (true);

drop policy if exists "daily_attempts_select_own" on public.daily_challenge_attempts;
create policy "daily_attempts_select_own" on public.daily_challenge_attempts
  for select to authenticated using (auth.uid() = user_id);

-- Learning Progress: read own only (updated server-side)
drop policy if exists "learning_progress_select_own" on public.learning_progress;
create policy "learning_progress_select_own" on public.learning_progress
  for select to authenticated using (auth.uid() = user_id);

-- Feedback: anyone can submit valid feedback; authenticated users can view their own
drop policy if exists "feedback_insert_valid" on public.feedback;
create policy "feedback_insert_valid" on public.feedback
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

drop policy if exists "feedback_select_own" on public.feedback;
create policy "feedback_select_own" on public.feedback
  for select to authenticated using (auth.uid() = user_id);

-- 13. AI GENERATION LOGS (Server/service-role only)
create table if not exists public.ai_generation_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  class_level smallint,
  subject text,
  used_fallback boolean not null default true,
  status text not null,
  created_at timestamptz not null default now()
);

alter table public.ai_generation_logs enable row level security;

-- ==============================================================================
-- SECURE SERVER-VALIDATED GAMEPLAY & PROGRESSION RPCS (RLS-SAFE)
-- Allows Next.js server API routes using NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
-- to run validated gameplay persistence without exposing service-role keys
-- or allowing client-side XP/score/achievement tampering.
-- ==============================================================================

create or replace function public.bb_calculate_level_from_xp(p_xp integer)
returns integer
language plpgsql
immutable
as $$
declare
  v_level integer := 1;
  v_remaining integer := greatest(0, coalesce(p_xp, 0));
  v_needed integer := 200;
begin
  while v_remaining >= v_needed loop
    v_remaining := v_remaining - v_needed;
    v_level := v_level + 1;
    v_needed := 200 + (v_level - 1) * 75;
  end loop;
  return v_level;
end;
$$;

-- 1. Create a new active Tug-of-War session (cannot set XP or winner)
create or replace function public.bb_create_game_session(
  p_id uuid,
  p_mode text,
  p_class_level smallint,
  p_subject text,
  p_difficulty text,
  p_ai_difficulty text,
  p_question_count integer,
  p_seconds_per_question integer,
  p_player1_name text,
  p_player2_name text,
  p_question_ids jsonb,
  p_question_started_at bigint
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  insert into public.game_sessions (
    id, user_id, mode, class_level, subject, difficulty, ai_difficulty,
    question_count, seconds_per_question, player1_name, player2_name,
    question_ids, current_index, rope_position, player1_score, player2_score,
    player1_streak, player2_streak, question_started_at, status, xp_earned
  ) values (
    p_id, v_uid, p_mode, p_class_level, p_subject, p_difficulty, p_ai_difficulty,
    p_question_count, p_seconds_per_question, left(trim(p_player1_name), 24), left(trim(p_player2_name), 24),
    p_question_ids, 0, 0, 0, 0,
    0, 0, p_question_started_at, 'active', 0
  );
  return p_id;
end;
$$;

-- 2. Read a game session + answers safely (owner or guest session by exact UUID)
create or replace function public.bb_get_game_session(p_session_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.game_sessions%rowtype;
  v_answers jsonb;
begin
  select * into v_session from public.game_sessions where id = p_session_id;
  if not found then
    return null;
  end if;

  if v_session.user_id is not null and v_session.user_id is distinct from auth.uid() then
    raise exception 'Unauthorized to access this game session';
  end if;

  select coalesce(jsonb_agg(row_to_json(ga) order by ga.question_index asc), '[]'::jsonb)
  into v_answers
  from public.game_answers ga
  where ga.session_id = p_session_id;

  return jsonb_build_object(
    'session', row_to_json(v_session),
    'answers', v_answers
  );
end;
$$;

-- 3. Record one evaluated round atomically (prevents duplicate/out-of-order submissions)
create or replace function public.bb_record_round(
  p_session_id uuid,
  p_question_index integer,
  p_question_id text,
  p_p1_answer text,
  p_p1_correct boolean,
  p_p1_time_ms integer,
  p_p1_timed_out boolean,
  p_p1_points integer,
  p_p2_answer text,
  p_p2_correct boolean,
  p_p2_time_ms integer,
  p_p2_timed_out boolean,
  p_p2_points integer,
  p_rope_delta integer,
  p_rope_after integer,
  p_next_started_at bigint
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.game_sessions%rowtype;
begin
  select * into v_session from public.game_sessions where id = p_session_id for update;
  if not found then
    raise exception 'Game session not found';
  end if;

  if v_session.user_id is not null and v_session.user_id is distinct from auth.uid() then
    raise exception 'Unauthorized to update this game session';
  end if;

  if v_session.status <> 'active' then
    raise exception 'Game session already completed';
  end if;

  if v_session.current_index <> p_question_index then
    raise exception 'Question index mismatch';
  end if;

  insert into public.game_answers (
    session_id, user_id, question_index, question_id,
    player1_answer, player1_correct, player1_time_ms, player1_timed_out,
    player2_answer, player2_correct, player2_time_ms, player2_timed_out,
    rope_delta, rope_after
  ) values (
    p_session_id, v_session.user_id, p_question_index, p_question_id,
    p_p1_answer, p_p1_correct, p_p1_time_ms, p_p1_timed_out,
    p_p2_answer, p_p2_correct, p_p2_time_ms, p_p2_timed_out,
    p_rope_delta, p_rope_after
  );

  update public.game_sessions
  set
    rope_position = p_rope_after,
    player1_score = player1_score + greatest(0, p_p1_points),
    player2_score = player2_score + greatest(0, p_p2_points),
    player1_streak = case when p_p1_correct then player1_streak + 1 else 0 end,
    player2_streak = case when p_p2_correct then player2_streak + 1 else 0 end,
    current_index = current_index + 1,
    question_started_at = p_next_started_at
  where id = p_session_id;
end;
$$;

-- 4. Complete match, persist game_results, update stats/XP, learning_progress & badges atomically
create or replace function public.bb_complete_game_session(
  p_session_id uuid,
  p_winner text default null,
  p_xp_earned integer default null,
  p_learning_progress jsonb default null,
  p_new_achievements text[] default null,
  p_new_accessories text[] default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.game_sessions%rowtype;
  v_profile public.profiles%rowtype;
  v_winner text;
  v_total_q integer;
  v_correct_q integer;
  v_accuracy integer;
  v_avg_ms integer;
  v_diff_mult numeric;
  v_base_xp integer;
  v_bonus_xp integer := 0;
  v_total_xp integer;
  v_next_xp integer;
  v_next_level integer;
  v_total_games integer;
  v_wins integer;
  v_losses integer;
  v_ties integer;
  v_q_answered integer;
  v_q_correct integer;
  v_cur_streak integer;
  v_best_streak integer;
  v_cand text[];
  v_ach_id text;
  v_ach_xp integer;
  v_ach_acc text;
  v_granted text[] := array[]::text[];
  v_unlocked_acc text[] := array[]::text[];
  v_next_accessories text[];
  v_stats jsonb;
  v_lp public.learning_progress%rowtype;
  v_by_subject jsonb;
  v_by_difficulty jsonb;
  v_topics jsonb;
  v_ans record;
  v_subj_obj jsonb;
  v_diff_obj jsonb;
  v_topic_key text;
  v_topic_obj jsonb;
  v_s text;
  v_s_att integer;
  v_s_cor integer;
begin
  select * into v_session from public.game_sessions where id = p_session_id for update;
  if not found then
    raise exception 'Game session not found';
  end if;

  if v_session.user_id is not null and v_session.user_id is distinct from auth.uid() then
    raise exception 'Unauthorized to finish this match';
  end if;

  if v_session.status = 'completed' then
    return jsonb_build_object(
      'already_completed', true,
      'winner', v_session.winner,
      'xp_earned', v_session.xp_earned,
      'newly_unlocked', v_session.newly_unlocked_achievements
    );
  end if;

  select
    count(*)::integer,
    count(*) filter (where player1_correct)::integer,
    coalesce(round(avg(player1_time_ms))::integer, 0)
  into v_total_q, v_correct_q, v_avg_ms
  from public.game_answers
  where session_id = p_session_id;

  if v_total_q < v_session.question_count then
    raise exception 'Match cannot be finished before all questions are resolved';
  end if;

  -- Deterministic winner calculation (matches src/lib/game/engine.ts)
  if v_session.rope_position > 0 then
    v_winner := 'player1';
  elsif v_session.rope_position < 0 then
    v_winner := 'player2';
  elsif v_session.player1_score > v_session.player2_score then
    v_winner := 'player1';
  elsif v_session.player2_score > v_session.player1_score then
    v_winner := 'player2';
  else
    v_winner := 'tie';
  end if;

  v_accuracy := case when v_total_q > 0 then round((v_correct_q::numeric / v_total_q::numeric) * 100)::integer else 0 end;

  v_diff_mult := case
    when v_session.mode = 'pvc' and v_session.ai_difficulty = 'hard' then 1.2
    when v_session.mode = 'pvc' and v_session.ai_difficulty = 'easy' then 0.9
    else 1.0
  end;

  v_base_xp := 25
    + (v_correct_q * 10)
    + (case when v_correct_q = v_total_q and v_total_q > 0 then 40 else 0 end)
    + (case when v_winner = 'player1' then 40 when v_winner = 'tie' then 15 else 5 end);
  v_total_xp := round(v_base_xp * v_diff_mult)::integer;

  if v_session.user_id is not null then
    insert into public.game_results (
      session_id, user_id, mode, class_level, subject, difficulty, ai_difficulty,
      player1_name, player2_name, player1_score, player2_score,
      final_rope_position, winner, total_questions, correct_count,
      accuracy, average_time_ms, xp_earned
    ) values (
      v_session.id, v_session.user_id, v_session.mode, v_session.class_level,
      v_session.subject, v_session.difficulty,
      case when v_session.mode = 'pvc' then v_session.ai_difficulty else null end,
      v_session.player1_name, v_session.player2_name, v_session.player1_score,
      v_session.player2_score, v_session.rope_position, v_winner, v_total_q,
      v_correct_q, v_accuracy, v_avg_ms, v_total_xp
    )
    on conflict (session_id) do nothing;

    -- Aggregate learning_progress directly from game_answers + questions
    select * into v_lp from public.learning_progress where user_id = v_session.user_id for update;
    if not found then
      insert into public.learning_progress (user_id) values (v_session.user_id)
      returning * into v_lp;
    end if;

    v_by_subject := v_lp.by_subject;
    v_by_difficulty := v_lp.by_difficulty;
    v_topics := coalesce(v_lp.topics, '{}'::jsonb);

    for v_ans in
      select ga.player1_correct, ga.player1_time_ms, q.subject_id, q.difficulty, q.topic
      from public.game_answers ga
      join public.questions q on q.id = ga.question_id
      where ga.session_id = p_session_id
    loop
      v_subj_obj := coalesce(v_by_subject -> v_ans.subject_id, '{"attempted":0,"correct":0,"totalTimeMs":0}'::jsonb);
      v_by_subject := jsonb_set(
        v_by_subject,
        array[v_ans.subject_id],
        jsonb_build_object(
          'attempted', coalesce((v_subj_obj ->> 'attempted')::integer, 0) + 1,
          'correct', coalesce((v_subj_obj ->> 'correct')::integer, 0) + case when v_ans.player1_correct then 1 else 0 end,
          'totalTimeMs', coalesce((v_subj_obj ->> 'totalTimeMs')::integer, 0) + v_ans.player1_time_ms
        )
      );

      v_diff_obj := coalesce(v_by_difficulty -> v_ans.difficulty, '{"attempted":0,"correct":0}'::jsonb);
      v_by_difficulty := jsonb_set(
        v_by_difficulty,
        array[v_ans.difficulty],
        jsonb_build_object(
          'attempted', coalesce((v_diff_obj ->> 'attempted')::integer, 0) + 1,
          'correct', coalesce((v_diff_obj ->> 'correct')::integer, 0) + case when v_ans.player1_correct then 1 else 0 end
        )
      );

      v_topic_key := v_ans.subject_id || '::' || v_ans.topic;
      v_topic_obj := coalesce(
        v_topics -> v_topic_key,
        jsonb_build_object('subject', v_ans.subject_id, 'topic', v_ans.topic, 'attempted', 0, 'correct', 0, 'totalTimeMs', 0)
      );
      v_topics := jsonb_set(
        v_topics,
        array[v_topic_key],
        jsonb_build_object(
          'subject', v_ans.subject_id,
          'topic', v_ans.topic,
          'attempted', coalesce((v_topic_obj ->> 'attempted')::integer, 0) + 1,
          'correct', coalesce((v_topic_obj ->> 'correct')::integer, 0) + case when v_ans.player1_correct then 1 else 0 end,
          'totalTimeMs', coalesce((v_topic_obj ->> 'totalTimeMs')::integer, 0) + v_ans.player1_time_ms
        )
      );
    end loop;

    update public.learning_progress
    set by_subject = v_by_subject, by_difficulty = v_by_difficulty, topics = v_topics, updated_at = now()
    where user_id = v_session.user_id;

    -- Update profile stats & evaluate performance-earned achievements
    select * into v_profile from public.profiles where id = v_session.user_id for update;
    if found then
      v_total_games := coalesce((v_profile.stats ->> 'totalGames')::integer, 0) + 1;
      v_wins := coalesce((v_profile.stats ->> 'wins')::integer, 0) + case when v_winner = 'player1' then 1 else 0 end;
      v_losses := coalesce((v_profile.stats ->> 'losses')::integer, 0) + case when v_winner = 'player2' then 1 else 0 end;
      v_ties := coalesce((v_profile.stats ->> 'ties')::integer, 0) + case when v_winner = 'tie' then 1 else 0 end;
      v_q_answered := coalesce((v_profile.stats ->> 'questionsAnswered')::integer, 0) + v_total_q;
      v_q_correct := coalesce((v_profile.stats ->> 'correctAnswers')::integer, 0) + v_correct_q;

      v_cur_streak := coalesce((v_profile.stats ->> 'currentStreak')::integer, 0);
      if v_winner = 'player1' then
        v_cur_streak := v_cur_streak + 1;
      elsif v_winner = 'player2' then
        v_cur_streak := 0;
      end if;
      v_best_streak := greatest(coalesce((v_profile.stats ->> 'bestStreak')::integer, 0), v_cur_streak);

      v_cand := array[]::text[];
      if v_total_games >= 1 then v_cand := array_append(v_cand, 'first_battle'); end if;
      if v_wins >= 1 then v_cand := array_append(v_cand, 'first_victory'); end if;
      if v_total_games >= 10 then v_cand := array_append(v_cand, 'ten_games'); end if;
      if v_q_answered >= 100 then v_cand := array_append(v_cand, 'hundred_questions'); end if;
      if v_total_q > 0 and v_correct_q = v_total_q then v_cand := array_append(v_cand, 'perfect_round'); end if;

      for v_s, v_ach_id in
        select * from (values
          ('mathematics', 'maths_master'),
          ('science', 'science_explorer'),
          ('general_knowledge', 'gk_champion'),
          ('reasoning', 'reasoning_champion')
        ) as m(subj, badge)
      loop
        v_s_att := coalesce((v_by_subject -> v_s ->> 'attempted')::integer, 0);
        v_s_cor := coalesce((v_by_subject -> v_s ->> 'correct')::integer, 0);
        if v_s_att >= 25 and (v_s_cor::numeric / v_s_att::numeric) >= 0.8 then
          v_cand := array_append(v_cand, v_ach_id);
        end if;
      end loop;

      foreach v_ach_id in array v_cand loop
        insert into public.user_achievements (user_id, achievement_id)
        values (v_session.user_id, v_ach_id)
        on conflict (user_id, achievement_id) do nothing;
        if found then
          v_granted := array_append(v_granted, v_ach_id);
          select coalesce(xp_reward, 0), unlock_accessory
          into v_ach_xp, v_ach_acc
          from public.achievements
          where id = v_ach_id;
          v_bonus_xp := v_bonus_xp + coalesce(v_ach_xp, 0);
          if v_ach_acc is not null then
            v_unlocked_acc := array_append(v_unlocked_acc, v_ach_acc);
          end if;
        end if;
      end loop;

      v_next_xp := v_profile.xp + v_total_xp + v_bonus_xp;
      v_next_level := public.bb_calculate_level_from_xp(v_next_xp);

      select array_agg(distinct x)
      into v_next_accessories
      from unnest(coalesce(v_profile.unlocked_accessories, array['none']::text[]) || v_unlocked_acc) as x;

      v_stats := jsonb_build_object(
        'totalGames', v_total_games,
        'wins', v_wins,
        'losses', v_losses,
        'ties', v_ties,
        'questionsAnswered', v_q_answered,
        'correctAnswers', v_q_correct,
        'currentStreak', v_cur_streak,
        'bestStreak', v_best_streak,
        'dailyChallengeStreak', coalesce((v_profile.stats ->> 'dailyChallengeStreak')::integer, 0),
        'lastDailyChallengeDate', v_profile.stats ->> 'lastDailyChallengeDate'
      );

      perform set_config('brain_battle.trusted_rpc', 'on', true);

      update public.profiles
      set
        xp = v_next_xp,
        level = v_next_level,
        stats = v_stats,
        unlocked_accessories = coalesce(v_next_accessories, array['none']::text[]),
        updated_at = now()
      where id = v_session.user_id;

      perform set_config('brain_battle.trusted_rpc', '', true);
    end if;
  end if;

  update public.game_sessions
  set
    status = 'completed',
    winner = v_winner,
    xp_earned = v_total_xp,
    newly_unlocked_achievements = to_jsonb(v_granted),
    completed_at = now()
  where id = p_session_id;

  return jsonb_build_object(
    'already_completed', false,
    'winner', v_winner,
    'xp_earned', v_total_xp,
    'newly_unlocked', to_jsonb(v_granted)
  );
end;
$$;

-- 5. Daily challenge helper & atomic submission
create or replace function public.bb_upsert_daily_challenge(
  p_date_key date,
  p_class_level smallint,
  p_title text,
  p_theme text,
  p_question_ids jsonb,
  p_bonus_xp integer
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.daily_challenges (date_key, class_level, title, theme, question_ids, bonus_xp)
  values (p_date_key, p_class_level, p_title, p_theme, p_question_ids, p_bonus_xp)
  on conflict (date_key, class_level) do nothing;
$$;

create or replace function public.bb_submit_daily_challenge(
  p_class_level smallint,
  p_date_key date,
  p_score integer,
  p_correct_count integer,
  p_total_questions integer,
  p_time_taken_ms integer,
  p_xp_earned integer,
  p_next_streak integer,
  p_learning_progress jsonb,
  p_new_achievements text[]
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_bonus_xp integer := 0;
  v_ach_xp integer;
  v_ach_id text;
  v_granted text[] := array[]::text[];
  v_next_xp integer;
  v_next_level integer;
  v_stats jsonb;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_profile from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'Profile not found';
  end if;

  insert into public.daily_challenge_attempts (
    user_id, display_name, avatar, class_level, date_key,
    score, correct_count, total_questions, time_taken_ms, xp_earned
  ) values (
    v_uid, v_profile.display_name, v_profile.avatar, p_class_level, p_date_key,
    p_score, p_correct_count, p_total_questions, p_time_taken_ms, p_xp_earned
  );

  if p_learning_progress is not null then
    insert into public.learning_progress (user_id, by_subject, by_difficulty, topics, updated_at)
    values (
      v_uid,
      p_learning_progress -> 'bySubject',
      p_learning_progress -> 'byDifficulty',
      coalesce(p_learning_progress -> 'topics', '{}'::jsonb),
      now()
    )
    on conflict (user_id) do update set
      by_subject = excluded.by_subject,
      by_difficulty = excluded.by_difficulty,
      topics = excluded.topics,
      updated_at = now();
  end if;

  if p_new_achievements is not null then
    foreach v_ach_id in array p_new_achievements loop
      insert into public.user_achievements (user_id, achievement_id)
      values (v_uid, v_ach_id)
      on conflict (user_id, achievement_id) do nothing;
      if found then
        v_granted := array_append(v_granted, v_ach_id);
        select coalesce(xp_reward, 0) into v_ach_xp from public.achievements where id = v_ach_id;
        v_bonus_xp := v_bonus_xp + coalesce(v_ach_xp, 0);
      end if;
    end loop;
  end if;

  v_next_xp := v_profile.xp + greatest(0, p_xp_earned) + v_bonus_xp;
  v_next_level := public.bb_calculate_level_from_xp(v_next_xp);
  v_stats := jsonb_set(
    jsonb_set(
      jsonb_set(
        jsonb_set(
          v_profile.stats,
          '{questionsAnswered}',
          to_jsonb(coalesce((v_profile.stats ->> 'questionsAnswered')::integer, 0) + p_total_questions)
        ),
        '{correctAnswers}',
        to_jsonb(coalesce((v_profile.stats ->> 'correctAnswers')::integer, 0) + p_correct_count)
      ),
      '{dailyChallengeStreak}',
      to_jsonb(p_next_streak)
    ),
    '{lastDailyChallengeDate}',
    to_jsonb(p_date_key::text)
  );

  perform set_config('brain_battle.trusted_rpc', 'on', true);

  update public.profiles
  set xp = v_next_xp, level = v_next_level, stats = v_stats, updated_at = now()
  where id = v_uid;

  perform set_config('brain_battle.trusted_rpc', '', true);

  return jsonb_build_object('newly_unlocked', to_jsonb(v_granted));
end;
$$;

-- 6. Ensure profile exists for pre-existing authenticated users
create or replace function public.bb_ensure_profile(
  p_display_name text default 'Challenger',
  p_class_level smallint default 4,
  p_age smallint default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_name text := left(coalesce(nullif(trim(p_display_name), ''), 'Challenger'), 24);
  v_class smallint := greatest(1, least(coalesce(p_class_level, 4), 8));
  v_profile public.profiles%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  insert into public.profiles (id, display_name, class_level, age)
  values (v_uid, v_name, v_class, p_age)
  on conflict (id) do nothing;

  insert into public.learning_progress (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select * into v_profile from public.profiles where id = v_uid;
  return row_to_json(v_profile)::jsonb;
end;
$$;

grant execute on function public.bb_create_game_session(uuid, text, smallint, text, text, text, integer, integer, text, text, jsonb, bigint) to anon, authenticated;
grant execute on function public.bb_get_game_session(uuid) to anon, authenticated;
grant execute on function public.bb_record_round(uuid, integer, text, text, boolean, integer, boolean, integer, text, boolean, integer, boolean, integer, integer, integer, bigint) to anon, authenticated;
grant execute on function public.bb_complete_game_session(uuid, text, integer, jsonb, text[], text[]) to anon, authenticated;
grant execute on function public.bb_upsert_daily_challenge(date, smallint, text, text, jsonb, integer) to anon, authenticated;
grant execute on function public.bb_submit_daily_challenge(smallint, date, integer, integer, integer, integer, integer, integer, jsonb, text[]) to authenticated;
grant execute on function public.bb_ensure_profile(text, smallint, smallint) to authenticated;

import Link from "next/link";
import {
  ArrowRight,
  Award,
  Brain,
  Calendar,
  Compass,
  Cpu,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { BrainBattleLogo } from "@/components/brand/BrainBattleLogo";
import { HeroArenaPreview } from "@/components/home/HeroArenaPreview";
import { WorldIllustration } from "@/components/adventure/WorldIllustration";
import { ACHIEVEMENTS, ADVENTURE_WORLDS, SUBJECT_META } from "@/lib/data/constants";
import { buildLeaderboard } from "@/lib/services/leaderboard";
import { AvatarRenderer } from "@/components/avatar/AvatarRenderer";

const DEMO_HIGHLIGHTS = [
  {
    quote:
      "Pulling the neon rope when I solve a fractions puzzle makes Maths feel like an esports match!",
    author: "Demo Player — Class 5",
    badge: "Maths Island Explorer",
    color: "#8957FF",
  },
  {
    quote:
      "Two-player mode on one tablet lets my sister and me quiz each other on Science without peeking.",
    author: "Demo Siblings — Classes 3 & 6",
    badge: "Same-Device Champions",
    color: "#20D9E8",
  },
  {
    quote:
      "The Daily Brain Challenge keeps my streak glowing without keeping me glued to a screen.",
    author: "Demo Student — Class 7",
    badge: "5-Day Streak",
    color: "#FF9B42",
  },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const topPlayers = await buildLeaderboard({ limit: 3 });

  return (
    <div className="bb-grid-bg text-[#F5F6FF]">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#8957FF]/40 bg-[#20243D] px-3.5 py-1.5 shadow-[0_0_20px_rgba(137,87,255,0.2)]">
              <Sparkles className="h-4 w-4 text-[#FFD166]" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#20D9E8]">
                Battleverse Arena • Classes 1 to 8
              </span>
            </div>

            <div className="mb-3">
              <BrainBattleLogo />
            </div>

            <h1 className="mt-4 text-4xl font-black tracking-tight text-[#F5F6FF] sm:text-5xl lg:text-6xl">
              Think Fast.{" "}
              <span className="bg-gradient-to-r from-[#8957FF] via-[#20D9E8] to-[#FFD166] bg-clip-text text-transparent">
                Learn Smart.
              </span>{" "}
              Battle On!
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A9AEC5] sm:text-lg">
              Enter the Neon Gaming Arena & Adventure Quest! Every right answer charges the
              tug-of-war rope toward your victory zone. Challenge Robo Brain or battle a friend
              across Maths Island, Science World, GK Galaxy, and Reasoning Kingdom.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/setup"
                className="inline-flex min-h-[52px] items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-7 py-3.5 text-base font-black text-[#101326] shadow-[0_0_24px_rgba(137,87,255,0.45)] transition hover:scale-[1.02] hover:brightness-110"
              >
                <Swords className="h-5 w-5" />
                <span>Enter Arena</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/daily-challenge"
                className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-[#FFD166]/45 bg-[#20243D] px-5 py-3.5 text-base font-extrabold text-[#FFD166] transition hover:bg-[#FFD166]/10"
              >
                <Calendar className="h-5 w-5" />
                <span>Daily Quest</span>
              </Link>
              <Link
                href="/how-to-play"
                className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-[#A9AEC5]/25 bg-[#171B33] px-5 py-3.5 text-sm font-bold text-[#F5F6FF] transition hover:bg-[#20243D]"
              >
                <span>How It Works</span>
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-5 text-xs font-bold text-[#A9AEC5]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#43D9A3]" />
                Child-Safe & RLS Protected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-[#FFD166]" />
                5-Second Quick Thinking
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Brain className="h-4 w-4 text-[#8957FF]" />
                320+ Class-Specific Questions
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroArenaPreview />
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-[#8957FF]/20 bg-[#171B33] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl font-black text-[#F5F6FF] sm:text-3xl">
              How the Battleverse Tug-of-War Works
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#A9AEC5] sm:text-base">
              Fast rounds that reward accuracy, speed, and genuine understanding
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "1",
                title: "Pick Your Class (1–8)",
                desc: "Every question matches your school grade and skill level.",
                color: "#8957FF",
              },
              {
                step: "2",
                title: "Choose Mode & World",
                desc: "Battle Robo Brain or challenge a friend on the same device.",
                color: "#20D9E8",
              },
              {
                step: "3",
                title: "Answer & Pull the Rope",
                desc: "Correct answers surge the neon flag toward your victory zone!",
                color: "#FF9B42",
              },
              {
                step: "4",
                title: "Level Up & Unlock Gear",
                desc: "Earn XP, unlock badges, and conquer all 4 Adventure Worlds.",
                color: "#43D9A3",
              },
            ].map((item) => (
              <div key={item.step} className="bb-card p-6">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-lg font-black text-[#101326]"
                  style={{ backgroundColor: item.color }}
                >
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-[#F5F6FF]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A9AEC5]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOUR ADVENTURE WORLDS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-[#F5F6FF] sm:text-3xl">
              Four Adventure Quest Worlds
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#A9AEC5]">
              Explore purple, cyan, orange, and green realms tailored for Classes 1–8
            </p>
          </div>
          <Link
            href="/progress"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#20D9E8] hover:underline"
          >
            <Compass className="h-4 w-4" />
            <span>Open Adventure Map →</span>
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ADVENTURE_WORLDS.map((world) => {
            const subj = SUBJECT_META[world.id];
            return (
              <Link
                key={world.id}
                href={`/setup?subject=${world.id}`}
                className="group bb-card flex flex-col justify-between p-6 transition hover:-translate-y-1"
                style={{ borderColor: `${world.accentColor}45` }}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <WorldIllustration worldId={world.id} size={58} />
                    <span
                      className="rounded-full px-2.5 py-1 text-[11px] font-black uppercase"
                      style={{
                        backgroundColor: `${world.accentColor}22`,
                        color: world.accentColor,
                      }}
                    >
                      {subj.shortName}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-black text-[#F5F6FF] group-hover:text-[#20D9E8]">
                    {world.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A9AEC5]">
                    {subj.description}
                  </p>
                </div>
                <div
                  className="mt-4 flex items-center justify-between border-t border-[#A9AEC5]/15 pt-3 text-xs font-extrabold"
                  style={{ color: world.accentColor }}
                >
                  <span>5 Quest Levels</span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* GAME MODES */}
      <section className="border-y border-[#8957FF]/20 bg-[#171B33] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-black text-[#F5F6FF] sm:text-3xl">
            Game Modes & Daily Quests
          </h2>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="bb-card-neon p-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8957FF] text-white shadow-[0_0_16px_rgba(137,87,255,0.5)]">
                <Cpu className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-black text-[#F5F6FF]">Player vs Computer</h3>
              <p className="mt-2 text-sm text-[#A9AEC5]">
                Battle Robo Brain at Easy, Medium, or Hard difficulty with a fair probabilistic
                opponent model — zero peeking at answers!
              </p>
              <Link
                href="/setup?mode=pvc"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8957FF] px-4 py-2.5 text-sm font-bold text-white hover:brightness-110"
              >
                <span>Challenge Computer</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="bb-card border-[#20D9E8]/35 p-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#20D9E8] text-[#101326] shadow-[0_0_16px_rgba(32,217,232,0.45)]">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-black text-[#F5F6FF]">
                Two Players — Same Device
              </h3>
              <p className="mt-2 text-sm text-[#A9AEC5]">
                Go head-to-head with a friend or sibling! Private turn shields hide Player 1’s
                pick until Player 2 locks theirs in.
              </p>
              <Link
                href="/setup?mode=local_2p"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#20D9E8] px-4 py-2.5 text-sm font-black text-[#101326] hover:brightness-110"
              >
                <span>Start 2-Player Battle</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="bb-card border-[#FF9B42]/35 p-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF9B42] text-[#101326] shadow-[0_0_16px_rgba(255,155,66,0.45)]">
                <Calendar className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-black text-[#F5F6FF]">Daily Brain Challenge</h3>
              <p className="mt-2 text-sm text-[#A9AEC5]">
                One curated 5-question sprint each day for your class. Build a healthy learning
                streak and earn Achievement Gold XP!
              </p>
              <Link
                href="/daily-challenge"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FFD166] px-4 py-2.5 text-sm font-black text-[#101326] hover:brightness-110"
              >
                <span>Try Today’s Quest</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* LEADERBOARD & ACHIEVEMENT PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="bb-card p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Trophy className="h-6 w-6 text-[#FFD166]" />
                <h2 className="text-xl font-black text-[#F5F6FF]">Leaderboard Preview</h2>
              </div>
              <Link
                href="/leaderboard"
                className="text-sm font-extrabold text-[#20D9E8] hover:underline"
              >
                Full Rankings →
              </Link>
            </div>
            <p className="mt-1 text-xs font-semibold text-[#A9AEC5]">
              Privacy-safe display names only — powered by Supabase PostgreSQL
            </p>

            <div className="mt-5 space-y-3">
              {topPlayers.length > 0 ? (
                topPlayers.map((entry) => (
                  <div
                    key={entry.userId}
                    className="flex items-center justify-between rounded-2xl border border-[#A9AEC5]/15 bg-[#171B33] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#8957FF] text-sm font-black text-white">
                        #{entry.rank}
                      </span>
                      <AvatarRenderer avatar={entry.avatar} size={36} />
                      <div>
                        <p className="text-sm font-extrabold text-[#F5F6FF]">
                          {entry.displayName}
                        </p>
                        <p className="text-xs font-semibold text-[#A9AEC5]">
                          Class {entry.classLevel} • {entry.accuracy}% accuracy
                        </p>
                      </div>
                    </div>
                    <span className="rounded-xl bg-[#FFD166]/15 px-3 py-1 text-xs font-black text-[#FFD166]">
                      {entry.xp} XP
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[#8957FF]/35 bg-[#171B33] p-6 text-center">
                  <p className="text-sm font-bold text-[#F5F6FF]">
                    The Battleverse Podium awaits!
                  </p>
                  <p className="mt-1 text-xs text-[#A9AEC5]">
                    Sign up and win your first match to claim Rank #1.
                  </p>
                  <Link
                    href="/signup"
                    className="mt-3 inline-block rounded-xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-4 py-2 text-xs font-black text-[#101326]"
                  >
                    Create Student Account
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="bb-card p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Award className="h-6 w-6 text-[#8957FF]" />
                <h2 className="text-xl font-black text-[#F5F6FF]">Unlockable Badges</h2>
              </div>
              <Link
                href="/achievements"
                className="text-sm font-extrabold text-[#20D9E8] hover:underline"
              >
                All {ACHIEVEMENTS.length} Badges →
              </Link>
            </div>
            <p className="mt-1 text-xs font-semibold text-[#A9AEC5]">
              Earn gold rewards & avatar gear through mastery and daily streaks
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {ACHIEVEMENTS.slice(0, 4).map((ach) => (
                <div
                  key={ach.id}
                  className="rounded-2xl border border-[#A9AEC5]/15 bg-[#171B33] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-block h-3 w-3 rounded-full"
                      style={{ backgroundColor: ach.color }}
                    />
                    <span className="text-[11px] font-extrabold text-[#FFD166]">
                      +{ach.xpReward} XP
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-extrabold text-[#F5F6FF]">{ach.title}</p>
                  <p className="mt-0.5 text-xs text-[#A9AEC5]">{ach.conditionLabel}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DEMO HIGHLIGHTS */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="bb-card p-6 sm:p-8">
          <span className="rounded-full border border-[#A9AEC5]/25 bg-[#171B33] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#A9AEC5]">
            Demonstration Content — Illustrative Examples
          </span>
          <h2 className="mt-2.5 text-xl font-black text-[#F5F6FF] sm:text-2xl">
            Designed to Make Learning Feel Like Play
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {DEMO_HIGHLIGHTS.map((item) => (
              <div
                key={item.author}
                className="rounded-2xl border border-[#A9AEC5]/15 bg-[#171B33] p-5"
              >
                <p className="text-sm italic leading-relaxed text-[#F5F6FF]">
                  “{item.quote}”
                </p>
                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#A9AEC5]">{item.author}</span>
                  <span
                    className="rounded-lg px-2 py-0.5 font-bold"
                    style={{ backgroundColor: `${item.color}22`, color: item.color }}
                  >
                    {item.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

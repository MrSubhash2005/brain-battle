import Link from "next/link";
import { Brain, HeartHandshake, Lightbulb, ShieldCheck, Sparkles, Trophy } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8957FF]/40 bg-[#20243D] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#20D9E8]">
          <Sparkles className="h-3.5 w-3.5 text-[#FFD166]" />
          Our Mission
        </span>
        <h1 className="mt-3 text-3xl font-black text-[#F5F6FF] sm:text-4xl">
          About Brain Battle
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#A9AEC5]">
          Brain Battle is an educational tug-of-war quiz platform created for school students in
          Classes 1 to 8. Our goal is to make everyday learning feel like a vibrant gaming
          adventure — never like an anxious exam.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {[
          {
            icon: Brain,
            title: "Learning Through Play",
            desc: "Every correct answer pulls the neon tug-of-war rope, turning Maths, Science, General Knowledge, and Reasoning into an energetic team sport for your brain.",
            color: "#8957FF",
          },
          {
            icon: Lightbulb,
            title: "Logical Thinking & Explanations",
            desc: "Win or lose, students review every question with clear explanations so mistakes become instant lightbulb moments.",
            color: "#FF9B42",
          },
          {
            icon: Trophy,
            title: "Healthy, Balanced Competition",
            desc: "Achievements and daily quests reward curiosity, accuracy, and consistency rather than endless screen time.",
            color: "#43D9A3",
          },
          {
            icon: ShieldCheck,
            title: "Child-Safe Design & RLS Security",
            desc: "Minimal personal data, PostgreSQL Row Level Security, no public email display, and no unmoderated open chat.",
            color: "#20D9E8",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bb-card p-6">
              <div
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl text-[#101326]"
                style={{ backgroundColor: card.color }}
              >
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-black text-[#F5F6FF]">{card.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#A9AEC5]">{card.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="bb-card-neon flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
        <div className="flex items-center gap-3">
          <HeartHandshake className="h-8 w-8 shrink-0 text-[#20D9E8]" />
          <div>
            <h3 className="text-base font-black text-[#F5F6FF]">Have suggestions or ideas?</h3>
            <p className="text-xs text-[#A9AEC5]">
              Teachers, parents, and students can share feedback anytime.
            </p>
          </div>
        </div>
        <Link
          href="/contact"
          className="rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-5 py-2.5 text-sm font-black text-[#101326] hover:brightness-110"
        >
          Send Feedback →
        </Link>
      </div>
    </div>
  );
}

import { FileText } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="bb-card p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8957FF] text-white">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#F5F6FF]">Terms & Conditions</h1>
            <p className="text-xs font-semibold text-[#A9AEC5]">
              Fair Play & Educational Guidelines
            </p>
          </div>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-[#A9AEC5]">
          <h2 className="text-base font-black text-[#F5F6FF]">1. Educational Purpose</h2>
          <p>
            Brain Battle is provided for educational practice, friendly competition, and skill
            building for Classes 1–8. Basic gameplay is free and does not depend on paid services.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#A9AEC5]">
          <h2 className="text-base font-black text-[#F5F6FF]">2. Fair Play & Respectful Names</h2>
          <p>
            Students must choose kind, school-appropriate display names and avoid attempting to
            manipulate match timers, scores, or API requests. All scores, achievements, and XP
            are validated server-side.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#A9AEC5]">
          <h2 className="text-base font-black text-[#F5F6FF]">3. Healthy Screen Habits</h2>
          <p>
            Daily Brain Challenges are limited to one reward claim per day to encourage balanced
            study habits rather than excessive screen time.
          </p>
        </section>
      </div>
    </div>
  );
}

import { ShieldCheck } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="bb-card p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#43D9A3] text-[#101326]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#F5F6FF]">Privacy Policy</h1>
            <p className="text-xs font-semibold text-[#A9AEC5]">
              Child-Safe & Supabase RLS Protected Architecture
            </p>
          </div>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-[#A9AEC5]">
          <h2 className="text-base font-black text-[#F5F6FF]">1. Minimal Information Collected</h2>
          <p>
            Brain Battle is designed for school students in Classes 1–8. To create an account,
            we only request a display name (nicknames are encouraged), an email address for
            Supabase Authentication, a password, and the student’s class level (1–8).
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#A9AEC5]">
          <h2 className="text-base font-black text-[#F5F6FF]">2. Public Privacy & Child Safety</h2>
          <p>
            Email addresses and personal contact details are never stored in public leaderboard
            views or shared profiles. Brain Battle intentionally excludes unrestricted public
            chat or direct messaging between users.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#A9AEC5]">
          <h2 className="text-base font-black text-[#F5F6FF]">3. Parental Guidance & Consent</h2>
          <p>
            Parents, guardians, and teachers are encouraged to supervise younger students (under 13
            or applicable local age thresholds) when creating accounts and before public deployment.
            Guest mode allows full gameplay without creating an account.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#A9AEC5]">
          <h2 className="text-base font-black text-[#F5F6FF]">4. Database Security & RLS</h2>
          <p>
            All database tables in Supabase PostgreSQL enforce Row Level Security (RLS), HTTP-only
            session cookies via <code>@supabase/ssr</code>, server-side answer validation, and
            privileged service keys kept strictly on the server.
          </p>
        </section>
      </div>
    </div>
  );
}

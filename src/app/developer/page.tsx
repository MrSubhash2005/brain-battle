import { Code2, ExternalLink, Github, Globe, Linkedin, Mail, Phone } from "lucide-react";

export default function DeveloperPage() {
  const devName = process.env.NEXT_PUBLIC_DEV_NAME?.trim() || "Subhash Mourya";
  const devRole =
    process.env.NEXT_PUBLIC_DEV_ROLE?.trim() || "Full-Stack Educational Game Developer";
  const devBio =
    process.env.NEXT_PUBLIC_DEV_BIO?.trim() ||
    "Passionate about turning everyday school concepts into exciting, stress-free games that help students think fast and learn smart.";
  const githubUrl = process.env.NEXT_PUBLIC_DEV_GITHUB?.trim();
  const linkedinUrl =
    process.env.NEXT_PUBLIC_DEV_LINKEDIN?.trim() || "https://www.linkedin.com/in/subhashm2005/";
  const email = process.env.NEXT_PUBLIC_DEV_EMAIL?.trim() || "subhashmourya0973@gmail.com";
  const phone = process.env.NEXT_PUBLIC_DEV_PHONE?.trim() || "8869907837";
  const websiteUrl = process.env.NEXT_PUBLIC_DEV_WEBSITE?.trim();

  const stack = [
    "Next.js 16 (App Router)",
    "React 19 & TypeScript",
    "Tailwind CSS v4",
    "Framer Motion",
    "Supabase PostgreSQL & Auth (RLS)",
    "Anthropic Claude API (Optional)",
    "Vitest",
    "Web Audio API",
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <div className="bb-card-neon p-6 sm:p-10">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-[#8957FF] to-[#20D9E8] text-[#101326] shadow-[0_0_24px_rgba(137,87,255,0.45)]">
            <Code2 className="h-10 w-10" />
          </div>
          <div>
            <span className="rounded-full border border-[#20D9E8]/35 bg-[#20D9E8]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#20D9E8]">
              Meet the Developer
            </span>
            <h1 className="mt-2 text-3xl font-black text-[#F5F6FF]">{devName}</h1>
            <p className="text-sm font-bold text-[#8957FF]">{devRole}</p>
          </div>
        </div>

        <p className="mt-6 text-base leading-relaxed text-[#A9AEC5]">{devBio}</p>

        <div className="mt-8 border-t border-[#A9AEC5]/15 pt-6">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#F5F6FF]">
            Project Vision
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#A9AEC5]">
            Build an engaging, privacy-conscious educational gaming universe where students look
            forward to practising Maths, Science, General Knowledge, and Reasoning — powered by
            Supabase PostgreSQL with Row Level Security and a deterministic tug-of-war engine.
          </p>
        </div>

        <div className="mt-6 border-t border-[#A9AEC5]/15 pt-6">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#F5F6FF]">
            Technologies Used
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {stack.map((tech) => (
              <span
                key={tech}
                className="rounded-xl border border-[#8957FF]/30 bg-[#171B33] px-3 py-1.5 text-xs font-extrabold text-[#F5F6FF]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-[#A9AEC5]/15 pt-6">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#F5F6FF]">
            Contact & Social Links
          </h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#20D9E8]/35 bg-[#171B33] px-4 py-2.5 text-xs font-bold text-[#F5F6FF] hover:border-[#20D9E8]"
              >
                <Mail className="h-4 w-4 text-[#20D9E8]" />
                <span>{email}</span>
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#8957FF]/40 bg-[#171B33] px-4 py-2.5 text-xs font-bold text-[#F5F6FF] hover:border-[#8957FF]"
              >
                <Linkedin className="h-4 w-4 text-[#8957FF]" />
                <span>LinkedIn</span>
                <ExternalLink className="h-3 w-3 text-[#A9AEC5]" />
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#43D9A3]/35 bg-[#171B33] px-4 py-2.5 text-xs font-bold text-[#F5F6FF] hover:border-[#43D9A3]"
              >
                <Phone className="h-4 w-4 text-[#43D9A3]" />
                <span>{phone}</span>
              </a>
            )}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#A9AEC5]/25 bg-[#171B33] px-4 py-2.5 text-xs font-bold text-[#F5F6FF]"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {websiteUrl && (
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#A9AEC5]/25 bg-[#171B33] px-4 py-2.5 text-xs font-bold text-[#F5F6FF]"
              >
                <Globe className="h-4 w-4" />
                <span>Website</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

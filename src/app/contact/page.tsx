"use client";

import React, { useState } from "react";
import { CheckCircle2, MessageSquareHeart, Send, Star } from "lucide-react";
import { useSound } from "@/components/providers/SoundProvider";

export default function ContactPage() {
  const { playSound } = useSound();
  const [name, setName] = useState("");
  const [role, setRole] = useState<"student" | "parent" | "teacher" | "visitor">("student");
  const [category, setCategory] = useState<"feedback" | "bug" | "suggestion" | "question_report">(
    "feedback"
  );
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound("click");
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role, category, rating, message }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit feedback.");
        setSubmitting(false);
        return;
      }
      playSound("correct");
      setSent(true);
      setMessage("");
    } catch {
      setError("Network error submitting feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="bb-card-neon p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8957FF] text-white">
            <MessageSquareHeart className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#F5F6FF]">Contact & Feedback</h1>
            <p className="text-xs font-medium text-[#A9AEC5]">
              Share ideas, report a question issue, or tell us how we can improve Brain Battle!
            </p>
          </div>
        </div>

        {sent ? (
          <div className="mt-8 rounded-2xl border border-[#43D9A3]/35 bg-[#43D9A3]/10 p-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#43D9A3]" />
            <h2 className="mt-2 text-xl font-black text-[#F5F6FF]">Thank You!</h2>
            <p className="mt-1 text-sm text-[#A9AEC5]">
              Your feedback has been saved to Supabase safely.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-4 rounded-xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-5 py-2 text-xs font-black text-[#101326]"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={40}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Display name"
                  className="bb-input mt-1.5 min-h-[44px] w-full rounded-xl px-3.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                  I am a...
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as typeof role)}
                  className="bb-input mt-1.5 min-h-[44px] w-full rounded-xl px-3.5 text-sm font-bold"
                >
                  <option value="student">Student</option>
                  <option value="parent">Parent / Guardian</option>
                  <option value="teacher">Teacher</option>
                  <option value="visitor">Visitor</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                  Topic
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  className="bb-input mt-1.5 min-h-[44px] w-full rounded-xl px-3.5 text-sm font-bold"
                >
                  <option value="feedback">General Feedback</option>
                  <option value="suggestion">Feature Suggestion</option>
                  <option value="question_report">Report a Question</option>
                  <option value="bug">Report a Bug</option>
                </select>
              </div>

              <div>
                <span className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                  Experience Rating
                </span>
                <div className="mt-2 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= rating
                            ? "fill-[#FFD166] text-[#FFD166]"
                            : "text-[#A9AEC5]/30"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-[#A9AEC5]">
                Message
              </label>
              <textarea
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you liked or what could be better..."
                className="bb-input mt-1.5 w-full rounded-xl p-3.5 text-sm font-medium"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-[#FF9B42]/15 px-3.5 py-2 text-xs font-bold text-[#FF9B42]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8957FF] to-[#20D9E8] px-6 py-3 text-sm font-black text-[#101326] hover:brightness-110 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? "Sending..." : "Submit Feedback"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

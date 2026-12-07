import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { jsonDatabaseError, jsonError } from "@/lib/auth/session-user";
import { ensureUserProfile, findUserById, toSafeUser } from "@/lib/db/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { loginSchema, type ClassLevel } from "@/types";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 90, 60_000);
  if (!rl.allowed) {
    return jsonError(
      `Too many login attempts. Please wait ${rl.retryAfterSeconds}s.`,
      429
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid login input", 400);
  }

  if (!process.env.VITEST && !isSupabaseConfigured()) {
    return jsonError(
      "Supabase is not configured. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local.",
      503
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      const msg = error?.message || "Invalid email or password.";
      const lower = msg.toLowerCase();
      if (lower.includes("email not confirmed")) {
        return jsonError(
          "Your email is waiting for confirmation. Check your inbox, disable 'Confirm email' in Supabase Auth settings, or jump right in via Play as Guest!",
          401
        );
      }
      if (lower.includes("rate limit")) {
        return jsonError(
          "Login request rate limit reached. Wait a moment or play directly in Guest mode!",
          429
        );
      }
      return jsonError(msg, 401);
    }

    let profile = await findUserById(data.user.id, data.user.email ?? "");
    if (!profile) {
      const meta = (data.user.user_metadata ?? {}) as {
        display_name?: string;
        class_level?: number;
        age?: number;
      };
      const cls =
        typeof meta.class_level === "number" && meta.class_level >= 1 && meta.class_level <= 8
          ? (meta.class_level as ClassLevel)
          : 4;
      profile = await ensureUserProfile({
        id: data.user.id,
        email: data.user.email ?? parsed.data.email,
        displayName: meta.display_name || "Challenger",
        classLevel: cls,
        age: meta.age,
      });
    }

    return NextResponse.json({
      ok: true,
      user: profile ? toSafeUser(profile) : null,
    });
  } catch (err) {
    return jsonDatabaseError(err, "Unable to sign in right now. Please try again.");
  }
}

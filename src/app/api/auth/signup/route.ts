import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { jsonDatabaseError, jsonError } from "@/lib/auth/session-user";
import { ensureUserProfile, toSafeUser } from "@/lib/db/repository";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { signupSchema } from "@/types";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`signup:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return jsonError(
      `Too many signup attempts. Please try again in ${rl.retryAfterSeconds}s.`,
      429
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid registration details", 400);
  }

  if (!process.env.VITEST && !isSupabaseConfigured()) {
    return jsonError(
      "Supabase is not configured. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local.",
      503
    );
  }

  try {
    const supabase = await createClient();
    const userMetadata = {
      display_name: parsed.data.displayName,
      class_level: parsed.data.classLevel,
      age: parsed.data.age ?? null,
    };

    // Fast path when SUPABASE_SERVICE_ROLE_KEY is configured: auto-confirm without sending emails (zero email rate limit).
    if (!process.env.VITEST && isSupabaseAdminConfigured()) {
      const admin = createAdminClient();
      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email: parsed.data.email,
        password: parsed.data.password,
        email_confirm: true,
        user_metadata: userMetadata,
      });

      if (createErr) {
        const lower = createErr.message.toLowerCase();
        const status =
          lower.includes("already") || lower.includes("exists") ? 409 : 400;
        return jsonError(createErr.message, status);
      }

      if (!created.user) {
        return jsonError("Could not create student account.", 500);
      }

      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (signInErr) {
        return jsonError(signInErr.message, 400);
      }

      const profile = await ensureUserProfile({
        id: created.user.id,
        email: created.user.email ?? parsed.data.email,
        displayName: parsed.data.displayName,
        classLevel: parsed.data.classLevel,
        age: parsed.data.age,
      });

      return NextResponse.json(
        {
          ok: true,
          user: profile ? toSafeUser(profile) : null,
          needsEmailConfirmation: false,
        },
        { status: 201 }
      );
    }

    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: userMetadata,
      },
    });

    if (error) {
      const lower = error.message.toLowerCase();
      if (
        lower.includes("rate limit") ||
        lower.includes("over_email_send_rate_limit") ||
        lower.includes("email_send_rate_limit")
      ) {
        return jsonError(
          "Supabase email rate limit exceeded for confirmation emails this hour. You can Play as Guest immediately without an account, or turn off 'Confirm email' (or add SUPABASE_SERVICE_ROLE_KEY) in Supabase Auth settings.",
          429,
          { code: "email_rate_limit_exceeded" }
        );
      }
      const status = lower.includes("already") ? 409 : 400;
      return jsonError(error.message, status);
    }

    if (!data.user) {
      return jsonError("Could not create student account.", 500);
    }

    const profile = await ensureUserProfile({
      id: data.user.id,
      email: data.user.email ?? parsed.data.email,
      displayName: parsed.data.displayName,
      classLevel: parsed.data.classLevel,
      age: parsed.data.age,
    });

    return NextResponse.json(
      {
        ok: true,
        user: profile ? toSafeUser(profile) : null,
        needsEmailConfirmation: !data.session,
      },
      { status: 201 }
    );
  } catch (err) {
    return jsonDatabaseError(err, "Could not complete registration. Please try again.");
  }
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  ensureUserProfile,
  findUserById,
  isMissingDatabaseSchemaError,
} from "@/lib/db/repository";
import type { ClassLevel, UserProfile } from "@/types";

export async function getAuthenticatedUser(): Promise<UserProfile | null> {
  if (process.env.VITEST) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    return await findUserById(data.user.id, data.user.email ?? "");
  }

  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const existing = await findUserById(user.id, user.email ?? "");
    if (existing) return existing;

    const meta = (user.user_metadata ?? {}) as {
      display_name?: string;
      class_level?: number;
      age?: number;
    };
    const cls =
      typeof meta.class_level === "number" && meta.class_level >= 1 && meta.class_level <= 8
        ? (meta.class_level as ClassLevel)
        : 4;

    return await ensureUserProfile({
      id: user.id,
      email: user.email ?? "",
      displayName: meta.display_name || "Challenger",
      classLevel: cls,
      age: meta.age,
    });
  } catch {
    return null;
  }
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { ok: false, error: message, ...(details ? { details } : {}) },
    { status }
  );
}

export function jsonDatabaseError(err: unknown, fallbackMessage: string) {
  const rawMessage = err instanceof Error ? err.message : fallbackMessage;
  if (isMissingDatabaseSchemaError(rawMessage)) {
    return jsonError(
      "Database tables are not initialized in Supabase yet. Run supabase/migrations/001_initial_schema.sql and 002_seed_data.sql in the Supabase SQL Editor, then refresh.",
      503,
      { cause: rawMessage }
    );
  }
  return jsonError(rawMessage || fallbackMessage, 500);
}

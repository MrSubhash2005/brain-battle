import { NextResponse } from "next/server";
import { isClaudeConfigured } from "@/lib/ai/claude";
import { CURATED_QUESTIONS } from "@/lib/data/questions";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  let dbReachable = false;
  let schemaReady = false;
  let dbQuestionCount: number | null = null;
  let dbError: string | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { count, error } = await supabase
        .from("public_questions")
        .select("id", { count: "exact" })
        .limit(1);

      if (error) {
        dbError = error.message;
      } else {
        dbQuestionCount = count ?? 0;
        const { error: rpcError } = await supabase.rpc("bb_get_game_session", {
          p_session_id: "00000000-0000-0000-0000-000000000000",
        });

        if (rpcError) {
          dbError = rpcError.message;
        } else {
          dbReachable = true;
          schemaReady = true;
        }
      }
    } catch (err) {
      dbError = err instanceof Error ? err.message : "Unknown connection error";
    }
  }

  return NextResponse.json({
    ok: true,
    app: "Brain Battle",
    storageMode: "supabase_postgresql",
    supabaseConfigured: isSupabaseConfigured(),
    supabaseAdminConfigured: isSupabaseAdminConfigured(),
    dbReachable,
    schemaReady,
    dbQuestionCount,
    dbError,
    aiEnabled: isClaudeConfigured(),
    curatedQuestionCount: CURATED_QUESTIONS.length,
    timestamp: new Date().toISOString(),
  });
}

import { NextResponse } from "next/server";
import { getAuthenticatedUser, jsonError } from "@/lib/auth/session-user";
import { getUserGameHistory } from "@/lib/db/repository";

export async function GET(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return jsonError("Authentication required.", 401);
  }

  const { searchParams } = new URL(request.url);
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? "20") || 20));
  const offset = Math.max(0, Number(searchParams.get("offset") ?? "0") || 0);

  const history = await getUserGameHistory(user.id, limit, offset);
  return NextResponse.json({
    ok: true,
    ...history,
  });
}

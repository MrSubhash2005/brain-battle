import { NextResponse } from "next/server";
import { ACHIEVEMENTS } from "@/lib/data/constants";

export async function GET() {
  return NextResponse.json({
    ok: true,
    achievements: ACHIEVEMENTS,
  });
}

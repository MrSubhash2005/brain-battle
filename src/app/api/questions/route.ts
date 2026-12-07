import { NextResponse } from "next/server";
import { selectQuestionsForMatch, toPublicQuestion } from "@/lib/data/questions";
import { listStoredQuestions } from "@/lib/db/repository";
import { DIFFICULTIES, SUBJECTS, type ClassLevel, type Difficulty, type SubjectId } from "@/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawClass = Number(searchParams.get("classLevel") ?? "4");
  const classLevel = (
    rawClass >= 1 && rawClass <= 8 ? Math.floor(rawClass) : 4
  ) as ClassLevel;

  const rawSubject = searchParams.get("subject") ?? "mixed";
  const subject: SubjectId | "mixed" = SUBJECTS.includes(rawSubject as SubjectId)
    ? (rawSubject as SubjectId)
    : "mixed";

  const rawDiff = searchParams.get("difficulty") ?? "mixed";
  const difficulty: Difficulty | "mixed" = DIFFICULTIES.includes(rawDiff as Difficulty)
    ? (rawDiff as Difficulty)
    : "mixed";

  const rawCount = Number(searchParams.get("count") ?? "10");
  const count = Math.min(20, Math.max(1, Number.isFinite(rawCount) ? rawCount : 10));

  const extraVerified = await listStoredQuestions(true);
  const selected = selectQuestionsForMatch({
    classLevel,
    subject,
    difficulty,
    count,
    extraVerifiedQuestions: extraVerified,
  });

  return NextResponse.json({
    ok: true,
    questions: selected.map((q) => toPublicQuestion(q)),
  });
}

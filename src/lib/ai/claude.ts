import crypto from "crypto";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { CURATED_QUESTIONS } from "@/lib/data/questions";
import { SUBJECT_META } from "@/lib/data/constants";
import { saveAiGenerationLog, saveGeneratedQuestions } from "@/lib/db/repository";
import type { ClassLevel, Difficulty, Question, SubjectId } from "@/types";
import { DIFFICULTIES, SUBJECTS } from "@/types";

const generatedQuestionSchema = z.object({
  topic: z.string().min(2).max(80),
  type: z.enum(["mcq", "true_false", "fill_blank", "reasoning"]),
  prompt: z.string().min(10).max(300),
  options: z.array(z.string().min(1).max(120)).min(2).max(4).optional(),
  correctAnswer: z.string().min(1).max(120),
  explanation: z.string().min(10).max(400),
});

const generatedBatchSchema = z.object({
  questions: z.array(generatedQuestionSchema).min(1).max(5),
});

export function isClaudeConfigured(): boolean {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  return Boolean(key && key.startsWith("sk-ant"));
}

function getAnthropicClient(): Anthropic | null {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

function checkDuplicatePrompt(prompt: string): boolean {
  const norm = prompt.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  return CURATED_QUESTIONS.some(
    (q) => q.prompt.trim().toLowerCase().replace(/[^a-z0-9]/g, "") === norm
  );
}

export async function generateQuestionsWithAi(params: {
  userId?: string;
  classLevel: ClassLevel;
  subject: SubjectId;
  difficulty: Difficulty;
  count?: number;
}): Promise<{
  questions: Question[];
  usedFallback: boolean;
  note: string;
}> {
  const count = Math.min(5, Math.max(1, params.count ?? 3));
  const client = getAnthropicClient();

  if (!client) {
    // Working fallback when ANTHROPIC_API_KEY is not configured
    const fallbackPool = CURATED_QUESTIONS.filter(
      (q) =>
        q.classLevel === params.classLevel &&
        q.subject === params.subject &&
        (q.difficulty === params.difficulty || params.difficulty === "medium")
    ).slice(0, count);

    await saveAiGenerationLog({
      id: crypto.randomUUID(),
      userId: params.userId,
      action: "generate_questions",
      classLevel: params.classLevel,
      subject: params.subject,
      usedFallback: true,
      status: "success",
      createdAt: new Date().toISOString(),
    });

    return {
      questions: fallbackPool,
      usedFallback: true,
      note: "ANTHROPIC_API_KEY is not configured; returned verified curated questions from the local bank.",
    };
  }

  try {
    const model = process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-latest";
    const subjectName = SUBJECT_META[params.subject].name;

    const response = await client.messages.create({
      model,
      max_tokens: 1200,
      messages: [
        {
          role: "user",
          content: `Create ${count} school quiz questions for Class ${params.classLevel} (ages ${params.classLevel + 5}-${params.classLevel + 6}), Subject: ${subjectName}, Difficulty: ${params.difficulty}.
Return ONLY strict JSON matching:
{
  "questions": [
    {
      "topic": "string",
      "type": "mcq" | "true_false",
      "prompt": "clear child-friendly question",
      "options": ["option1", "option2", "option3", "option4"],
      "correctAnswer": "must exactly match one option",
      "explanation": "simple 1-sentence explanation for a student"
    }
  ]
}
Ensure factual accuracy and no ambiguous answers.`,
        },
      ],
    });

    const textBlock = response.content.find((c) => c.type === "text");
    const rawText = textBlock && "text" in textBlock ? textBlock.text : "";
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Claude response did not contain valid JSON");
    }

    const parsed = generatedBatchSchema.parse(JSON.parse(jsonMatch[0]));
    const validatedQuestions: Question[] = [];

    for (const item of parsed.questions) {
      // Consistency & duplicate validation
      const hasValidOption =
        !item.options || item.options.includes(item.correctAnswer);
      if (!hasValidOption || checkDuplicatePrompt(item.prompt)) {
        continue;
      }
      validatedQuestions.push({
        id: `ai-${crypto.randomUUID().slice(0, 8)}`,
        classLevel: params.classLevel,
        subject: params.subject,
        topic: item.topic,
        difficulty: params.difficulty,
        type: item.type,
        prompt: item.prompt,
        options: item.options,
        correctAnswer: item.correctAnswer,
        explanation: item.explanation,
        timeLimitSeconds: 5,
        source: "ai_generated",
        // Never blindly trust AI-generated questions in live matches until reviewed
        verificationStatus: "pending_review",
        createdAt: new Date().toISOString(),
      });
    }

    await saveGeneratedQuestions(validatedQuestions);
    await saveAiGenerationLog({
      id: crypto.randomUUID(),
      userId: params.userId,
      action: "generate_questions",
      classLevel: params.classLevel,
      subject: params.subject,
      usedFallback: false,
      status: "success",
      createdAt: new Date().toISOString(),
    });

    return {
      questions: validatedQuestions,
      usedFallback: false,
      note: "Generated via Claude AI, validated with Zod, and saved with 'pending_review' status.",
    };
  } catch {
    await saveAiGenerationLog({
      id: crypto.randomUUID(),
      userId: params.userId,
      action: "generate_questions",
      classLevel: params.classLevel,
      subject: params.subject,
      usedFallback: true,
      status: "error",
      createdAt: new Date().toISOString(),
    });

    const fallbackPool = CURATED_QUESTIONS.filter(
      (q) => q.classLevel === params.classLevel && q.subject === params.subject
    ).slice(0, count);

    return {
      questions: fallbackPool,
      usedFallback: true,
      note: "AI service unavailable; safely fell back to verified curated questions.",
    };
  }
}

export async function getLearningAssistantHelp(params: {
  userId?: string;
  classLevel: ClassLevel;
  questionPrompt: string;
  studentAnswer?: string | null;
  correctAnswer: string;
  baseExplanation: string;
  mode: "hint" | "explain";
}): Promise<{ reply: string; usedFallback: boolean }> {
  const client = getAnthropicClient();

  if (!client) {
    const reply =
      params.mode === "hint"
        ? `Think carefully about the key clue in the question! Break it down step by step for Class ${params.classLevel}.`
        : `${params.baseExplanation}${
            params.studentAnswer
              ? ` You chose "${params.studentAnswer}", while the right answer is "${params.correctAnswer}".`
              : ""
          }`;

    await saveAiGenerationLog({
      id: crypto.randomUUID(),
      userId: params.userId,
      action: "learning_assistant",
      classLevel: params.classLevel,
      usedFallback: true,
      status: "success",
      createdAt: new Date().toISOString(),
    });

    return { reply, usedFallback: true };
  }

  try {
    const model = process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-latest";
    const prompt =
      params.mode === "hint"
        ? `You are a friendly tutor for a Class ${params.classLevel} school student. Give a short, encouraging 1-sentence hint WITHOUT revealing the final answer "${params.correctAnswer}". Question: "${params.questionPrompt}"`
        : `You are a friendly tutor for a Class ${params.classLevel} school student. Explain in 2 simple, encouraging sentences why "${params.correctAnswer}" is the right answer to "${params.questionPrompt}". Student answered: "${params.studentAnswer ?? "no answer"}". Reference fact: ${params.baseExplanation}`;

    const response = await client.messages.create({
      model,
      max_tokens: 220,
      messages: [{ role: "user", content: prompt }],
    });

    const textBlock = response.content.find((c) => c.type === "text");
    const reply =
      textBlock && "text" in textBlock ? textBlock.text.trim() : params.baseExplanation;

    await saveAiGenerationLog({
      id: crypto.randomUUID(),
      userId: params.userId,
      action: "learning_assistant",
      classLevel: params.classLevel,
      usedFallback: false,
      status: "success",
      createdAt: new Date().toISOString(),
    });

    return { reply, usedFallback: false };
  } catch {
    return { reply: params.baseExplanation, usedFallback: true };
  }
}

export const generateQuestionsRequestSchema = z.object({
  classLevel: z.coerce.number().int().min(1).max(8) as z.ZodType<ClassLevel>,
  subject: z.enum(SUBJECTS),
  difficulty: z.enum(DIFFICULTIES).default("medium"),
  count: z.coerce.number().int().min(1).max(5).default(3),
});

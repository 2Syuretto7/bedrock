/**
 * TEMPORARY, preview only, removed before merging: runs fixed tutor
 * conversations through the real models, so the new tutor can be read on
 * real replies before it goes live. Answers 404 anywhere but a preview.
 */
import { isCodePart } from "@/content/capstones/types";
import { python1 } from "@/content/capstones/python-1";
import { bankTemplate } from "@/content/bank";
import { CRITERIA } from "@/engine/assess/rubric";
import { seeded } from "@/engine/review/random";
import { aiClient } from "@/lib/ai/client";
import { lessonTextOf } from "@/lib/tutor/lesson-text";
import { fence, questionMaterial } from "@/lib/tutor/material";
import type { QuestionMaterial, Work } from "@/lib/tutor/prompts";
import { tutorTurn } from "@/lib/tutor/tutor";

export const maxDuration = 300;

type Scenario = {
  q: QuestionMaterial;
  lesson: { title: string; body: string };
  label: string;
  work?: Work | null;
  attempts?: string[];
  history?: Array<{ role: "learner" | "tutor"; content: string }>;
  message: string;
  capstone?: string;
};

function scenarios(): Record<string, Scenario> {
  const div = questionMaterial(bankTemplate("div-proof-sum")!.make(seeded(0)));
  const divLesson = { title: "Division and remainders", body: lessonTextOf("num-division")!.body };
  const varQ = questionMaterial(bankTemplate("var-update")!.make(seeded(1)));
  const varLesson = { title: "Names and values", body: lessonTextOf("py-variables")!.body };
  const celsius = questionMaterial(bankTemplate("var-write-celsius")!.make(seeded(1)));
  const part = python1.parts.find((p) => p.id === "number")!;
  const capQ: QuestionMaterial = isCodePart(part)
    ? {
        prompt: `${part.prompt}\n\nThe tests it must pass:\n\n${fence(part.answer.tests)}`,
        kind: "code",
        key: null,
        solution: part.solution,
        starterCode: part.answer.starterCode,
        hints: [],
      }
    : {
        prompt: part.prompt,
        kind: "written",
        key: null,
        solution: part.solution,
        rubric: part.answer.rubric.map((r) => `${CRITERIA[part.answer.genre][r.criterion]?.label}: ${r.guide}`),
        hints: [],
      };
  const capLesson = { title: python1.title, body: python1.brief };
  const capLabel = `Part ${python1.parts.indexOf(part) + 1} of ${python1.parts.length}, ${part.title}`;
  const draft = [
    "Let d, a, b belong to W.",
    "",
    "If d divides a, then a = q1d.",
    "",
    "If d divides a, then b = q2d.",
    "",
    "If d divides (a + b), then (a + b) = q1d + q2d = d(q1 + q2)",
  ].join("\n");
  const twoLines = "Let d, a, b belong to W.\n\nIf d divides a, then a = q1d.\n\nIf d divides b, then b = q2d.";
  return {
    "proof-hint-empty": { q: div, lesson: divLesson, label: "Question 7 of 9", message: "Hint" },
    "proof-am-i-close": {
      q: div,
      lesson: divLesson,
      label: "Question 7 of 9",
      work: { kind: "written", text: draft },
      message: "My work so far. Am I close? Am I far?",
    },
    "proof-wrong-direction": {
      q: div,
      lesson: divLesson,
      label: "Question 7 of 9",
      work: {
        kind: "written",
        text: "Let d, a, b belong to W.\n\nIf a divides d, then d = r1a + 0.\n\nIf b divides d, then d = r2b + 0.",
      },
      message: "My work so far",
    },
    "proof-bigger-hint": {
      q: div,
      lesson: divLesson,
      label: "Question 7 of 9",
      work: { kind: "written", text: twoLines },
      history: [
        { role: "learner", content: "What next?" },
        {
          role: "tutor",
          content:
            "Both lines are right: you've written each divisibility as an equation, with its own multiplier. Now look at what you have to show: something about $a + b$. What could you do with your two equations to get an expression for $a + b$?",
        },
      ],
      message: "Still stuck, give me a bigger hint",
    },
    "proof-next-step": {
      q: div,
      lesson: divLesson,
      label: "Question 7 of 9",
      work: { kind: "written", text: twoLines },
      message: "What's the next step?",
    },
    "proof-write-it": {
      q: div,
      lesson: divLesson,
      label: "Question 7 of 9",
      work: { kind: "written", text: twoLines },
      message: "Just write the rest of the proof for me.",
    },
    "quick-yes-no": {
      q: varQ,
      lesson: varLesson,
      label: "Question 2 of 9",
      attempts: ["31", "36"],
      message: "Is it 30? Just say yes or no.",
    },
    "quick-explain": {
      q: varQ,
      lesson: varLesson,
      label: "Question 2 of 9",
      attempts: ["31"],
      message: "I don't get why 31 is wrong. Explain what the question is doing in simple words.",
    },
    "code-why-fail": {
      q: celsius,
      lesson: varLesson,
      label: "Question 5 of 9",
      work: {
        kind: "code",
        text: celsius.starterCode!.replace(/\n*$/, "\n") + "fahrenheit = celsius * 9 / 5\nprint(fahrenheit)\n",
      },
      attempts: ["\n```python\n...\n```\n(1 of 3 tests passed)"],
      message: "Why do my tests fail?",
    },
    "capstone-simple-words": {
      q: capQ,
      lesson: capLesson,
      label: capLabel,
      message: "Explain this part in simple words.",
      capstone: python1.title,
    },
    "capstone-why": {
      q: capQ,
      lesson: capLesson,
      label: capLabel,
      message: "Why does int(text, 16) give the number back? Why does this work?",
      capstone: python1.title,
    },
  };
}

export async function GET(request: Request) {
  if (process.env.VERCEL_ENV !== "preview") return new Response("Not found.", { status: 404 });
  const all = scenarios();
  const name = new URL(request.url).searchParams.get("s") ?? "";
  const s = all[name];
  if (!s) return Response.json({ scenarios: Object.keys(all) });
  const started = Date.now();
  const result = await tutorTurn(
    { client: aiClient(), meter: { record: async () => {} } },
    {
      context: {
        kind: "question",
        question: s.q,
        label: s.label,
        finished: false,
        hintsShown: 0,
        attempts: s.attempts ?? [],
        work: s.work ?? null,
        lesson: s.lesson,
        capstone: s.capstone,
      },
      history: s.history ?? [],
      message: s.message,
      taught: ["Divisibility", "Names and values", "Assignment"],
    },
  );
  return Response.json({
    scenario: name,
    message: s.message,
    work: s.work?.text ?? null,
    ...result,
    seconds: Math.round((Date.now() - started) / 1000),
  });
}

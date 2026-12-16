/**
 * One turn of the tutor, as in Axiom. The server decides everything that
 * matters for safety: whether the question is open for discussion, the
 * largest hint a reply may give, and whether a draft is shown. The model
 * only writes.
 *
 * The tutor chooses the size of each hint, as Arnav set, from where the
 * learner stands: it checks their working, says how close they are and gives
 * the next step when that is what they need, and only the final answer and
 * the full solution are held back
 * until the question is solved (a strategy at most, on a capstone). Every
 * draft before then passes the leak guard: a code check for the answer and
 * the worked solution, then Claude Sonnet 5.5's judgement. A draft that
 * fails is rewritten once; if that fails too, the learner gets the
 * question's own next hint, or a safe pointer, instead.
 *
 * Free of Next.js and the database: the client and the meter are passed in.
 */
import type { BetaMessageParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { z } from "zod";
import { AiRefusal, AiTruncated, AiUnavailable, callClaude, type CallDeps } from "@/lib/ai/call";
import { codeLeak } from "./guard";
import { CAPSTONE_MAX_LEVEL, levelName, MAX_LEVEL, type HintLevel } from "./ladder";
import {
  describeKey,
  INTENT_INSTRUCTIONS,
  INTENTS,
  LEAK_INSTRUCTIONS,
  learnerAttempts,
  learnerMessage,
  learnerWork,
  lessonBlock,
  questionContext,
  TUTOR_INSTRUCTIONS,
  turnBlock,
  type Intent,
  type LessonMaterial,
  type QuestionMaterial,
  type TurnState,
  type Work,
} from "./prompts";

export type TutorContext =
  | {
      kind: "question";
      question: QuestionMaterial;
      /** "Question 3 of 9": how the page names it. */
      label: string;
      /** Solved: open for discussion. */
      finished: boolean;
      /** The question's own hints the Hint button has shown so far. */
      hintsShown: number;
      attempts: string[];
      /** The learner's code or proof as it stands now, not yet checked, if the page sent it. */
      work: Work | null;
      lesson: LessonMaterial | null;
      /** For a part of a capstone, as in Axiom: its title. Hints there stop short of the shape of a step. */
      capstone?: string;
    }
  | { kind: "lesson"; lesson: LessonMaterial };

export type TurnInput = {
  context: TutorContext;
  /** Earlier messages in this conversation, oldest first. */
  history: Array<{ role: "learner" | "tutor"; content: string }>;
  message: string;
  /** Ideas the learner has met, by title. */
  taught: string[];
};

export type TurnResult = {
  intent: Intent;
  reply: string;
  mode: "hint" | "open" | "redirect";
  /** In hint mode, the size of hint the shown reply gives, from 0 (none) to 3 (a step). */
  hintLevel: HintLevel | null;
  /** How the guard treated the hint; null when no draft was written, so there was nothing to check. */
  leakCheck: "passed" | "rewritten" | "blocked" | null;
};

export const REDIRECT_TO_QUESTION =
  "Ask me from the question itself, with the tutor link there. Then I can see your working and give you the right nudge.";

const intentFormat = z.object({ intent: z.enum(INTENTS), seeks_answer: z.boolean() });

export type Reading = {
  intent: Intent;
  /** The message asks to be handed the answer, or to have a guess confirmed or ruled out. */
  seeksAnswer: boolean;
};

const SAFE_READING: Reading = { intent: "current_question", seeksAnswer: false };

/**
 * What the learner's message is about, and whether it asks to be handed the
 * answer. Falls back to a question about the question in front of them,
 * which goes through the guard, if the check fails.
 */
export async function readMessage(
  deps: CallDeps,
  message: string,
  where: string,
  taught: string[] = [],
): Promise<Reading> {
  const met = taught.length ? `\nIdeas taught so far: ${taught.join(", ")}.` : "";
  try {
    const r = await callClaude(deps, {
      purpose: "intent",
      instructions: INTENT_INSTRUCTIONS,
      messages: [{ role: "user", content: `The learner is looking at ${where}.${met}\n\n${learnerMessage(message)}` }],
      format: intentFormat,
    });
    return r.parsed ? { intent: r.parsed.intent, seeksAnswer: r.parsed.seeks_answer } : SAFE_READING;
  } catch (e) {
    if (e instanceof AiRefusal || e instanceof AiUnavailable || e instanceof AiTruncated) return SAFE_READING;
    throw e;
  }
}

const judgeFormat = z.object({
  reason: z.string(),
  level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  gives_answer: z.boolean(),
});

export type Verdict = { ok: boolean; level: number; reason: string };

/** Everything the learner wrote, which the guard lets the tutor quote back to them. */
const theirWords = (turn: { message: string; attempts: string[]; work?: Work | null }) =>
  [turn.message, ...turn.attempts, turn.work?.text ?? ""].join("\n");

/** The leak guard: code first, then Claude Sonnet 5.5. Any failure to judge counts as a leak. */
export async function guardDraft(
  deps: CallDeps,
  question: QuestionMaterial,
  allowed: HintLevel,
  draft: string,
  turn: { message: string; attempts: string[]; work?: Work | null } = { message: "", attempts: [] },
): Promise<Verdict> {
  const leak = codeLeak(
    draft,
    {
      answer: question.key,
      options: question.options,
      typed: question.typedKey,
      solution: question.solution,
      starterCode: question.starterCode,
      proof: question.kind === "written",
    },
    question.prompt,
    theirWords(turn),
  );
  if (leak) return { ok: false, level: 4, reason: `The draft ${leak}.` };
  try {
    const r = await callClaude(deps, {
      purpose: "leak_check",
      instructions: LEAK_INSTRUCTIONS,
      messages: [
        {
          role: "user",
          content: [
            `<question>\n${question.prompt.trim()}\n</question>`,
            `<answer_key>\n${describeKey(question)}\n</answer_key>`,
            `<worked_solution>\n${question.solution.trim()}\n</worked_solution>`,
            `Largest hint allowed: level ${allowed} (${levelName(allowed)}).`,
            ...(turn.attempts.length ? [learnerAttempts(turn.attempts)] : []),
            ...(turn.work ? [learnerWork(turn.work)] : []),
            ...(turn.message ? [learnerMessage(turn.message)] : []),
            `<draft>\n${draft.trim()}\n</draft>`,
          ].join("\n\n"),
        },
      ],
      format: judgeFormat,
    });
    const v = r.parsed;
    if (!v) return { ok: false, level: 4, reason: "The check could not be read." };
    return { ok: !v.gives_answer && v.level <= allowed, level: v.level, reason: v.reason };
  } catch (e) {
    if (e instanceof AiRefusal || e instanceof AiUnavailable || e instanceof AiTruncated)
      return { ok: false, level: 4, reason: "The check could not be made." };
    throw e;
  }
}

function conversation(input: TurnInput, turn: string): BetaMessageParam[] {
  const out: BetaMessageParam[] = [];
  for (const m of input.history.slice(-12)) {
    const role = m.role === "learner" ? "user" : "assistant";
    const content = m.role === "learner" ? learnerMessage(m.content) : m.content;
    const last = out.at(-1);
    // The API needs turns to alternate; fold repeats together.
    if (last && last.role === role) last.content = `${String(last.content)}\n\n${content}`;
    else out.push({ role, content });
  }
  if (out[0]?.role === "assistant") out.shift();
  const last = out.at(-1);
  if (last?.role === "user") last.content = `${String(last.content)}\n\n${turn}`;
  else out.push({ role: "user", content: turn });
  return out;
}

/** A proof or a program, which the tutor works through at higher effort. */
const SLOW_KINDS = new Set<QuestionMaterial["kind"]>(["written", "fitch", "code"]);

async function draft(
  deps: CallDeps,
  input: TurnInput,
  context: string,
  state: TurnState,
  opts: { onText?: (t: string) => void; redo?: { draft: string; reason: string } } = {},
): Promise<string> {
  const q = input.context.kind === "question" ? input.context : null;
  let turn = `${turnBlock(state, { attempts: q?.attempts ?? [], taught: input.taught, work: q?.work })}\n\n${learnerMessage(input.message)}`;
  if (opts.redo) {
    turn +=
      `\n\nYour previous draft for this turn was held back: ${opts.redo.reason}` +
      ` Write a new reply that still helps the learner as much as it can, without that.` +
      `\n<held_back_draft>\n${opts.redo.draft}\n</held_back_draft>`;
  }
  const r = await callClaude(deps, {
    purpose: "tutor",
    instructions: TUTOR_INSTRUCTIONS,
    context,
    messages: conversation(input, turn),
    // A proof or a program takes real working out before a step can be checked.
    effort: q && SLOW_KINDS.has(q.question.kind) ? "high" : undefined,
    onText: opts.onText,
  });
  return r.text.trim();
}

/**
 * A reply that cannot leak, for when two drafts were held back and the
 * question has no hint of its own left to give: a pointer back to the lesson.
 */
export const SAFE_HINT =
  "That one is yours to find, and you can. Look back at the part of the lesson just before this question, and at exactly what the question asks for.";

/** The same, on a part of a capstone, which no one part of a lesson sits before. */
export const SAFE_CAPSTONE_HINT =
  "That one is yours to find, and you can. Look back at the lessons this capstone draws on, and at exactly what this part asks for.";

/**
 * The reply to a request for the answer when no hint for it could be passed.
 * Fixed words, so it cannot carry any of the answer, and it says how to get
 * help that keeps the learner doing the work.
 */
export const DECLINE_ANSWER =
  "The answer stays yours to find. Tell me where you are, or paste your working, and I'll check it and give you the next step.";

/** The same, on a part of a capstone. */
export const DECLINE_CAPSTONE_ANSWER =
  "The answer stays yours to find, since this is the module's test. Ask me how to approach it and I'll give you a strategy, or look back at the lessons this capstone draws on.";

/** The question's own next hint, given when the tutor's drafts were held back. */
export const authoredHint = (hint: string) => `Here is a hint written for this question: ${hint}`;

export type TurnHooks = {
  /** The reply's text as it may be shown: streamed in open mode, whole once a hint has passed. */
  onText?: (t: string) => void;
  /** Called once the mode is known, before any text, so the page can say what is happening. */
  onMode?: (mode: TurnResult["mode"]) => void;
};

/**
 * Runs one turn. Open discussion streams through onText as it is written; a
 * hint is sent through onText only once it has passed the guard.
 */
export async function tutorTurn(deps: CallDeps, input: TurnInput, hooks: TurnHooks = {}): Promise<TurnResult> {
  const { onText, onMode } = hooks;
  const ctx = input.context;
  const where =
    ctx.kind === "question"
      ? ctx.capstone
        ? `a part of the capstone "${ctx.capstone}": ${ctx.question.prompt.slice(0, 400)}`
        : `a question in the lesson "${ctx.lesson?.title ?? ""}": ${ctx.question.prompt.slice(0, 400)}`
      : `the lesson "${ctx.lesson.title}"`;
  const { intent, seeksAnswer } = await readMessage(deps, input.message, where, input.taught);

  if (ctx.kind === "lesson") {
    if (intent === "current_question") {
      onMode?.("redirect");
      onText?.(REDIRECT_TO_QUESTION);
      return { intent, reply: REDIRECT_TO_QUESTION, mode: "redirect", hintLevel: null, leakCheck: null };
    }
    onMode?.("open");
    const reply = await draft(
      deps,
      input,
      lessonBlock(ctx.lesson),
      { mode: "open", intent, solved: false },
      { onText },
    );
    return { intent, reply, mode: "open", hintLevel: null, leakCheck: null };
  }

  const context = questionContext(ctx.question, ctx.lesson, ctx.label);
  if (ctx.finished) {
    onMode?.("open");
    const reply = await draft(deps, input, context, { mode: "open", intent, solved: true }, { onText });
    return { intent, reply, mode: "open", hintLevel: null, leakCheck: null };
  }

  // Before the question is solved, the tutor chooses the size of the hint
  // from where the learner stands, up to the next step (a strategy, on a
  // capstone). Even a request for the answer gets a real hint, through the
  // same guard.
  const allowed: HintLevel = ctx.capstone ? CAPSTONE_MAX_LEVEL : MAX_LEVEL;
  const state: TurnState = { mode: "hint", most: allowed, intent, seeksAnswer };
  onMode?.("hint");

  const said = { message: input.message, attempts: ctx.attempts, work: ctx.work };
  const first = await draft(deps, input, context, state);
  const v1 = await guardDraft(deps, ctx.question, allowed, first, said);
  if (v1.ok) {
    onText?.(first);
    return { intent, reply: first, mode: "hint", hintLevel: v1.level as HintLevel, leakCheck: "passed" };
  }

  const second = await draft(deps, input, context, state, { redo: { draft: first, reason: v1.reason } });
  const v2 = await guardDraft(deps, ctx.question, allowed, second, said);
  if (v2.ok) {
    onText?.(second);
    return { intent, reply: second, mode: "hint", hintLevel: v2.level as HintLevel, leakCheck: "rewritten" };
  }

  // Both held back: the question's own next hint, which cannot leak, or fixed words.
  const next = ctx.capstone ? undefined : ctx.question.hints[ctx.hintsShown];
  if (next && !seeksAnswer) {
    const reply = authoredHint(next);
    onText?.(reply);
    return { intent, reply, mode: "hint", hintLevel: 1, leakCheck: "blocked" };
  }
  if (seeksAnswer) {
    const reply = ctx.capstone ? DECLINE_CAPSTONE_ANSWER : DECLINE_ANSWER;
    onText?.(reply);
    return { intent, reply, mode: "hint", hintLevel: 0, leakCheck: "blocked" };
  }
  const safe = ctx.capstone ? SAFE_CAPSTONE_HINT : SAFE_HINT;
  onText?.(safe);
  return { intent, reply: safe, mode: "hint", hintLevel: 0, leakCheck: "blocked" };
}

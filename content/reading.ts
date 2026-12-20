import "server-only";
/**
 * Reading questions, derived from the bank's own "what does this print"
 * programs, as Arnav asked: a question that running the code answers is no
 * question, since the code can be pasted into the editor and run. Each idea
 * with such programs gets four more templates, each made from a program of
 * its own lesson and a recipe worked out in real Python by
 * `npm run derive:reading` (scripts/derive-reading.py):
 *
 * - a bug to find (System 1, a choice): the program with one token changed,
 *   what it should print and what it prints instead, and four of its lines,
 *   of which only the changed one can be put right by one change;
 * - a gap to fill (System 1, a choice): the program with one token taken
 *   out, what it prints, and four tokens of that kind for the gap;
 * - a number to find (System 1, typed): the program with a whole number
 *   taken out, which no other whole number from -10 to 60 can replace;
 * - a program to fix (System 2): the program with its bug, to put right in
 *   the editor until it prints what it should, from a bug whose right line
 *   the lesson's text does not already show. A program that sets inputs is
 *   also run on others, and must leave its own as they are.
 *
 * Programs are made again from their template and seed, so a recipe is a
 * few numbers and words. A recipe whose template has changed since it was
 * derived is left out, and tests/unit/reading.test.ts fails until the
 * recipes are derived again.
 */
import { bug, fixProgram, gap, gapNumber, GAP } from "@/content/make";
import { isQuick, type BankItem, type BankTemplate, type QuickItem } from "@/engine/learn/items";
import { seeded, type Rng } from "@/engine/review/random";
import recipes from "./reading/recipes.json";

/** How a question is made from one of its idea's programs: which, where, and what changes. */
export type Recipe = {
  /** The template the program comes from, its version, and the seed that makes it (null for a written one). */
  t: string;
  v: string;
  s: number | null;
  /** The token: its line, counted from 1, and where it starts and ends on that line. */
  line: number;
  at: [number, number];
  /** The token as the program has it. */
  from: string;
  /** A bug: what the token is changed to, what the program prints then, and three other lines to offer. */
  to?: string;
  does?: string;
  others?: number[];
  /** A gap: three other tokens for it, none of which makes the program print what it should. */
  wrong?: string[];
  /**
   * A bug whose put-right line the lesson's own text shows: found as any
   * other, but never set as a program to fix, since the tutor reads the
   * lesson and must never carry a fix's model program.
   */
  shown?: 1;
  /**
   * A bug's program, tried on other inputs, as Arnav set, so that a fix
   * that only fits the one input it sets fails: its inputs and their values
   * written out (`keep`), each try's inputs and what the right program then
   * prints (`tries`), chosen to catch the wrong one-token fixes; or
   * `untried` when it has inputs but runs on no others, and so is never set
   * as a program to fix (scripts/derive-reading.py, tries_for).
   */
  keep?: Record<string, string>;
  tries?: { set: Record<string, string>; prints: string }[];
  untried?: 1;
};

export type IdeaRecipes = { slot: string; bug: Recipe[]; gap: Recipe[]; number: Recipe[] };
export type Recipes = Record<string, Record<string, IdeaRecipes>>;

const RECIPES = recipes as unknown as Recipes;

/** A program a reading question can be made from: its code and what it prints, or null for any other question. */
export function readingBase(item: BankItem): { code: string; expected: string } | null {
  if (!isQuick(item)) return null;
  const q = item.question;
  if (q.kind !== "output" || item.key.kind !== "output") return null;
  if (q.lang || q.command) return null;
  return { code: q.code, expected: item.key.expected };
}

type Made = { code: string; expected: string; explanation: string };

/** The program a recipe starts from, made again, or null when it no longer matches the recipe. */
function madeFor(recipe: Recipe, templates: Map<string, BankTemplate>): Made | null {
  const template = templates.get(recipe.t);
  if (!template || template.version !== recipe.v) return null;
  const item = template.make(seeded(recipe.s ?? 0));
  const base = readingBase(item);
  if (!base) return null;
  const line = base.code.split("\n")[recipe.line - 1];
  if (line?.slice(recipe.at[0], recipe.at[1]) !== recipe.from) return null;
  return { ...base, explanation: (item as QuickItem).explanation };
}

/** The program with the recipe's token made `to`. */
function changed(code: string, recipe: Recipe, to: string): string {
  const lines = code.split("\n");
  const line = lines[recipe.line - 1];
  lines[recipe.line - 1] = line.slice(0, recipe.at[0]) + to + line.slice(recipe.at[1]);
  return lines.join("\n");
}

/** A short, stable mark of what a template's recipes are, for its version. */
function versionOf(list: Recipe[]): string {
  let h = 2166136261;
  for (const ch of JSON.stringify(list)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h.toString(36);
}

const GAP_HINTS = [
  "Put each option in the gap in your head, and trace the program with it.",
  "Which option gives the first line of the output? Check the rest of the output with it.",
];
const BUG_HINTS = [
  "Trace the program by hand, and stop where it first does something it should not.",
  "Ask of each option's line: what should it do here, and what does it do?",
];
const NUMBER_HINTS = [
  "Trace the program with a small number in the gap, and see how what it prints depends on it.",
  "Then work back from the output to the number.",
];
const FIX_HINTS = [
  "Run it, and compare what it prints with what it should print.",
  "The bug is one small change on one line: an operator, a comparison, a number or a name.",
];

const fenced = (text: string) => "```\n" + text + "\n```";

type Ready = { recipe: Recipe; made: Made };

/**
 * The recipes of an idea that still match their programs, with each
 * program made again, and only those whose question can be made: a recipe
 * that cannot is left out rather than ever stopping a set from being served.
 */
function fresh(list: Recipe[], templates: Map<string, BankTemplate>, build: (r: Ready) => unknown): Ready[] {
  return list.flatMap((recipe) => {
    const made = madeFor(recipe, templates);
    if (!made) return [];
    try {
      build({ recipe, made });
      return [{ recipe, made }];
    } catch {
      return [];
    }
  });
}

const asGap = ({ recipe, made }: Ready, rng: Rng) =>
  gap(rng, changed(made.code, recipe, GAP), recipe.from, recipe.wrong ?? [], made.expected, {
    explanation: `The gap holds \`${recipe.from}\`. ${made.explanation}`,
    hints: GAP_HINTS,
  });

function asBug({ recipe, made }: Ready, rng: Rng) {
  const right = made.code.split("\n")[recipe.line - 1];
  return bug(
    rng,
    changed(made.code, recipe, recipe.to!),
    { line: recipe.line, to: right, others: recipe.others! },
    made.expected,
    recipe.does!,
    {
      explanation: `Line ${recipe.line} should read \`${right.trim()}\`, with \`${recipe.from}\` where it has \`${recipe.to}\`. Put right, the program does what it should. ${made.explanation}`,
      hints: BUG_HINTS,
    },
  );
}

const asNumber = ({ recipe, made }: Ready) =>
  gapNumber(
    "This program prints what is shown below. What whole number goes in the gap?",
    changed(made.code, recipe, GAP),
    Number(recipe.from),
    made.expected,
    {
      explanation: `The gap holds ${recipe.from}, and no other whole number gives this output. ${made.explanation}`,
      hints: NUMBER_HINTS,
    },
  );

const asFix = ({ recipe, made }: Ready) =>
  fixProgram(
    `This program should print what is shown below, but one line is wrong, so it prints something else. Put it right, changing as little as you can.\n\n${fenced(made.expected)}`,
    {
      fileName: "fix_me.py",
      buggy: changed(made.code, recipe, recipe.to!),
      fixed: made.code,
      prints: made.expected,
      keep: recipe.keep,
      tries: recipe.tries,
    },
    FIX_HINTS,
  );

/** Recipes a template needs, so that it does not keep asking the same few questions. */
export const LEAST = 4;

/** How many questions a reading template can make: one for each of its recipes. */
const COUNTS = new WeakMap<BankTemplate, number>();
export const recipesOf = (template: BankTemplate): number | undefined => COUNTS.get(template);

/** The reading templates of a lesson, made from its own bank. */
export function readingTemplates(lesson: string, bank: BankTemplate[], from: Recipes = RECIPES): BankTemplate[] {
  const ideas = from[lesson];
  if (!ideas) return [];
  const templates = new Map(bank.map((t) => [t.id, t]));
  const out: BankTemplate[] = [];
  for (const [concept, idea] of Object.entries(ideas)) {
    const gaps = fresh(idea.gap, templates, (r) => asGap(r, seeded(1)));
    const bugs = fresh(idea.bug, templates, (r) => (asBug(r, seeded(1)), asFix(r)));
    const numbers = fresh(idea.number, templates, asNumber);
    const common = { concept, slot: idea.slot, fixed: false };
    const pick = <T>(rng: Rng, list: T[]) => list[rng.int(0, list.length - 1)];
    if (gaps.length >= LEAST)
      out.push(
        counted(
          {
            ...common,
            id: `${concept}.read-gap`,
            mode: "fluency",
            difficulty: 0.3,
            seconds: 60,
            version: versionOf(idea.gap),
            make: (rng) => asGap(pick(rng, gaps), rng),
          },
          gaps.length,
        ),
      );
    const fixes = bugs.filter((r) => !r.recipe.shown && !r.recipe.untried);
    if (bugs.length >= LEAST)
      out.push(
        counted(
          {
            ...common,
            id: `${concept}.read-bug`,
            mode: "fluency",
            difficulty: 0.5,
            seconds: 90,
            version: versionOf(idea.bug),
            make: (rng) => asBug(pick(rng, bugs), rng),
          },
          bugs.length,
        ),
      );
    if (fixes.length >= LEAST)
      out.push(
        counted(
          {
            ...common,
            id: `${concept}.read-fix`,
            mode: "reasoning",
            difficulty: 0.8,
            version: versionOf(idea.bug),
            make: (rng) => asFix(pick(rng, fixes)),
          },
          fixes.length,
        ),
      );
    if (numbers.length >= LEAST)
      out.push(
        counted(
          {
            ...common,
            id: `${concept}.read-number`,
            mode: "reasoning",
            difficulty: 0.6,
            seconds: 120,
            version: versionOf(idea.number),
            make: (rng) => asNumber(pick(rng, numbers)),
          },
          numbers.length,
        ),
      );
  }
  return out;
}

/** The program to fix that a bug's recipe makes, or null when the recipe no longer matches its program. */
export function fixFor(recipe: Recipe, bank: BankTemplate[]) {
  const made = madeFor(recipe, new Map(bank.map((t) => [t.id, t])));
  return made ? asFix({ recipe, made }) : null;
}

function counted(template: BankTemplate, n: number): BankTemplate {
  COUNTS.set(template, n);
  return template;
}

/**
 * Recipes left out: their template has changed since they were derived, or
 * their question cannot be made. None, once the recipes are derived again.
 */
export function staleRecipes(lesson: string, bank: BankTemplate[], from: Recipes = RECIPES): Recipe[] {
  const templates = new Map(bank.map((t) => [t.id, t]));
  const kept = (list: Recipe[], build: (r: Ready) => unknown) =>
    new Set(fresh(list, templates, build).map((r) => r.recipe));
  return Object.values(from[lesson] ?? {}).flatMap((idea) => {
    const ok = [
      ...kept(idea.gap, (r) => asGap(r, seeded(1))),
      ...kept(idea.bug, (r) => (asBug(r, seeded(1)), asFix(r))),
      ...kept(idea.number, asNumber),
    ];
    return [...idea.bug, ...idea.gap, ...idea.number].filter((r) => !ok.includes(r));
  });
}

export { RECIPES };

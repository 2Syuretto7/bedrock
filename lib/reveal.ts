/**
 * How the tutor panel shows a reply as it streams in: smoothly, a few
 * letters each frame at a steady pace, and typeset as it goes, so that
 * nothing on screen ever changes once it has appeared.
 *
 * Text reaches the browser in bursts: a few words at a time while the tutor
 * writes freely, and a whole hint at once, since a hint is shown only after
 * it has been checked. Shown as it arrives, it jerks. Instead the panel keeps
 * what has arrived and reveals it at a pace of its own (`stepPace`): while
 * text is still coming, a little behind it, so the next burst lands before
 * the reveal runs dry; once the whole reply is in, at a steady pace that
 * finishes within a couple of seconds.
 *
 * The part revealed is Markdown cut short, and Markdown cut at an arbitrary
 * letter can show what the finished reply will not: a `$` before its
 * formula is complete, `**` before the bold closes, "1." in the line above
 * before it becomes a list. `cutReveal` moves each cut to a place where the
 * text shown so far reads as it will in the end: a link or a list's marker
 * appears whole, bold and code are closed early, and a mark whose meaning is
 * not yet known waits until it is. A formula is typeset whole, at its final
 * size, as soon as the reveal reaches it, and written out left to right
 * (`wipe`) as the reveal passes through its source, at the same pace as the
 * words around it.
 *
 * Free of the DOM and of React, so the unit tests can drive it.
 */
import { parse, postprocess, preprocess } from "micromark";
import { math } from "micromark-extension-math";

/** Letters a second and seconds, tuned by eye at 60 frames a second. */
export const PACE = {
  /** While text streams in, the reveal keeps about this much of it in hand, in seconds. */
  lag: 0.3,
  /** The slowest the reveal goes while text streams in and some is waiting. */
  minRate: 40,
  /** The fastest it ever goes. */
  maxRate: 1600,
  /** Once the whole reply is in, it is revealed at this pace or faster... */
  finishRate: 320,
  /** ...so that what remains takes at most this long, in seconds. */
  finishWithin: 2.2,
  /** How quickly the pace changes, in seconds, so it never lurches. */
  ease: 0.12,
  /** The longest step between frames counted, in seconds, so a tab coming back does not jump. */
  maxStep: 0.05,
} as const;

export type Pace = {
  /** Letters revealed, with the fraction of the next one. */
  shown: number;
  /** Letters a second. */
  rate: number;
};

export const START: Pace = { shown: 0, rate: 0 };

/**
 * One frame of the reveal: `received` letters have arrived, `whole` says
 * whether that is all of the reply, and `dt` seconds have passed.
 */
export function stepPace(pace: Pace, received: number, whole: boolean, dt: number): Pace {
  const step = Math.min(Math.max(dt, 0), PACE.maxStep);
  const waiting = received - pace.shown;
  if (waiting <= 0) return { shown: pace.shown, rate: whole ? pace.rate : 0 };
  const target = whole
    ? Math.min(PACE.maxRate, Math.max(PACE.finishRate, waiting / PACE.finishWithin))
    : Math.min(PACE.maxRate, Math.max(PACE.minRate, waiting / PACE.lag));
  const rate = pace.rate + (target - pace.rate) * (1 - Math.exp(-step / PACE.ease));
  // Never stalls while something is waiting, however low the pace has eased.
  const shown = Math.min(received, pace.shown + Math.max(rate, PACE.minRate / 4) * step);
  return { shown, rate };
}

type Span = { start: number; end: number };

type Pair = Span & { open: Span; close: Span; code: boolean };

/** What the cut needs to know about the text received so far, worked out once per burst. */
export type Marks = {
  text: string;
  /** Spans shown whole or not at all, such as a link; a cut inside moves to the end. */
  whole: Span[];
  /** Formulas: typeset whole once the reveal reaches them, and written out as it passes through. */
  formulas: Span[];
  /** Cuts no further than these, until more text says what comes there. */
  holds: number[];
  /** Spans that are only complete once the reply is: held while it streams, shown as they are after. */
  pending: Span[];
  /** Display maths still open at the end: held while the reply streams, a formula once it is complete. */
  openFormula: Span | null;
  /** Bold, italics and inline code, closed early when the cut falls inside them. */
  pairs: Pair[];
};

/** Constructs that appear in one piece. */
const ATOMIC = new Set(["link", "image", "autolink", "characterReference", "characterEscape", "thematicBreak"]);

/** Where a mark such as `*` or `$` already has a meaning, so it cannot open something new. */
const SETTLED = new Set([
  "codeText",
  "codeFenced",
  "codeIndented",
  "mathText",
  "mathFlow",
  "emphasisSequence",
  "strongSequence",
  "characterEscape",
  "autolink",
  "thematicBreak",
  "listItemPrefix",
  "atxHeadingSequence",
  "link",
  "image",
  "blockQuotePrefix",
  "htmlText",
  "htmlFlow",
]);

/** A line that so far is only a list's, heading's, quote's or fence's mark, or the start of one. */
const MARKER_ONLY = /^[ \t]*(?:[-*+>]|#{1,6}|\d{1,9}[.)]?|[-*_=]{2,}|`{1,2}|~{1,2}|\$)?[ \t]*$/;

const isSpace = (c: string | undefined) => c === undefined || /\s/.test(c);
const isWordChar = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c);

type Token = { type: string; start: number; end: number; children: Token[] };

function tokens(text: string): Token[] {
  const events = postprocess(
    parse({ extensions: [math()] })
      .document()
      .write(preprocess()(text, undefined, true)),
  );
  const roots: Token[] = [];
  const stack: Token[] = [];
  for (const [kind, token] of events) {
    if (kind === "enter") {
      const t: Token = { type: token.type, start: token.start.offset, end: token.end.offset, children: [] };
      (stack.at(-1)?.children ?? roots).push(t);
      stack.push(t);
    } else {
      stack.pop();
    }
  }
  return roots;
}

function* walk(list: Token[]): Generator<Token> {
  for (const t of list) {
    yield t;
    yield* walk(t.children);
  }
}

const childrenOf = (t: Token, type: string) => t.children.filter((c) => c.type === type);
const isLineEnd = (c: string | undefined) => c === "\n" || c === "\r";

/** Reads the text received so far for the marks that matter to a cut. */
export function readMarks(text: string): Marks {
  const whole: Span[] = [];
  const formulas: Span[] = [];
  let openFormula: Span | null = null;
  const holds: number[] = [];
  const pending: Span[] = [];
  const pairs: Pair[] = [];
  const settled: Span[] = [];

  /** A block's mark appears with the first letter after it, or waits for one. */
  const prefix = (start: number, end: number) => {
    if (end < text.length && !isLineEnd(text[end])) whole.push({ start, end: end + 1 });
    else if (end >= text.length) pending.push({ start, end: text.length });
  };

  for (const t of walk(tokens(text))) {
    if (SETTLED.has(t.type)) settled.push(t);
    if (ATOMIC.has(t.type)) whole.push(t);
    // A backslash at the end of a line is shown with the line it breaks to.
    else if (t.type === "hardBreakEscape") {
      if (t.end + 1 < text.length) whole.push({ start: t.start, end: t.end + 2 });
      else pending.push({ start: t.start, end: text.length });
    } else if (t.type === "mathText") formulas.push(t);
    else if (t.type === "mathFlow") {
      // Display maths: typeset once its closing $$ has arrived.
      if (childrenOf(t, "mathFlowFence").length >= 2) formulas.push(t);
      else {
        pending.push(t);
        openFormula = t;
      }
    } else if (t.type === "codeFenced") {
      // A code block appears with its first letter, and its opening line must be complete first.
      const first = t.children.find((c) => c.type === "codeFlowValue");
      const fences = childrenOf(t, "codeFencedFence");
      if (first) whole.push({ start: t.start, end: first.start + 1 });
      else if (fences.length >= 2) whole.push(t);
      else pending.push({ start: t.start, end: text.length });
      if (fences.length >= 2) whole.push(fences[1]);
    } else if (t.type === "listItemPrefix" || t.type === "blockQuotePrefix") {
      prefix(t.start, t.end);
    } else if (t.type === "atxHeading") {
      const words = t.children.find((c) => c.type === "atxHeadingText");
      if (words) prefix(t.start, words.start);
      else pending.push({ start: t.start, end: text.length });
    } else if (t.type === "emphasis" || t.type === "strong" || t.type === "codeText") {
      const seq = t.type === "codeText" ? "codeTextSequence" : `${t.type}Sequence`;
      const marks = childrenOf(t, seq);
      if (marks.length < 2) continue;
      const [open, close] = [marks[0], marks.at(-1)!];
      pairs.push({ start: t.start, end: t.end, open, close, code: t.type === "codeText" });
      // The opening mark appears with the first letter inside; the closing one in one piece.
      whole.push({ start: open.start, end: open.end + 1 }, { start: close.start, end: close.end });
    }
  }

  // The last line is still being written: a mark there may yet open something.
  const lineStart = Math.max(text.lastIndexOf("\n"), text.lastIndexOf("\r")) + 1;
  if (MARKER_ONLY.test(text.slice(lineStart))) holds.push(lineStart);
  // A backslash that ends the text so far may yet break the line.
  const breaking = /\\\r?\n$/.exec(text);
  if (breaking) holds.push(breaking.index);
  const inSettled = (i: number) => settled.some((s) => s.start <= i && i < s.end);
  for (let i = lineStart; i < text.length; i += 1) {
    const c = text[i];
    if (c === "\\") {
      // An escape is shown with what it escapes.
      if (i + 1 >= text.length) holds.push(i);
      i += 1;
      continue;
    }
    if (!"$`*_[<".includes(c)) continue;
    let j = i;
    while (c !== "[" && c !== "<" && text[j + 1] === c) j += 1;
    if (!inSettled(i)) {
      const after = text[j + 1];
      const opens =
        after === undefined ||
        c === "$" ||
        c === "`" ||
        c === "[" ||
        (c === "<" && /[A-Za-z]/.test(after)) ||
        (c === "*" && !isSpace(after)) ||
        (c === "_" && !isSpace(after) && !isWordChar(text[i - 1]));
      if (opens) holds.push(i);
    }
    i = j;
  }

  return { text, whole, formulas, openFormula, holds, pending, pairs };
}

export type Cut = {
  /** Letters of the received text revealed. */
  at: number;
  /** The Markdown to render: the text up to the cut, with bold, italics and code closed. */
  source: string;
  /**
   * When the cut falls inside a formula, the source runs to the formula's
   * end, and this is how much of it to show, from 0 to 1: the formula is the
   * last one in the source.
   */
  wipe: number | null;
};

/**
 * Where to cut the received text when about `at` letters of it are due, and
 * the Markdown to render there. `whole` says the reply is complete, so
 * nothing is waiting to be decided.
 */
export function cutReveal(marks: Marks, at: number, whole: boolean): Cut {
  const { text } = marks;
  let k = Math.max(0, Math.min(Math.floor(at), text.length));
  const atomic = marks.whole;
  const pending = whole ? [] : marks.pending;
  const formulas = whole && marks.openFormula ? [...marks.formulas, marks.openFormula] : marks.formulas;
  const inside = (s: Span) => s.start < k && k < s.end;

  // Forward: what appears in one piece appears whole as soon as the reveal reaches it.
  for (let moved = true; moved;) {
    moved = false;
    for (const s of atomic) {
      if (inside(s)) {
        k = s.end;
        moved = true;
      }
    }
  }

  // Back: nothing past a mark whose meaning is not yet known, nor inside what is not complete.
  if (!whole) {
    for (const h of marks.holds) if (h < k) k = h;
    for (const s of pending) if (s.start < k) k = s.start;
    for (let moved = true; moved;) {
      moved = false;
      for (const s of atomic) {
        if (inside(s)) {
          k = s.start;
          moved = true;
        }
      }
    }
  }

  // A formula the cut falls in is typeset whole and written out in part.
  const formula = formulas.find(inside);
  const end = formula ? formula.end : k;
  const wipe = formula ? (k - formula.start) / (formula.end - formula.start) : null;

  // Close bold, italics and code cut short, innermost first, before any space at the end.
  let source = text.slice(0, end);
  const open = marks.pairs
    .filter((p) => p.open.end < end && end <= p.close.start)
    .sort((a, b) => b.open.start - a.open.start);
  for (const p of open) {
    const closer = text.slice(p.close.start, p.close.end);
    if (p.code) source += closer;
    else {
      const trailing = /\s*$/.exec(source)![0];
      source = source.slice(0, source.length - trailing.length) + closer + trailing;
    }
  }
  return { at: k, source, wipe };
}

/**
 * System 1 questions are a choice of four or a short typed answer, and
 * System 2 questions a long answer, as Arnav set (./items). Every quick
 * question in the bank is written, and checked against real Python, as a
 * typed answer: a number, a formula or what code prints. A fluency one is
 * served as a choice of four: its own answer and three wrong ones. A
 * reasoning one is served as written, a short answer.
 *
 * Wrong options are the mistakes a learner makes. A question can name its
 * own (`wrong` on the item: answers typed as a learner would type them),
 * and the rest are near misses worked out from the right answer: a number
 * one or two off, a sign or a power of ten out, an int printed as a float,
 * quotes printed around text, lines in the wrong order, a fraction upside
 * down. Each is marked wrong by the same marker that marks typed answers,
 * so no option a learner could defend as right is ever offered as wrong.
 *
 * Pure and deterministic for a seed, so a question served again shows the
 * same options in the same order.
 */
import { checkAnswer, normaliseOutput, type Answer, type AnswerKey } from "@/engine/assess/answers";
import { seeded, type Rng } from "@/engine/review/random";
import { isQuick, type BankItem, type QuickItem } from "./items";

/** Options in a System 1 question: the right one and three wrong. */
export const OPTIONS = 4;

/** A key typed as a short value: what a fluency question serves as a choice of four. A truth table or a validity verdict never is. */
export type TypedKey = Extract<AnswerKey, { kind: "number" | "expression" | "output" | "word" }>;

export const isTypedKey = (key: AnswerKey): key is TypedKey =>
  key.kind === "number" || key.kind === "expression" || key.kind === "output" || key.kind === "word";

/** The right answer as a learner would type it. */
export function typedText(key: TypedKey): string {
  switch (key.kind) {
    case "number":
      return String(key.value);
    case "expression":
      return key.expected;
    case "output":
      return normaliseOutput(key.expected);
    case "word":
      return key.expected;
  }
}

function asAnswer(key: TypedKey, text: string): Answer {
  switch (key.kind) {
    case "number":
      return { kind: "number", text };
    case "expression":
      return { kind: "expression", latex: text };
    case "output":
      return { kind: "output", text };
    case "word":
      return { kind: "word", text };
  }
}

/**
 * Wrong, as the typed question's own marker sees it. A worked-out near miss
 * is compared by its value alone, so a formula equal to the answer in
 * another form is never offered as wrong. A question's own named mistakes
 * (`asWritten`) are held to the form it asks for, so where it asks for a
 * fraction in simplest form, the same fraction unsimplified is a mistake.
 */
export function isWrong(key: TypedKey, text: string, asWritten = false): boolean {
  if (text.trim() === "") return false;
  const plain: TypedKey =
    key.kind === "expression" && !asWritten ? { kind: "expression", expected: key.expected } : key;
  try {
    return !checkAnswer(plain, asAnswer(key, text)).correct && answerable(key, text);
  } catch {
    return false;
  }
}

/** A wrong option must still read as an answer: a number that is a number, a formula that parses. */
function answerable(key: TypedKey, text: string): boolean {
  if (key.kind === "number") return Number.isFinite(Number(text));
  if (key.kind === "expression") {
    const message = checkAnswer(
      { kind: "expression", expected: key.expected },
      { kind: "expression", latex: text },
    ).message;
    return !/could not read|not a formula|write a formula/i.test(message);
  }
  return true;
}

/** How an option is shown: Markdown, with a formula in $…$, printed output as a block of code and a name from Python as code. */
export function optionText(kind: TypedKey["kind"], text: string): string {
  if (kind === "expression") return `$${text}$`;
  if (kind === "output") return "```\n" + text + "\n```";
  if (kind === "word" && PYTHON_NAME.test(text)) return "`" + text + "`";
  return text;
}

/** A name Python prints or stops with: an error, SystemExit, True, False or None. */
const PYTHON_NAME = /^(\w+(?:Error|Exit)|True|False|None)$/;

/** The errors a beginner's program stops with, each a near miss for the others. */
const ERRORS = [
  "NameError",
  "TypeError",
  "ValueError",
  "ZeroDivisionError",
  "IndexError",
  "SyntaxError",
  "KeyError",
  "AttributeError",
];

function wordMisses(word: string): string[] {
  if (/Error$/.test(word)) return ERRORS.filter((e) => e !== word);
  if (word === "True" || word === "False")
    return [word === "True" ? "False" : "True", "None", "TypeError", "ValueError"];
  return [];
}

// ---------------------------------------------------------------------------
// Near misses

const decimals = (v: number) => {
  const s = String(v);
  if (/e/i.test(s)) return 6;
  return s.includes(".") ? s.split(".")[1].length : 0;
};
const tidy = (v: number, places: number) => String(Number(v.toFixed(Math.min(places, 6))));

/** A string of bits with one flipped, one dropped or one added: wrong answers that are still binary. */
function bitMisses(bits: string): string[] {
  const out: string[] = [];
  for (let i = 1; i < bits.length; i++) out.push(bits.slice(0, i) + (bits[i] === "0" ? "1" : "0") + bits.slice(i + 1));
  out.push(bits.slice(1), `${bits}0`, `1${bits}`, bits.split("").reverse().join(""));
  return out;
}

function numberMisses(v: number): string[] {
  if (Number.isInteger(v) && v > 1 && /^[01]+$/.test(String(v))) return bitMisses(String(v));
  if (Number.isInteger(v)) {
    const near = [v + 1, v - 1, v + 2, v - 2, v * 10, -v, v + 10, v - 10, v * 2];
    if (Math.abs(v) >= 20) near.push(Math.trunc(v / 10), v + 5, v - 5);
    return near.map(String);
  }
  const p = Math.max(1, decimals(v));
  const step = 10 ** -p;
  return [
    tidy(v + step, p),
    tidy(v - step, p),
    tidy(v * 10, p),
    tidy(v / 10, p + 1),
    String(Math.round(v)),
    String(Math.trunc(v)),
    tidy(-v, p),
    tidy(v + 1, p),
    tidy(v - 1, p),
  ];
}

/** Each number in a line of output nudged, an int shown as a float and back, True and False swapped. */
function numberTokenMisses(line: string): string[] {
  const out: string[] = [];
  for (const m of line.matchAll(/-?\d+(?:\.\d+)?/g)) {
    const at = m.index ?? 0;
    const token = m[0];
    const put = (t: string) => line.slice(0, at) + t + line.slice(at + token.length);
    const n = Number(token);
    if (token.includes(".")) {
      const p = decimals(n);
      out.push(
        put(String(Math.trunc(n))),
        put(tidy(n + 10 ** -p, p)),
        put(tidy(n - 10 ** -p, p)),
        put(tidy(n, Math.max(0, p - 1))),
        put(tidy(n * 10, p)),
        put(tidy(n / 10, p + 1)),
      );
    } else {
      out.push(put(String(n + 1)), put(`${n}.0`), put(String(n - 1)), put(String(n * 10)));
    }
  }
  for (const [a, b] of [
    ["True", "False"],
    ["False", "True"],
  ]) {
    if (new RegExp(`\\b${a}\\b`).test(line)) out.push(line.replace(new RegExp(`\\b${a}\\b`), b));
  }
  return out;
}

/** Slips with text: quotes printed or lost, capitals, words swapped, separators changed. */
function textMisses(line: string): string[] {
  const out: string[] = [];
  if (/^(Traceback|  File|\w+Error)/.test(line)) return out;
  // Python prints text without its quotes: printing them is a classic slip, and so is losing quotes that are part of the text.
  const word = /[A-Za-z][A-Za-z]*/.exec(line.replace(/\b(True|False|None)\b/g, "\u0000\u0000\u0000\u0000"));
  if (word) {
    const at = word.index;
    out.push(line.slice(0, at) + `'${word[0]}'` + line.slice(at + word[0].length));
    out.push(line.slice(0, at) + `"${word[0]}"` + line.slice(at + word[0].length));
    const flipped =
      word[0][0] === word[0][0].toUpperCase()
        ? word[0][0].toLowerCase() + word[0].slice(1)
        : word[0][0].toUpperCase() + word[0].slice(1);
    out.push(line.slice(0, at) + flipped + line.slice(at + word[0].length));
  }
  if (/["']/.test(line)) {
    out.push(line.replace(/["']/g, ""));
    out.push(line.replace(/["']/g, (q) => (q === '"' ? "'" : '"')));
    out.push(line.replace(/(["'])/g, "\\$1"));
  }
  const words = line.split(" ");
  if (words.length > 1) {
    out.push([words[1], words[0], ...words.slice(2)].join(" "));
    out.push(words.join(""));
    out.push(words.join(", "));
  }
  // A separator printed as something else: " | " as a space, "-" as nothing.
  for (const m of line.matchAll(/\s*[^\w\s"'.]+\s*/g)) {
    const at = m.index ?? 0;
    if (at === 0 || at + m[0].length >= line.length) continue;
    out.push(line.slice(0, at) + " " + line.slice(at + m[0].length));
    out.push(line.slice(0, at) + m[0].trim() + line.slice(at + m[0].length));
  }
  if (line.includes("\t")) out.push(line.replace(/\t/g, "\\t"), line.replace(/\t/g, " "));
  return out;
}

function outputMisses(text: string): string[] {
  const lines = text.split("\n");
  const out: string[] = [];
  lines.forEach((line, i) => {
    for (const changed of [...numberTokenMisses(line), ...textMisses(line)]) {
      out.push([...lines.slice(0, i), changed, ...lines.slice(i + 1)].join("\n"));
    }
  });
  if (lines.length > 1) {
    out.push(lines.slice(0, -1).join("\n"));
    out.push([lines[1], lines[0], ...lines.slice(2)].join("\n"));
    out.push(lines.join(" "));
    // A newline printed as its escape.
    out.push(lines.join("\\n"));
  } else if (text.includes(" ")) {
    out.push(text.split(" ").join("\n"));
  }
  return out;
}

function expressionMisses(latex: string): string[] {
  const out: string[] = [];
  for (const m of latex.matchAll(/\d+/g)) {
    const at = m.index ?? 0;
    const n = Number(m[0]);
    const put = (t: string) => latex.slice(0, at) + t + latex.slice(at + m[0].length);
    out.push(put(String(n + 1)));
    if (n > 1) out.push(put(String(n - 1)));
    out.push(put(String(n * 2)));
  }
  const frac = /\\frac\{([^{}]+)\}\{([^{}]+)\}/.exec(latex);
  if (frac) out.push(latex.replace(frac[0], `\\frac{${frac[2]}}{${frac[1]}}`));
  out.push(latex.startsWith("-") ? latex.slice(1) : `-${latex}`);
  const sign = /(?<=.)([+-])/.exec(latex);
  if (sign?.index !== undefined)
    out.push(latex.slice(0, sign.index) + (sign[1] === "+" ? "-" : "+") + latex.slice(sign.index + 1));
  // A plain number, such as 1 from cancelling: the near misses of a number too.
  if (/^-?\d+(\.\d+)?$/.test(latex)) out.push(...numberMisses(Number(latex)));
  return out;
}

/** Near misses of the right answer, nearest first. */
export function nearMisses(key: TypedKey): string[] {
  switch (key.kind) {
    case "number":
      return numberMisses(key.value);
    case "output":
      return outputMisses(normaliseOutput(key.expected));
    case "expression":
      return expressionMisses(key.expected);
    case "word":
      return wordMisses(key.expected);
  }
}

// ---------------------------------------------------------------------------

/**
 * Three wrong answers for a typed question: its own named mistakes first,
 * then near misses, each one marked wrong and none the same as another.
 */
export function wrongAnswers(item: QuickItem, rng: Rng): string[] {
  const key = item.key;
  if (!isTypedKey(key)) return [];
  const right = typedText(key);
  const seen = new Set([normal(key, right)]);
  const picked: string[] = [];
  const take = (candidates: string[], named: boolean) => {
    for (const text of candidates) {
      if (picked.length === OPTIONS - 1) return;
      const n = normal(key, text);
      if (seen.has(n) || !isWrong(key, text, named)) continue;
      seen.add(n);
      picked.push(key.kind === "output" ? normaliseOutput(text) : text.trim());
    }
  };
  take(item.wrong ?? [], true);
  // A negative option to a question with no negative number in sight, such as how many patterns
  // 8 bits make, is one anybody rules out at a glance: no option at all.
  const code = "code" in item.question ? (item.question.code ?? "") : "";
  const signless = key.kind === "number" && key.value >= 0 && !NEGATIVE.test(`${item.prompt}\n${code}`);
  // The near misses in a fresh order for each question, so where the right one sits says nothing.
  take(
    rng.shuffle(nearMisses(key)).filter((text) => !(signless && Number(text) < 0)),
    false,
  );
  return picked;
}

/** A negative number, or words about one, in a question. */
const NEGATIVE = /[−-]\s?\d|negative|minus|below zero|overdrawn/i;

const normal = (key: TypedKey, text: string) =>
  key.kind === "output" ? normaliseOutput(text) : text.trim().replace(/\s+/g, "");

/** An instruction about typing the answer, which a choice has no need of: "Type every line it prints, in order." */
const TYPING = /^\s*Type\b[^.?!]*[.?!]?\s*$/;

/** The prompt with any instruction on typing the answer taken out. */
export function chooseNotType(prompt: string): string {
  return prompt
    .replace(/\s*\bType (?:it|(?:the|every|an empty|each|one) (?:[^.?!]|[.?!](?=\S))*)[.?!](?=\s|$)/g, "")
    .trim();
}

/**
 * The question as System 1 serves it: a choice of four, the typed answer's
 * own among them. A question that is already a choice, a program or a proof
 * is served as it is.
 */
export function asChoice(item: QuickItem, rng: Rng): QuickItem;
export function asChoice(item: BankItem, rng: Rng): BankItem;
export function asChoice(item: BankItem, rng: Rng): BankItem {
  if (!isQuick(item) || !isTypedKey(item.key) || item.question.kind === "choice") return item;
  const key = item.key;
  const wrong = wrongAnswers(item, rng);
  if (wrong.length < OPTIONS - 1) throw new Error(`Too few wrong options for: ${item.prompt}`);
  const right = typedText(key);
  const order = rng.shuffle([right, ...wrong]);
  const options = order.map((text) => optionText(key.kind, text));
  const code = "code" in item.question ? item.question.code : undefined;
  // A shell session stays one, and a program keeps the command that runs it.
  const context = {
    ...("lang" in item.question && item.question.lang ? { lang: item.question.lang } : {}),
    ...("command" in item.question && item.question.command ? { command: item.question.command } : {}),
  };
  const { wrong: _named, ...rest } = item;
  void _named;
  return {
    ...rest,
    prompt: chooseNotType(item.prompt),
    hints: item.hints.filter((h) => !TYPING.test(h)),
    question: code !== undefined ? { kind: "choice", options, code, ...context } : { kind: "choice", options },
    key: { kind: "choice", correct: order.indexOf(right), options: options.length },
    typed: { question: item.question, key },
  };
}

/**
 * A served quick question as a choice, its options shuffled by its own
 * fingerprint (the typed question's), so the same question always shows
 * the same options in the same order.
 */
export function asChoiceFor(item: BankItem, fingerprint: string): BankItem {
  return asChoice(item, seeded(parseInt(fingerprint.slice(0, 8), 16) || 1));
}

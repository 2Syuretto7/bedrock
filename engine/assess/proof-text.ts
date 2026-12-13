/**
 * How a written answer is read into the steps the grader numbers and the
 * preview typesets, one function for both so their numbers always agree.
 *
 * A step is a line, as it always was: words with maths between dollar
 * signs, blank lines left out. A learner may also write LaTeX as they would
 * in a document, and then:
 * - a display that runs over several lines (`\[ … \]`, `$$ … $$`, or an
 *   environment such as `align`) is one step, its lines joined by spaces;
 * - a preamble (everything before `\begin{document}`, or lines such as
 *   `\documentclass` and `\usepackage` without one) and `\end{document}`
 *   are no steps at all, nor is a line that only opens or closes a proof or
 *   a theorem, or only defines a macro;
 * - in a document, `%` starts a comment, as in LaTeX; elsewhere it is a per
 *   cent sign, as a learner writing words means it;
 * - macros it defines (`\newcommand`, `\renewcommand`, `\def`,
 *   `\DeclareMathOperator`) are kept, so the preview can typeset with them
 *   and the grader can read them.
 *
 * An answer written as plain lines reads exactly as before:
 * `tests/unit/proof-text.test.ts` checks every anchored answer and model
 * proof in the bank and the capstones.
 */

export type ProofText = {
  /** The steps, in order, numbered from 1 by whoever shows them. */
  steps: string[];
  /** Macros the answer defines, by name with its backslash, for KaTeX. */
  macros: Record<string, string>;
  /** The definitions as written, for the grader. */
  definitions: string[];
};

/** A run of maths or of text in one step, in the order written. */
export type Segment =
  | { kind: "text"; source: string }
  | { kind: "code"; source: string }
  | {
      kind: "maths";
      /** What KaTeX is given: the maths without its delimiters, or a whole environment. */
      tex: string;
      display: boolean;
      /** False when the maths is opened and never closed in this step. */
      closed: boolean;
    };

/** Environments that hold maths and are typeset whole, on a line of their own. */
export const MATHS_ENVIRONMENTS = [
  "equation",
  "align",
  "gather",
  "alignat",
  "multline",
  "flalign",
  "eqnarray",
  "displaymath",
  "math",
] as const;

/** Environments that frame text: their \begin and \end draw nothing and are no steps. */
const TEXT_ENVIRONMENTS =
  "proof|theorem|lemma|claim|corollary|proposition|definition|remark|example|exercise|solution|" +
  "note|observation|fact|conjecture|case|itemize|enumerate|description|center|flushleft|flushright|" +
  "quote|quotation|abstract|document";

/** A \begin or \end of a text environment, with an optional title: `\begin{proof}[Proof of 2]`. */
export const TEXT_ENVIRONMENT = new RegExp(
  String.raw`\\(?:begin\{(?:${TEXT_ENVIRONMENTS})\*?\}(?:\[[^\]]*\])?|end\{(?:${TEXT_ENVIRONMENTS})\*?\})`,
  "g",
);

/** Commands that only lay out a document: a line of nothing else is no step. */
export const LAYOUT =
  /\\(?:maketitle|noindent|newpage|clearpage|smallskip|medskip|bigskip|hfill|vfill|centering|par|qedhere|tableofcontents)\b|\\(?:vspace|hspace)\*?\{[^{}]*\}/g;

/** Commands that belong in a preamble: a line that starts with one is no step. */
const PREAMBLE =
  /^\s*\\(?:documentclass|usepackage|RequirePackage|newtheorem|theoremstyle|title|author|date|geometry|setlength|pagestyle|numberwithin|allowdisplaybreaks|hypersetup|graphicspath|input|include|bibliographystyle|bibliography)\b/;

const DEFINITION = /\\(?:newcommand|renewcommand|providecommand|DeclareMathOperator|def)\b/;

/** The group in braces that starts at `at`, and where it ends, or null if it is not closed. */
function group(s: string, at: number): { body: string; end: number } | null {
  if (s[at] !== "{") return null;
  let depth = 0;
  for (let i = at; i < s.length; i++) {
    const c = s[i];
    if (c === "\\") {
      i++;
      continue;
    }
    if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return { body: s.slice(at + 1, i), end: i + 1 };
  }
  return null;
}

/** A macro's name, as `\name` or `{\name}`, from `at`. */
function macroName(s: string, at: number): { name: string; end: number } | null {
  const bare = /^\s*(\\[A-Za-z]+)/.exec(s.slice(at));
  if (bare) return { name: bare[1], end: at + bare[0].length };
  const braced = /^\s*\{\s*(\\[A-Za-z]+)\s*\}/.exec(s.slice(at));
  if (braced) return { name: braced[1], end: at + braced[0].length };
  return null;
}

/**
 * The macro definitions in a piece of LaTeX, with the text left once they
 * are taken out. A definition KaTeX cannot take as it stands (an optional
 * argument with a default) is left in place.
 */
export function takeDefinitions(source: string): {
  rest: string;
  macros: Record<string, string>;
  definitions: string[];
} {
  const macros: Record<string, string> = {};
  const definitions: string[] = [];
  let rest = "";
  let i = 0;
  const re = new RegExp(DEFINITION.source, "g");
  for (let m = re.exec(source); m; m = re.exec(source)) {
    const start = m.index;
    if (start > 0 && source[start - 1] === "\\") continue;
    let at = start + m[0].length;
    if (source[at] === "*") at++;
    const named = macroName(source, at);
    if (!named) continue;
    at = named.end;
    let body: { body: string; end: number } | null = null;
    if (m[0] === "\\DeclareMathOperator") {
      const text = group(source, skipSpace(source, at));
      if (text)
        body = { body: `\\operatorname${source[start + m[0].length] === "*" ? "*" : ""}{${text.body}}`, end: text.end };
    } else if (m[0] === "\\def") {
      // \def\name#1#2{…}: KaTeX reads #1 and #2 from the body itself.
      const params = /^(?:#\d)*/.exec(source.slice(at))![0];
      const text = group(source, at + params.length);
      if (text) body = text;
    } else {
      at = skipSpace(source, at);
      const arity = /^\[\s*\d\s*\]/.exec(source.slice(at));
      if (arity) at = skipSpace(source, at + arity[0].length);
      // An optional argument's default: KaTeX has nothing to hold it, so the definition stays as written.
      if (source[at] === "[") continue;
      body = group(source, at);
    }
    if (!body) continue;
    macros[named.name] = body.body;
    definitions.push(source.slice(start, body.end));
    rest += source.slice(i, start);
    i = body.end;
    re.lastIndex = body.end;
  }
  rest += source.slice(i);
  return { rest, macros, definitions };
}

function skipSpace(s: string, at: number): number {
  while (at < s.length && /\s/.test(s[at])) at++;
  return at;
}

const ENV_OPEN = new RegExp(String.raw`^\\begin\{(${MATHS_ENVIRONMENTS.join("|")})(\*?)\}`);

/**
 * A step split into text, code and maths, as LaTeX and Markdown read it:
 * `$…$` and `\(…\)` inline, `$$…$$`, `\[…\]` and the maths environments on
 * a line of their own. A backslash and the character after it are read
 * together, so `\$` is a dollar sign and `\\[2pt]` a line break, never a
 * display. Maths that is opened and not closed runs to the end, marked.
 */
export function segments(step: string): Segment[] {
  const out: Segment[] = [];
  let text = "";
  const flush = () => {
    if (text) out.push({ kind: "text", source: text });
    text = "";
  };
  let i = 0;
  while (i < step.length) {
    const c = step[i];
    if (c === "`") {
      const run = /^`+/.exec(step.slice(i))![0];
      const close = step.indexOf(run, i + run.length);
      if (close < 0) {
        text += run;
        i += run.length;
        continue;
      }
      flush();
      out.push({ kind: "code", source: step.slice(i, close + run.length) });
      i = close + run.length;
      continue;
    }
    if (c === "\\") {
      const next = step[i + 1] ?? "";
      if (next === "(" || next === "[") {
        flush();
        const closer = next === "(" ? "\\)" : "\\]";
        const end = findCloser(step, i + 2, closer);
        out.push({
          kind: "maths",
          tex: step.slice(i + 2, end < 0 ? undefined : end),
          display: next === "[",
          closed: end >= 0,
        });
        i = end < 0 ? step.length : end + 2;
        continue;
      }
      const env = ENV_OPEN.exec(step.slice(i));
      if (env) {
        flush();
        const closer = `\\end{${env[1]}${env[2]}}`;
        const end = findCloser(step, i + env[0].length, closer);
        const stop = end < 0 ? step.length : end + closer.length;
        out.push({ kind: "maths", tex: step.slice(i, stop), display: true, closed: end >= 0 });
        i = stop;
        continue;
      }
      text += c + next;
      i += 2;
      continue;
    }
    if (c === "$") {
      const run = /^\$+/.exec(step.slice(i))![0];
      if (run.length <= 2) {
        const end = findDollars(step, i + run.length, run.length);
        // One dollar sign never closed is a dollar sign; two open a display.
        if (end >= 0 || run.length === 2) {
          flush();
          out.push({
            kind: "maths",
            tex: step.slice(i + run.length, end < 0 ? undefined : end),
            display: run.length === 2,
            closed: end >= 0,
          });
          i = end < 0 ? step.length : end + run.length;
          continue;
        }
      }
      text += run;
      i += run.length;
      continue;
    }
    text += c;
    i++;
  }
  flush();
  return out;
}

/** Where `closer` starts after `from`, reading a backslash and what follows it together; -1 if never. */
function findCloser(s: string, from: number, closer: string): number {
  for (let i = from; i < s.length; i++) {
    if (s.startsWith(closer, i)) return i;
    if (s[i] === "\\") i++;
  }
  return -1;
}

/** Where a run of exactly `n` dollar signs starts after `from`; -1 if never. */
function findDollars(s: string, from: number, n: number): number {
  for (let i = from; i < s.length; i++) {
    if (s[i] === "\\") {
      i++;
      continue;
    }
    if (s[i] === "$") {
      const run = /^\$+/.exec(s.slice(i))![0];
      if (run.length === n) return i;
      i += run.length - 1;
    }
  }
  return -1;
}

/** The text of a line once the commands that draw nothing are taken out. */
const bare = (line: string) => line.replace(TEXT_ENVIRONMENT, "").replace(LAYOUT, "").trim();

/** A line opens maths that it does not close. */
const leavesOpen = (line: string) => segments(line).some((s) => s.kind === "maths" && !s.closed);

/** Reads a written answer into its steps and the macros it defines. */
export function readProof(text: string): ProofText {
  let lines = text.split(/\r?\n/);
  const document = lines.some((l) => /\\begin\{document\}|^\s*\\documentclass\b/.test(l));
  if (document) lines = lines.map((l) => l.replace(/(^|[^\\])%.*$/, "$1"));

  // Only the body of a document is the answer; its preamble is read for macros alone.
  let preamble: string[] = [];
  const begin = lines.findIndex((l) => l.includes("\\begin{document}"));
  if (begin >= 0) {
    const at = lines[begin].indexOf("\\begin{document}");
    preamble = [...lines.slice(0, begin), lines[begin].slice(0, at)];
    lines = [lines[begin].slice(at + "\\begin{document}".length), ...lines.slice(begin + 1)];
  }
  const end = lines.findIndex((l) => l.includes("\\end{document}"));
  if (end >= 0) lines = [...lines.slice(0, end), lines[end].slice(0, lines[end].indexOf("\\end{document}"))];

  const macros: Record<string, string> = {};
  const definitions: string[] = [];
  const keep = (found: ReturnType<typeof takeDefinitions>) => {
    Object.assign(macros, found.macros);
    definitions.push(...found.definitions);
    return found.rest;
  };
  if (preamble.length) keep(takeDefinitions(preamble.join("\n")));

  const steps: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (line.trim() === "") continue;
    if (PREAMBLE.test(line)) continue;
    if (DEFINITION.test(line)) {
      const rest = keep(takeDefinitions(line));
      if (bare(rest) === "") continue;
    }
    if (bare(line) === "") continue;
    if (leavesOpen(line)) {
      // Maths over several lines is one step, if a later line closes it; otherwise the line stands alone.
      let joined = line.trim();
      let closedAt = -1;
      for (let j = i + 1; j < lines.length; j++) {
        if (lines[j].trim() === "") continue;
        joined += ` ${lines[j].trim()}`;
        if (!leavesOpen(joined)) {
          closedAt = j;
          break;
        }
      }
      if (closedAt >= 0) {
        line = joined;
        i = closedAt;
      }
    }
    steps.push(line.trimEnd());
  }
  return { steps, macros, definitions };
}

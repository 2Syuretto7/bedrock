/**
 * One step of a written answer, typeset: the preview under the proof box,
 * the answer line by line after grading, a capstone's submitted parts and
 * the Portfolio all show steps through it. Steps come from `readProof`
 * (`engine/assess/proof-text.ts`), which the grader numbers by too.
 *
 * Maths is typeset by KaTeX however it is written: `$…$` and `\(…\)`
 * inline, `$$…$$`, `\[…\]` and environments such as `align` displayed,
 * with the macros the answer defines. A display wider than its column
 * scrolls sideways on its own and can be reached from the keyboard, as a
 * lesson's displayed formulas can. Environments are typeset unnumbered,
 * since each step has its number already, and labels are left out.
 *
 * Around the maths, the words are Markdown, as before, and the LaTeX a
 * document puts in text means what it means there: `\emph`, `\textbf`,
 * `\section`, `\item`, `\qed`, `~` and the like. Commands that only lay a
 * document out draw nothing. Raw HTML is escaped, never passed through,
 * and KaTeX runs without trust, so the output is safe to set as inner HTML.
 */
import katex from "katex";
import { micromark } from "micromark";
import { LAYOUT, segments, TEXT_ENVIRONMENT, type Segment } from "@/engine/assess/proof-text";

const KATEX_OPTIONS = {
  throwOnError: false,
  errorColor: "var(--color-error)",
  strict: "ignore",
  trust: false,
  output: "htmlAndMathml",
  maxSize: 20,
  maxExpand: 1000,
} as const;

/** Formulas typeset so far, by macros, display mode and source. Bounded, oldest out first. */
const typeset = new Map<string, string>();
const TYPESET_LIMIT = 500;

function formula(tex: string, display: boolean, macros: Record<string, string>, macroKey: string): string {
  const key = `${display ? "d" : "i"}${macroKey}\u0000${tex}`;
  let html = typeset.get(key);
  if (html === undefined) {
    // KaTeX writes \gdef into the macros it is given, so each formula gets its own copy.
    html = katex.renderToString(tex, { ...KATEX_OPTIONS, displayMode: display, macros: { ...macros } });
    if (typeset.size >= TYPESET_LIMIT) typeset.delete(typeset.keys().next().value!);
    typeset.set(key, html);
  }
  return html;
}

/** What KaTeX has for each maths environment LaTeX has: unnumbered, since steps have numbers. */
const ENVIRONMENTS: Record<string, [string, string]> = {
  equation: ["\\begin{equation*}", "\\end{equation*}"],
  align: ["\\begin{align*}", "\\end{align*}"],
  gather: ["\\begin{gather*}", "\\end{gather*}"],
  alignat: ["\\begin{alignat*}", "\\end{alignat*}"],
  multline: ["\\begin{gather*}", "\\end{gather*}"],
  flalign: ["\\begin{align*}", "\\end{align*}"],
  eqnarray: ["\\begin{darray}{rcl}", "\\end{darray}"],
  displaymath: ["", ""],
  math: ["", ""],
};

/** Maths as KaTeX can typeset it. */
export function katexSource(tex: string): string {
  return tex
    .replace(/\\(begin|end)\{([a-z]+)\*?\}/g, (whole, side: string, name: string) => {
      const env = ENVIRONMENTS[name];
      if (!env) return whole;
      return side === "begin" ? env[0] : env[1];
    })
    .replace(/\\(?:label\{[^{}]*\}|qedhere\b|nonumber\b|notag\b)/g, "")
    .replace(/\\eqref\{([^{}]*)\}/g, "\\text{($1)}")
    .replace(/\\ref\{([^{}]*)\}/g, "\\text{$1}");
}

/** Text commands that wrap one argument, and what they draw. */
const WRAPPERS: Record<string, [string, string]> = {
  emph: ["<em>", "</em>"],
  textit: ["<em>", "</em>"],
  textsl: ["<em>", "</em>"],
  textbf: ['<strong class="font-medium">', "</strong>"],
  texttt: ["<code>", "</code>"],
  section: ['<strong class="font-medium">', "</strong>"],
  subsection: ['<strong class="font-medium">', "</strong>"],
  subsubsection: ['<strong class="font-medium">', "</strong>"],
  paragraph: ['<strong class="font-medium">', "</strong>"],
  text: ["", ""],
  textrm: ["", ""],
  textup: ["", ""],
  textnormal: ["", ""],
  textsf: ["", ""],
  mbox: ["", ""],
  underline: ["", ""],
};
const WRAPPER = new RegExp(String.raw`\\(${Object.keys(WRAPPERS).join("|")})\*?\{([^{}]*)\}`, "g");

/** The LaTeX a document puts in its words, read as it means there; `hold` keeps HTML out of Markdown's way. */
function latexWords(source: string, hold: (html: string) => string): string {
  let s = source
    .replace(TEXT_ENVIRONMENT, "")
    .replace(LAYOUT, "")
    .replace(/\\\\(?:\[[^\]]*\])?/g, " ")
    .replace(/\\item\b\s*(?:\[([^\]]*)\])?\s*/g, (_, label?: string) => (label ? `${label} ` : ""))
    .replace(/\\label\{[^{}]*\}/g, "")
    .replace(/\\eqref\{([^{}]*)\}/g, "($1)")
    .replace(/\\ref\{([^{}]*)\}/g, "$1")
    .replace(/\\cite\{([^{}]*)\}/g, "[$1]")
    .replace(/\\(?:qed|qedsymbol)\b/g, "\u220E")
    .replace(/\\(?:ldots|dots|textellipsis)\b/g, "\u2026")
    .replace(/\\(?:quad|qquad|enspace)\b|\\[,;: ]/g, " ")
    .replace(/\\!/g, "")
    .replace(/\\LaTeX\b/g, "LaTeX")
    .replace(/\\TeX\b/g, "TeX")
    .replace(/``([^`']*)''/g, "\u201C$1\u201D")
    // A tie: Theorem~1, or on~$n$ with the maths just after.
    .replace(/(\S)~(?!\s)/g, "$1\u00A0");
  // Innermost first, so \textbf{\emph{a}} becomes both.
  for (let before = ""; before !== s;) {
    before = s;
    s = s.replace(WRAPPER, (_, name: string, body: string) => {
      const [open, close] = WRAPPERS[name];
      return open ? `${hold(open)}${body}${hold(close)}` : body;
    });
  }
  return s;
}

/** The private-use characters that hold typeset pieces in place while Markdown reads the words. */
const OPEN = "\uE000";
const CLOSE = "\uE001";

/** A key for a set of macros, so formulas typeset with different ones are kept apart. */
const keyOf = (macros: Record<string, string>) => {
  const names = Object.keys(macros).sort();
  return names.length ? JSON.stringify(names.map((n) => [n, macros[n]])) : "";
};

/** One step typeset: HTML safe to set as inner HTML. */
export function renderStep(step: string, macros: Record<string, string> = {}): string {
  const held: string[] = [];
  const hold = (html: string) => `${OPEN}${held.push(html) - 1}${CLOSE}`;
  const macroKey = keyOf(macros);

  const piece = (s: Segment): string => {
    if (s.kind === "code") return s.source;
    if (s.kind === "text") return latexWords(s.source, hold);
    const html = formula(katexSource(s.tex), s.display, macros, macroKey);
    // Focusable so a display wider than a phone can be scrolled from the keyboard. KaTeX's own
    // margin around a display is unlayered CSS, so only an important utility sets it, to sit by its number.
    return hold(
      s.display
        ? `<span class="tex-block block overflow-x-auto overflow-y-hidden py-1 [&>.katex-display]:my-0!" tabindex="0">${html}</span>`
        : html,
    );
  };

  const source = segments(step.replace(/[\uE000\uE001]/g, ""))
    .map(piece)
    .join("");
  const html = micromark(source)
    .trim()
    .replace(/^<p>([\s\S]*)<\/p>$/, "$1");
  return html.replace(new RegExp(`${OPEN}(\\d+)${CLOSE}`, "g"), (_, n: string) => held[Number(n)] ?? "");
}

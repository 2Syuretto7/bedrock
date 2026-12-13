import { describe, expect, it } from "vitest";
import { BANK } from "@/content/bank";
import { CAPSTONES } from "@/content/capstones";
import { isCodePart } from "@/content/capstones/types";
import { readProof, segments, takeDefinitions } from "@/engine/assess/proof-text";
import { numberLines } from "@/engine/assess/rubric";
import { isWritten } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { answerMessage } from "@/lib/assess/grade";
import { katexSource, renderStep } from "@/lib/proof-html";

/**
 * How a written answer is read into the steps the grader numbers and the
 * preview typesets: plain lines as they always were, and LaTeX as a
 * document would have it, with displays over several lines as one step and
 * the preamble left out.
 */

/** How answers were numbered before LaTeX was read: each non-blank line, its end trimmed. */
const plainLines = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim() !== "");

/** Arnav's answer, as he wrote it: a whole document. */
const DOCUMENT = String.raw`\documentclass{article}
\usepackage{amsmath, amsthm}
\newcommand{\abs}[1]{\left|#1\right|}

\begin{document}

\begin{proof}
Assume
\[
N = d_{n-1} \cdot 10^{n-1} + \cdots + d_1 \cdot 10^{1} + d_0 \cdot 10^{0}.
\]
Multiplying both sides by $10$, we obtain
\[
10N = d_{n-1} \cdot 10^{n} + \cdots + d_1 \cdot 10^{2} + d_0 \cdot 10^{1} + 0 \cdot 10^{0}.
\]
% A comment the reader never sees.
Hence \(10N - N = 9N\), and $\abs{9N} \ge 0$.
\begin{align}
9N &= 10N - N \label{eq:diff} \\
   &= d_{n-1} \cdot 10^{n} - d_0.
\end{align}
So \eqref{eq:diff} gives the result. \qedhere
\end{proof}

\end{document}
`;

describe("reading an answer into steps", () => {
  it("reads plain lines as it always did", () => {
    expect(numberLines("First.\n\n  \nSecond.  \r\nThird.")).toEqual(["First.", "Second.", "Third."]);
    expect(numberLines("")).toEqual([]);
    expect(numberLines("At least 50% of them, so $x \\ge 1$.")).toEqual(["At least 50% of them, so $x \\ge 1$."]);
    expect(numberLines("It costs $5.\nSo $x$ is $5 more.")).toEqual(["It costs $5.", "So $x$ is $5 more."]);
  });

  it("numbers every anchored answer and model proof in the bank and the capstones as it did before", () => {
    let checked = 0;
    for (const template of BANK.filter((t) => t.proof)) {
      const item = template.make(seeded(1));
      if (!isWritten(item)) continue;
      for (const text of [item.solution, ...item.anchors.map((a) => a.answer)]) {
        expect(numberLines(text), template.id).toEqual(plainLines(text));
        checked++;
      }
    }
    for (const capstone of CAPSTONES) {
      for (const part of capstone.parts) {
        if (isCodePart(part)) continue;
        for (const text of [part.solution, ...part.anchors.map((a) => a.answer)]) {
          expect(numberLines(text), `${capstone.id}: ${part.id}`).toEqual(plainLines(text));
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  it("reads a whole document: its body alone, each display one step, comments and structure left out", () => {
    const { steps, macros, definitions } = readProof(DOCUMENT);
    expect(steps).toEqual([
      "Assume",
      String.raw`\[ N = d_{n-1} \cdot 10^{n-1} + \cdots + d_1 \cdot 10^{1} + d_0 \cdot 10^{0}. \]`,
      "Multiplying both sides by $10$, we obtain",
      String.raw`\[ 10N = d_{n-1} \cdot 10^{n} + \cdots + d_1 \cdot 10^{2} + d_0 \cdot 10^{1} + 0 \cdot 10^{0}. \]`,
      String.raw`Hence \(10N - N = 9N\), and $\abs{9N} \ge 0$.`,
      String.raw`\begin{align} 9N &= 10N - N \label{eq:diff} \\ &= d_{n-1} \cdot 10^{n} - d_0. \end{align}`,
      String.raw`So \eqref{eq:diff} gives the result. \qedhere`,
    ]);
    expect(macros).toEqual({ "\\abs": "\\left|#1\\right|" });
    expect(definitions).toEqual([String.raw`\newcommand{\abs}[1]{\left|#1\right|}`]);
  });

  it("leaves out a preamble written without \\begin{document}", () => {
    const text =
      "\\documentclass{article}\n\\usepackage{amsmath}\n\\begin{proof}\nLet $n$ be odd. % so n = 2k + 1\n\\end{proof}";
    expect(numberLines(text)).toEqual(["Let $n$ be odd."]);
  });

  it("reads $$ and \\[ over several lines as one step, and an environment opened on a line of words", () => {
    expect(numberLines("We have\n$$\nx^2 \\ge 0\n$$\nso it holds.")).toEqual([
      "We have",
      "$$ x^2 \\ge 0 $$",
      "so it holds.",
    ]);
    expect(numberLines("Then \\begin{align*}\na &= b \\\\\n&= c\n\\end{align*}\nDone.")).toEqual([
      "Then \\begin{align*} a &= b \\\\ &= c \\end{align*}",
      "Done.",
    ]);
    // A blank line inside a display does not end it.
    expect(numberLines("\\[\nx\n\n= y\n\\]")).toEqual(["\\[ x = y \\]"]);
  });

  it("leaves a display that is never closed as the lines it is, so nothing after it is swallowed", () => {
    expect(numberLines("Let \\[ x = 1.\nThen y = 2.\nSo z = 3.")).toEqual([
      "Let \\[ x = 1.",
      "Then y = 2.",
      "So z = 3.",
    ]);
    expect(numberLines("$$\nx")).toEqual(["$$", "x"]);
  });

  it("reads a line break \\\\ followed by [ as a line break, never a display", () => {
    expect(segments("a \\\\[2pt] b")).toEqual([{ kind: "text", source: "a \\\\[2pt] b" }]);
  });

  it("splits a step into words, code and maths however the maths is written", () => {
    expect(segments("Let $x$ and \\(y\\), with `$z$` and \\$5, then \\[ x + y \\]")).toEqual([
      { kind: "text", source: "Let " },
      { kind: "maths", tex: "x", display: false, closed: true },
      { kind: "text", source: " and " },
      { kind: "maths", tex: "y", display: false, closed: true },
      { kind: "text", source: ", with " },
      { kind: "code", source: "`$z$`" },
      { kind: "text", source: " and \\$5, then " },
      { kind: "maths", tex: " x + y ", display: true, closed: true },
    ]);
  });

  it("takes macros as LaTeX defines them, and leaves a definition KaTeX cannot hold", () => {
    const found = takeDefinitions(
      String.raw`\newcommand\R{\mathbb{R}} \renewcommand*{\vec}[1]{\mathbf{#1}} \DeclareMathOperator{\rank}{rank} \DeclareMathOperator*{\argmax}{arg\,max} \def\half#1{\frac{#1}{2}} \newcommand{\opt}[1][x]{#1}`,
    );
    expect(found.macros).toEqual({
      "\\R": "\\mathbb{R}",
      "\\vec": "\\mathbf{#1}",
      "\\rank": "\\operatorname{rank}",
      "\\argmax": "\\operatorname*{arg\\,max}",
      "\\half": "\\frac{#1}{2}",
    });
    expect(found.rest.trim()).toBe(String.raw`\newcommand{\opt}[1][x]{#1}`);
  });

  it("gives the grader the macros the answer defines, and nothing new for an answer that defines none", () => {
    const { steps, definitions } = readProof(DOCUMENT);
    const message = answerMessage(steps, undefined, definitions);
    expect(message).toContain("<answer_macros>\n\\newcommand{\\abs}[1]{\\left|#1\\right|}\n</answer_macros>");
    expect(message).toContain("1: Assume\n2: \\[ N = d_{n-1}");
    expect(answerMessage(["A.", "B."])).toBe("<answer>\n1: A.\n2: B.\n</answer>");
  });
});

describe("typesetting a step", () => {
  const { steps, macros } = readProof(DOCUMENT);
  const html = steps.map((s) => renderStep(s, macros));

  it("typesets every piece of maths in the document, with no error and no LaTeX left in sight", () => {
    for (const h of html) {
      expect(h).not.toContain("katex-error");
      // What shows is the typeset maths; the source survives only inside MathML's annotation.
      const shown = h.replace(/<annotation[\s\S]*?<\/annotation>/g, "").replace(/<[^>]+>/g, "");
      expect(shown).not.toMatch(/\\[A-Za-z[\]()]/);
    }
    expect(html[1]).toContain('class="katex-display"');
    expect(html[1]).toContain('tabindex="0"');
    expect(html[4]).toContain("Hence ");
    expect(html[4].match(/class="katex"/g)).toHaveLength(2);
    // Environments are unnumbered, since each step has its number.
    expect(html[5]).not.toContain("eqn-num");
    expect(html[5]).not.toContain("tag");
    expect(html[6]).toContain("So (eq:diff) gives the result.");
  });

  it("typesets with the answer's macros, and shows one it does not know in the error colour", () => {
    expect(renderStep("$\\abs{x}$", { "\\abs": "\\left|#1\\right|" })).not.toContain("katex-error");
    expect(renderStep("$\\abs{x}$")).toContain("color:var(--color-error)");
  });

  it("reads a plain step as before: Markdown words around maths", () => {
    expect(renderStep("So **every** $n$ is *odd*.")).toMatch(
      /^So <strong>every<\/strong> <span class="katex">[\s\S]*<\/span> is <em>odd<\/em>\.$/,
    );
    expect(renderStep("It costs $5.")).toBe("It costs $5.");
    expect(renderStep("At least 50% of $n$")).toMatch(/^At least 50% of <span class="katex">/);
  });

  it("reads the LaTeX of a document's words as it means there", () => {
    expect(renderStep("\\begin{proof}[Proof of the claim] By \\emph{induction} on~$n$.")).toMatch(
      /^By <em>induction<\/em> on\u00A0<span class="katex">/,
    );
    expect(renderStep("\\textbf{Case 1.} \\item[(a)] It holds\\ldots \\qed")).toBe(
      '<strong class="font-medium">Case 1.</strong> (a) It holds\u2026 \u220E',
    );
    expect(renderStep("\\section*{Base case} ``Easy'' \\\\")).toBe(
      '<strong class="font-medium">Base case</strong> \u201CEasy\u201D',
    );
  });

  it("never lets HTML or a placeholder through", () => {
    expect(renderStep("<script>alert(1)</script> $x$")).not.toContain("<script>");
    expect(renderStep("\uE0000\uE001 and $x$")).not.toContain("\uE000");
    expect(renderStep("\\emph{<b>bold</b>}")).toBe("<em>&lt;b&gt;bold&lt;/b&gt;</em>");
  });

  it("gives KaTeX the environments it has, unnumbered", () => {
    expect(katexSource("\\begin{equation} x \\label{a} \\end{equation}")).toBe(
      "\\begin{equation*} x  \\end{equation*}",
    );
    expect(katexSource("\\begin{eqnarray*} a &=& b \\end{eqnarray*}")).toBe(
      "\\begin{darray}{rcl} a &=& b \\end{darray}",
    );
    expect(katexSource("\\begin{multline} a \\\\ b \\end{multline}")).toBe("\\begin{gather*} a \\\\ b \\end{gather*}");
    expect(katexSource("\\begin{pmatrix} a \\end{pmatrix}")).toBe("\\begin{pmatrix} a \\end{pmatrix}");
    const rows: Record<string, string> = {
      equation: "a = b",
      displaymath: "a = b",
      align: "a &= b \\\\ &= c",
      gather: "a = b \\\\ c = d",
      multline: "a + b \\\\ + c",
      flalign: "a &= b",
      eqnarray: "a &=& b \\\\ &=& c",
    };
    for (const [env, body] of Object.entries(rows)) {
      const h = renderStep(`\\begin{${env}} ${body} \\end{${env}}`);
      expect(h, env).not.toContain("katex-error");
      expect(h, env).not.toContain("color:var(--color-error)");
    }
    expect(renderStep("\\begin{alignat}{2} a &= b \\end{alignat}")).not.toContain("katex-error");
  });
});

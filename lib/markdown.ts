/**
 * Renders Markdown with $...$ and $$...$$ formulas to HTML, as Axiom does,
 * for the tutor's replies and the learner's messages. Raw HTML in the source
 * is escaped, never passed through, and KaTeX runs without trust, so the
 * output is safe to set as inner HTML. A formula that does not parse is
 * shown in the error colour instead of breaking the message.
 */
import { micromark } from "micromark";
import { math, mathHtml } from "micromark-extension-math";

export function renderMarkdown(source: string): string {
  const html = micromark(source, {
    extensions: [math()],
    htmlExtensions: [
      mathHtml({
        throwOnError: false,
        errorColor: "var(--color-error)",
        strict: "ignore",
        trust: false,
        output: "htmlAndMathml",
      }),
    ],
  });
  // A code block wider than its column scrolls on its own, so the keyboard must be able to reach it.
  return html.replace(/<pre>/g, '<pre tabindex="0">');
}

/** One line of a proof, typeset: Markdown with $maths$, without the paragraph around it. */
export function renderInline(line: string): string {
  return renderMarkdown(line)
    .trim()
    .replace(/^<p>([\s\S]*)<\/p>$/, "$1");
}

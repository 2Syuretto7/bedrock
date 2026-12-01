import "server-only";
import "katex/dist/katex.min.css";
import katex from "katex";

/**
 * Maths typeset by KaTeX on the server, so formulas arrive as HTML with no
 * script and no layout shift. Each formula also carries MathML, which screen
 * readers read aloud.
 */
function render(tex: string, displayMode: boolean) {
  return katex.renderToString(tex, {
    displayMode,
    output: "htmlAndMathml",
    // A typo shows the source in the error colour instead of breaking the page.
    throwOnError: false,
    errorColor: "var(--color-error)",
    strict: "ignore",
    trust: false,
    maxSize: 20,
    maxExpand: 1000,
  });
}

/** Inline maths, such as <Tex>{"x^2"}</Tex>. */
export function Tex({ children }: { children: string }) {
  return <span className="tex" dangerouslySetInnerHTML={{ __html: render(children, false) }} />;
}

/** A displayed formula on its own line. Long formulas scroll sideways on phones. */
export function TexBlock({ children }: { children: string }) {
  return (
    <div
      // Focusable so a formula wider than a phone can be scrolled from the keyboard.
      tabIndex={0}
      className="tex-block overflow-x-auto overflow-y-hidden py-1 focus-visible:outline-offset-2"
      dangerouslySetInnerHTML={{ __html: render(children, true) }}
    />
  );
}

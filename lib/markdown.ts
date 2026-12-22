/**
 * Renders Markdown with $...$ and $$...$$ formulas to HTML, as Axiom does,
 * for the tutor's replies and the learner's messages. Raw HTML in the source
 * is escaped, never passed through, and KaTeX runs without trust, so the
 * output is safe to set as inner HTML. A formula that does not parse is
 * shown in the error colour instead of breaking the message.
 *
 * The server types a saved message with it, and the tutor panel loads it
 * when it opens, to type a reply as it streams in: the two give the same
 * HTML, so the finished reply replaces the streamed one without a flicker.
 * Each formula is typeset once and remembered, since a streaming reply is
 * rendered again on every frame.
 */
import katex from "katex";
import { micromark } from "micromark";
import { math } from "micromark-extension-math";
import type { HtmlExtension } from "micromark-util-types";

import { splitOptions } from "./code-options";

const KATEX_OPTIONS = {
  throwOnError: false,
  errorColor: "var(--color-error)",
  strict: "ignore",
  trust: false,
  output: "htmlAndMathml",
} as const;

/** Formulas typeset so far, by display mode and source. Bounded, oldest out first. */
const typeset = new Map<string, string>();
const TYPESET_LIMIT = 500;

function formula(value: string, displayMode: boolean): string {
  const key = `${displayMode ? "d" : "i"}${value}`;
  let html = typeset.get(key);
  if (html === undefined) {
    html = katex.renderToString(value, { ...KATEX_OPTIONS, displayMode });
    if (typeset.size >= TYPESET_LIMIT) typeset.delete(typeset.keys().next().value!);
    typeset.set(key, html);
  }
  return html;
}

/**
 * micromark-extension-math's mathHtml, line for line, with each formula
 * typeset through the cache above. tests/unit/reveal.test.ts checks the
 * two give the same HTML.
 */
const mathHtml: HtmlExtension = {
  enter: {
    mathFlow() {
      this.lineEndingIfNeeded();
      this.tag('<div class="math math-display">');
    },
    mathFlowFenceMeta() {
      this.buffer();
    },
    mathText() {
      this.tag('<span class="math math-inline">');
      this.buffer();
    },
  },
  exit: {
    mathFlow() {
      const value = this.resume();
      this.tag(formula(value.replace(/(?:\r?\n|\r)$/, ""), true));
      this.tag("</div>");
      this.setData("mathFlowOpen");
      this.setData("slurpOneLineEnding");
    },
    mathFlowFence() {
      // After the first fence.
      if (!this.getData("mathFlowOpen")) {
        this.setData("mathFlowOpen", true);
        this.setData("slurpOneLineEnding", true);
        this.buffer();
      }
    },
    mathFlowFenceMeta() {
      this.resume();
    },
    mathFlowValue(token) {
      this.raw(this.sliceSerialize(token));
    },
    mathText() {
      const value = this.resume();
      this.tag(formula(value, false));
      this.tag("</span>");
    },
    mathTextData(token) {
      this.raw(this.sliceSerialize(token));
    },
  },
};

export const MARKDOWN_SYNTAX = [math()];

/** Keeps the options in a sentence's code to one line each. A code block's lines never wrap, so it is left alone. */
function keepOptions(html: string): string {
  return html.replace(/(<pre>)?<code>([^<]*)<\/code>/g, (all, block, code) =>
    block
      ? all
      : `<code>${splitOptions(code)
          .map(({ text, whole }) => (whole ? `<span class="whitespace-nowrap">${text}</span>` : text))
          .join("")}</code>`,
  );
}

export function renderMarkdown(source: string): string {
  const html = micromark(source, { extensions: MARKDOWN_SYNTAX, htmlExtensions: [mathHtml] });
  // A code block wider than its column scrolls on its own, so the keyboard must be able to reach it.
  return keepOptions(html).replace(/<pre>/g, '<pre tabindex="0">');
}

/** One line of Markdown with $maths$, typeset without the paragraph around it, such as a choice's option. */
export function renderInline(line: string): string {
  return renderMarkdown(line)
    .trim()
    .replace(/^<p>([\s\S]*)<\/p>$/, "$1");
}

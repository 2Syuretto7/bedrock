/**
 * What the tutor panel loads when it opens, to type a reply as it streams
 * in: the same Markdown and KaTeX the server types a saved reply with, and
 * the pace and cuts of the reveal. Loaded apart (./typesetter.ts), so that
 * a page whose tutor stays closed never downloads it.
 */
export { renderMarkdown } from "@/lib/markdown";
export { cutReveal, readMarks, START, stepPace } from "@/lib/reveal";

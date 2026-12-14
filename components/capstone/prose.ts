/**
 * The prose of a capstone's brief or a part's prompt, as Axiom sets it:
 * paragraphs, lists and quotations from Markdown, with a long name in
 * inline code wrapped rather than pushed past a phone's edge. A plain module, not a
 * client one, so the server page that shows the brief gets the classes
 * themselves rather than a reference to client code.
 */
export const PROSE =
  "text-body text-ink [&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-hairline [&_blockquote]:pl-4 [&_blockquote]:text-ink-secondary " +
  "[&_li]:my-1.5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_p]:my-3 [&_strong]:font-medium " +
  "[&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden [&_:not(pre)>code]:break-words " +
  "[&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-hairline [&_pre]:px-4 [&_pre]:py-3 [&_pre]:text-log";

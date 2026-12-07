import "server-only";
import { createHash } from "node:crypto";
import type { ReviewItem } from "./types";

/** The words and numbers of a text, without typesetting. */
export function words(text: string): string[] {
  return (
    text
      .toLowerCase()
      .replace(/\\[a-z]+/g, " ")
      .match(/[a-z0-9]+|[^\sa-z0-9]/g) ?? []
  );
}

/**
 * The same question gives the same fingerprint, however its maths is
 * typeset and in whatever order its options come, so none is served twice.
 */
export function fingerprint(item: ReviewItem): string {
  const q = item.question;
  const options = q.kind === "choice" ? q.options.map((o) => words(o).join(" ")).sort() : [];
  const code = "code" in q && q.code ? q.code.replace(/\s+/g, " ").trim() : "";
  // What else makes it this question, only where there is something, so older questions keep their prints.
  const command = "command" in q && q.command ? [q.command.replace(/\s+/g, " ").trim()] : [];
  const logic =
    q.kind === "truth-table" ? [q.formula] : q.kind === "validity" ? [[...q.premises, q.conclusion].join(" ; ")] : [];
  const text = [words(item.prompt).join(" "), code, ...options, ...command, ...logic].join("|");
  return createHash("sha256").update(text).digest("hex").slice(0, 32);
}

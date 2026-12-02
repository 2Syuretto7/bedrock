import "server-only";
import { createHash } from "node:crypto";
import { fingerprint, words } from "@/engine/review/fingerprint";
import { isCode, isWritten, type BankItem } from "./items";

/**
 * The same question gives the same fingerprint, however its maths is
 * typeset and in whatever order its options come, so a generated question
 * is never served twice.
 */
export function itemFingerprint(item: BankItem): string {
  if (!isCode(item) && !isWritten(item)) return fingerprint(item);
  const starter = isCode(item) ? item.question.starterCode.replace(/\s+/g, " ").trim() : "proof";
  const text = [words(item.prompt).join(" "), starter].join("|");
  return createHash("sha256").update(text).digest("hex").slice(0, 32);
}

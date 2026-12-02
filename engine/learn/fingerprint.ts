import "server-only";
import { createHash } from "node:crypto";
import { fingerprint, words } from "@/engine/review/fingerprint";
import { isCode, type BankItem } from "./items";

/**
 * The same question gives the same fingerprint, however its maths is
 * typeset and in whatever order its options come, so a generated question
 * is never served twice.
 */
export function itemFingerprint(item: BankItem): string {
  if (!isCode(item)) return fingerprint(item);
  const text = [words(item.prompt).join(" "), item.question.starterCode.replace(/\s+/g, " ").trim()].join("|");
  return createHash("sha256").update(text).digest("hex").slice(0, 32);
}

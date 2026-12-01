/**
 * Passphrases: generating them, normalising what is typed or pasted, and a
 * conservative strength check.
 *
 * A generated passphrase is seven words drawn uniformly from the EFF long
 * word list (7,776 words), so it carries 7 x log2(7776), about 90.5 bits.
 * Using it is optional. Any passphrase of your own with at least
 * MIN_PASSPHRASE_LENGTH characters is accepted; the strength estimate is a
 * guide shown beside the field, never a gate. Argon2id hashing and the
 * sign-in throttle (engine/auth/throttle.ts) slow down guessing.
 *
 * Runs in the browser and on the server: no Node-only APIs.
 *
 * Word list: the EFF long word list by the Electronic Frontier Foundation
 * (https://www.eff.org/dice), licensed under CC BY 3.0 US.
 */
import WORDS from "./eff-long-wordlist.json";

export const WORD_LIST: readonly string[] = WORDS;
export const WORD_SET: ReadonlySet<string> = new Set(WORDS);

export const GENERATED_WORDS = 7;
export const BITS_PER_WORD = Math.log2(WORDS.length);
/** What the generated passphrase carries; the strength guide's full mark. */
export const SUGGESTED_STRENGTH_BITS = 90;
/** The only rule for a passphrase of your own: at least this many characters. */
export const MIN_PASSPHRASE_LENGTH = 8;
/** Long enough for any sensible passphrase; bounds the work of hashing. */
export const MAX_PASSPHRASE_LENGTH = 256;

/** A uniform random integer in [0, n), from the platform's secure generator. */
export function secureRandomIndex(n: number): number {
  if (!Number.isInteger(n) || n <= 0 || n > 2 ** 32) {
    throw new RangeError("n must be an integer between 1 and 2^32");
  }
  // Rejection sampling: discard the top sliver that would bias the result.
  const limit = Math.floor(2 ** 32 / n) * n;
  const buffer = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buffer);
    if (buffer[0] < limit) return buffer[0] % n;
  }
}

export function generatePassphrase(
  randomIndex: (n: number) => number = secureRandomIndex,
  words: number = GENERATED_WORDS,
): string {
  return Array.from({ length: words }, () => WORD_LIST[randomIndex(WORD_LIST.length)]).join(" ");
}

/**
 * The form a passphrase is hashed and compared in: Unicode NFKC, no leading
 * or trailing space, and single spaces between words. Pasting with a stray
 * newline or double space still signs you in.
 */
export function normalisePassphrase(input: string): string {
  return input.normalize("NFKC").trim().replace(/\s+/gu, " ");
}

function characterBits(token: string): number {
  let pool = 0;
  if (/[a-z]/u.test(token)) pool += 26;
  if (/[A-Z]/u.test(token)) pool += 26;
  if (/[0-9]/u.test(token)) pool += 10;
  if (/[^a-zA-Z0-9]/u.test(token)) pool += 33;
  // Repeated characters add little: count at most two per distinct character.
  const distinct = new Set(token).size;
  const effectiveLength = Math.min(token.length, distinct * 2);
  // People choose characters far less randomly than a generator, so only
  // half the theoretical figure counts.
  return 0.5 * effectiveLength * Math.log2(Math.max(pool, 2));
}

function tokenBits(token: string): number {
  const lower = token.toLowerCase();
  if (WORD_SET.has(lower)) return BITS_PER_WORD;
  const parts = lower.split(/[-_.,]+/u).filter(Boolean);
  if (parts.length > 1 && parts.every((part) => WORD_SET.has(part))) {
    return parts.length * BITS_PER_WORD;
  }
  return characterBits(token);
}

/**
 * A lower bound on the strength of a passphrase, in bits.
 *
 * Words from the list count as one draw each, however they are capitalised.
 * A word used twice counts once. Anything else counts by its characters, at
 * a discount for human choice.
 */
export function estimateStrengthBits(passphrase: string): number {
  const normalised = normalisePassphrase(passphrase);
  if (!normalised) return 0;
  const seen = new Set<string>();
  let bits = 0;
  for (const token of normalised.split(" ")) {
    const key = token.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    bits += tokenBits(token);
  }
  return bits;
}

export type StrengthVerdict =
  | { ok: true; bits: number }
  | { ok: false; bits: number; reason: string };

/** Characters as a person counts them: "é" or "ॐ" is one, not two UTF-16 units. */
export function passphraseLength(normalised: string): number {
  return Array.from(normalised).length;
}

/**
 * Whether a passphrase can be used. The only rules are a floor of
 * MIN_PASSPHRASE_LENGTH characters and the hashing bound; `bits` is the
 * strength guide, reported but never enforced.
 */
export function checkPassphrase(passphrase: string): StrengthVerdict {
  const normalised = normalisePassphrase(passphrase);
  const bits = estimateStrengthBits(normalised);
  const length = passphraseLength(normalised);
  if (!normalised) return { ok: false, bits, reason: "Enter a passphrase." };
  if (length < MIN_PASSPHRASE_LENGTH) {
    return { ok: false, bits, reason: `Use at least ${MIN_PASSPHRASE_LENGTH} characters.` };
  }
  if (normalised.length > MAX_PASSPHRASE_LENGTH) {
    return { ok: false, bits, reason: `Keep it under ${MAX_PASSPHRASE_LENGTH} characters.` };
  }
  return { ok: true, bits };
}

/**
 * The secret-handling half of sign-in: passphrase hashing, session tokens,
 * the one-time claim code and network fingerprints.
 *
 * Nothing here logs, and no error raised here carries a passphrase, token
 * or key.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { hash, verify, type Algorithm } from "@node-rs/argon2";

/** Algorithm.Argon2id: the library declares it as a const enum. */
const ARGON2ID = 2 as Algorithm;

/**
 * Argon2id at 64 MiB and three passes, one lane. The parameters are stored
 * inside each hash, so they can be raised later without breaking old ones.
 */
export const ARGON2_OPTIONS = {
  algorithm: ARGON2ID,
  memoryCost: 64 * 1024,
  timeCost: 3,
  parallelism: 1,
} as const;

function pepperBytes(pepper: string): Uint8Array {
  if (!pepper) {
    throw new Error("AUTH_PEPPER is not set");
  }
  return new TextEncoder().encode(pepper);
}

/**
 * Hashes an already normalised passphrase. The pepper is Argon2's own
 * secret input, so a leaked database without the pepper is useless.
 */
export function hashPassphrase(passphrase: string, pepper: string): Promise<string> {
  return hash(passphrase, { ...ARGON2_OPTIONS, secret: pepperBytes(pepper) });
}

export async function verifyPassphrase(
  storedHash: string,
  passphrase: string,
  pepper: string,
): Promise<boolean> {
  try {
    return await verify(storedHash, passphrase, { secret: pepperBytes(pepper) });
  } catch {
    return false;
  }
}

/**
 * Proves the native Argon2 module loads and runs in this deployment, with
 * tiny parameters so the public health check stays cheap.
 */
export async function hashingWorks(): Promise<void> {
  const probe = await hash("bedrock health", {
    algorithm: ARGON2ID,
    memoryCost: 1024,
    timeCost: 1,
    parallelism: 1,
  });
  if (!(await verify(probe, "bedrock health"))) throw new Error("hashing failed");
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** 256 random bits, URL-safe: 43 characters. */
export function newSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function isWellFormedToken(token: string | undefined): token is string {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/u.test(token);
}

/** Only this hash of a session token is ever stored. */
export function hashSessionToken(token: string): string {
  return sha256Hex(`session:${token}`);
}

/**
 * Compares a claim code with the SHA-256 hash held in CLAIM_TOKEN_HASH, in
 * constant time. False when claiming is switched off.
 */
export function claimCodeMatches(code: string, expectedHashHex: string | undefined): boolean {
  if (!expectedHashHex || !/^[0-9a-f]{64}$/u.test(expectedHashHex)) return false;
  const actual = createHash("sha256").update(code).digest();
  const expected = Buffer.from(expectedHashHex, "hex");
  return timingSafeEqual(actual, expected);
}

/** A keyed fingerprint of a network, so no address is ever stored. */
export function networkFingerprint(network: string, pepper: string): string {
  return createHmac("sha256", pepperBytes(pepper)).update(`network:${network}`).digest("hex");
}

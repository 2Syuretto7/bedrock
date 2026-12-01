import { describe, expect, it } from "vitest";
import {
  claimCodeMatches,
  hashingWorks,
  hashPassphrase,
  hashSessionToken,
  isWellFormedToken,
  networkFingerprint,
  newSessionToken,
  sha256Hex,
  verifyPassphrase,
} from "@/lib/auth/crypto";

const PEPPER = "test-pepper-not-a-secret";

describe("passphrase hashing", () => {
  it("stores Argon2id with 64 MiB and three passes, never the passphrase", async () => {
    const passphrase = "abacus abdomen abdominal abide abiding ability ablaze";
    const stored = await hashPassphrase(passphrase, PEPPER);
    expect(stored).toMatch(/^\$argon2id\$v=19\$m=65536,t=3,p=1\$/);
    expect(stored).not.toContain("abacus");
    await expect(verifyPassphrase(stored, passphrase, PEPPER)).resolves.toBe(true);
  });

  it("salts each hash", async () => {
    const one = await hashPassphrase("same words every time", PEPPER);
    const two = await hashPassphrase("same words every time", PEPPER);
    expect(one).not.toBe(two);
  });

  it("refuses a wrong passphrase or a wrong pepper", async () => {
    const stored = await hashPassphrase("the right words", PEPPER);
    await expect(verifyPassphrase(stored, "the wrong words", PEPPER)).resolves.toBe(false);
    await expect(verifyPassphrase(stored, "the right words", "another-pepper")).resolves.toBe(false);
  });

  it("treats a damaged hash as a mismatch, not an error", async () => {
    await expect(verifyPassphrase("not a hash", "anything", PEPPER)).resolves.toBe(false);
  });

  it("has a cheap self-test for the health check", async () => {
    await expect(hashingWorks()).resolves.toBeUndefined();
  });

  it("will not hash without a pepper", async () => {
    await expect(async () => hashPassphrase("words", "")).rejects.toThrow("AUTH_PEPPER");
  });
});

describe("session tokens", () => {
  it("are 256 random bits, URL-safe, and distinct", () => {
    const tokens = new Set(Array.from({ length: 100 }, newSessionToken));
    expect(tokens.size).toBe(100);
    for (const token of tokens) expect(isWellFormedToken(token)).toBe(true);
  });

  it("are stored only as a hash", () => {
    const token = newSessionToken();
    expect(hashSessionToken(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashSessionToken(token)).not.toContain(token);
  });

  it("rejects malformed values before any lookup", () => {
    for (const value of [undefined, "", "short", "x".repeat(44), "a".repeat(42) + "!"]) {
      expect(isWellFormedToken(value)).toBe(false);
    }
  });
});

describe("claim codes", () => {
  const code = "a-one-time-claim-code";
  const expected = sha256Hex(code);

  it("match only the code whose hash is configured", () => {
    expect(claimCodeMatches(code, expected)).toBe(true);
    expect(claimCodeMatches(code + "x", expected)).toBe(false);
  });

  it("are switched off when no valid hash is configured", () => {
    expect(claimCodeMatches(code, undefined)).toBe(false);
    expect(claimCodeMatches(code, "")).toBe(false);
    expect(claimCodeMatches(code, "not-hex")).toBe(false);
  });
});

describe("network fingerprints", () => {
  it("are keyed by the pepper and never contain the address", () => {
    const a = networkFingerprint("v4:203.0.113.7", PEPPER);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(a).not.toBe(networkFingerprint("v4:203.0.113.7", "another-pepper"));
    expect(a).not.toBe(networkFingerprint("v4:203.0.113.8", PEPPER));
  });
});

/**
 * The secret check (scripts/check-secrets.mjs), as Axiom's: it knows every
 * secret lib/health.ts requires, finds the shapes of Bedrock's keys, and
 * names a leaked secret without ever printing its value.
 */
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  clientAssets,
  findSecrets,
  requiredSecretNames,
  secretNames,
  secretValues,
  withoutMadeUp,
} from "@/scripts/check-secrets.mjs";
import { REQUIRED_CONFIG } from "@/lib/health";

describe("the secret check", () => {
  it("looks for every secret lib/health.ts requires, and the others that must stay on the server", () => {
    expect(requiredSecretNames()).toEqual(Object.values(REQUIRED_CONFIG).flat());
    expect(secretNames()).toEqual(
      expect.arrayContaining([...Object.values(REQUIRED_CONFIG).flat(), "CLAIM_TOKEN_HASH"]),
    );
  });

  it("finds the shapes of the keys Bedrock uses", () => {
    expect(findSecrets(`const key = "sk-ant-api03-${"a".repeat(40)}";`)).toEqual(["Anthropic API key"]);
    // Made up here: the scan of the repository would find it otherwise, as it should.
    const url = ["postgres://user", "hunter2@db.example.com/bedrock"].join(":");
    expect(findSecrets(url)).toEqual(["database URL with a password"]);
    expect(findSecrets(`-----BEGIN RSA ${"PRIVATE"} KEY-----`)).toEqual(["private key"]);
    expect(findSecrets(`token ak-${"A1b2".repeat(6)}`)).toEqual(["Modal token"]);
  });

  it("lets a local or CI database through, and ordinary words", () => {
    expect(findSecrets("postgres://bedrock:bedrock@localhost:5432/bedrock")).toEqual([]);
    expect(findSecrets("postgres://postgres:postgres@127.0.0.1:5432/x")).toEqual([]);
    expect(findSecrets("ANTHROPIC_API_KEY is set in Vercel, as-is and ask-ant.")).toEqual([]);
  });

  it("leaves out a line that says its value is made up, and only that line", () => {
    const url = ["postgres://u", "p@example.com/db"].join(":");
    const marked = `const fake = "${url}"; // secret-check: made up`;
    const plain = `const real = "${url}";`;
    expect(findSecrets(withoutMadeUp([marked, plain].join("\n")))).toEqual(["database URL with a password"]);
    expect(findSecrets(withoutMadeUp(marked))).toEqual([]);
  });

  it("names a secret found by its value, never the value", () => {
    const values = secretValues({ CRON_SECRET: "a-long-cron-secret", AUTH_PEPPER: "short" }, [
      "CRON_SECRET",
      "AUTH_PEPPER",
    ]);
    // Too short a value is not looked for: it could match by chance.
    expect(values.map(([name]) => name)).toEqual(["CRON_SECRET"]);
    const hits = findSecrets("window.x = 'a-long-cron-secret'", values);
    expect(hits).toEqual(["the value of CRON_SECRET"]);
    expect(hits.join(" ")).not.toContain("a-long-cron-secret");
  });

  it("scans what the build sends to the browser, and leaves Pyodide's own files alone", () => {
    const root = mkdtempSync(join(tmpdir(), "secrets-"));
    for (const [dir, file] of [
      [".next/static/chunks", "page.js"],
      [".next/server/app", "index.html"],
      [".next/server/app", "route.js"],
      ["public/workers", "python.js"],
      ["public/pyodide", "pyodide.js"],
    ]) {
      mkdirSync(join(root, dir), { recursive: true });
      writeFileSync(join(root, dir, file), "");
    }
    const found = clientAssets(root).map((f: string) => f.slice(root.length + 1));
    expect(found.sort()).toEqual([
      ".next/server/app/index.html",
      ".next/static/chunks/page.js",
      "public/workers/python.js",
    ]);
  });
});

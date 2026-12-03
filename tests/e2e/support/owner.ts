import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import postgres from "postgres";

/** The owner's signed-in browser state, saved by auth.setup.ts. */
export const OWNER_STATE = "tests/e2e/.auth/owner.json";
const PASSPHRASE_FILE = "tests/e2e/.auth/passphrase.txt";

/**
 * The one-time claim code for test runs. The server under test must have
 * CLAIM_TOKEN_HASH set to its SHA-256 (CI sets both).
 */
export const CLAIM_CODE = process.env.E2E_CLAIM_CODE ?? "ci-claim-code";

export function savePassphrase(passphrase: string) {
  mkdirSync(dirname(PASSPHRASE_FILE), { recursive: true });
  writeFileSync(PASSPHRASE_FILE, passphrase, { mode: 0o600 });
}

export function ownerPassphrase(): string {
  return readFileSync(PASSPHRASE_FILE, "utf8");
}

/**
 * A database client for test bookkeeping. Refuses anything but a database
 * on this machine, so a test can never touch a real one.
 */
export function testDatabase() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL must point at the local test database");
  const host = new URL(url).hostname;
  if (!["localhost", "127.0.0.1", "::1"].includes(host)) {
    throw new Error("End-to-end tests only ever reset a local database");
  }
  return postgres(url, { max: 1, onnotice: () => {} });
}

/** Empties the account, sessions, throttling, all practice and every capstone, so Bedrock can be claimed afresh. */
export async function resetAccount() {
  const sql = testDatabase();
  try {
    await sql`truncate users, sessions, auth_attempts, concept_state, lesson_progress, practice_sets, learn_decisions, capstone_submissions cascade`;
  } finally {
    await sql.end();
  }
}

/** Forgets all learning, keeping the account and its sessions: Bedrock as a new learner meets it. */
export async function resetLearning() {
  const sql = testDatabase();
  try {
    await sql`truncate concept_state, lesson_progress, practice_sets, learn_decisions, capstone_submissions cascade`;
  } finally {
    await sql.end();
  }
}

/** A made-up client address, so throttling tests never share a network. */
export function fakeAddress(seed: string) {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return `198.51.${(hash >>> 8) % 256}.${hash % 256}`;
}

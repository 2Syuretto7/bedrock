/**
 * Database access for sign-in: the account, sessions and throttling.
 */
import { and, eq, lt, ne } from "drizzle-orm";
import { authAttempts, sessions, users } from "@/db/schema";
import { db } from "@/lib/db";
import { afterFailure, lockRemainingMs, type ThrottleState } from "@/engine/auth/throttle";
import { hashSessionToken, isWellFormedToken, newSessionToken } from "./crypto";

/** Sessions last 90 days from the last visit. */
export const SESSION_TTL_MS = 90 * 24 * 60 * 60_000;
/** A visit renews the session at most this often, to keep writes rare. */
export const SESSION_RENEW_AFTER_MS = 60 * 60_000;

export const OWNER_ID = 1;

export type Account = { id: number; passphraseHash: string };

export async function getAccount(): Promise<Account | null> {
  const [row] = await db()
    .select({ id: users.id, passphraseHash: users.passphraseHash })
    .from(users)
    .where(eq(users.id, OWNER_ID))
    .limit(1);
  return row ?? null;
}

/**
 * Creates the single account. False if it already exists: claiming closes
 * for good once the first one succeeds, even under a race.
 */
export async function createAccount(passphraseHash: string): Promise<boolean> {
  const rows = await db()
    .insert(users)
    .values({ id: OWNER_ID, passphraseHash })
    .onConflictDoNothing()
    .returning({ id: users.id });
  return rows.length === 1;
}

export type NewSession = { id: string; token: string; expiresAt: Date };

export async function createSession(
  userId: number,
  deviceLabel: string,
  now: Date = new Date(),
): Promise<NewSession> {
  const token = newSessionToken();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
  // Housekeeping: drop sessions that have run out.
  await db().delete(sessions).where(lt(sessions.expiresAt, now));
  const [row] = await db()
    .insert(sessions)
    .values({
      tokenHash: hashSessionToken(token),
      userId,
      deviceLabel,
      createdAt: now,
      lastSeenAt: now,
      expiresAt,
    })
    .returning({ id: sessions.id });
  return { id: row.id, token, expiresAt };
}

export type ValidSession = {
  id: string;
  userId: number;
  expiresAt: Date;
  /** True when this visit pushed the expiry back, so the cookie needs refreshing. */
  renewed: boolean;
};

export async function validateSession(
  token: string | undefined,
  now: Date = new Date(),
): Promise<ValidSession | null> {
  if (!isWellFormedToken(token)) return null;
  const [row] = await db()
    .select()
    .from(sessions)
    .where(eq(sessions.tokenHash, hashSessionToken(token)))
    .limit(1);
  if (!row) return null;
  if (row.expiresAt.getTime() <= now.getTime()) {
    await db().delete(sessions).where(eq(sessions.id, row.id));
    return null;
  }
  if (now.getTime() - row.lastSeenAt.getTime() >= SESSION_RENEW_AFTER_MS) {
    const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
    await db()
      .update(sessions)
      .set({ lastSeenAt: now, expiresAt })
      .where(eq(sessions.id, row.id));
    return { id: row.id, userId: row.userId, expiresAt, renewed: true };
  }
  return { id: row.id, userId: row.userId, expiresAt: row.expiresAt, renewed: false };
}

export async function deleteSessionByToken(token: string | undefined): Promise<void> {
  if (!isWellFormedToken(token)) return;
  await db().delete(sessions).where(eq(sessions.tokenHash, hashSessionToken(token)));
}

export async function deleteAllSessions(userId: number): Promise<void> {
  await db().delete(sessions).where(eq(sessions.userId, userId));
}

export async function deleteOtherSessions(userId: number, keepId: string): Promise<number> {
  const rows = await db()
    .delete(sessions)
    .where(and(eq(sessions.userId, userId), ne(sessions.id, keepId)))
    .returning({ id: sessions.id });
  return rows.length;
}

export type DeviceSession = {
  id: string;
  deviceLabel: string;
  createdAt: Date;
  lastSeenAt: Date;
};

export async function listSessions(userId: number): Promise<DeviceSession[]> {
  return db()
    .select({
      id: sessions.id,
      deviceLabel: sessions.deviceLabel,
      createdAt: sessions.createdAt,
      lastSeenAt: sessions.lastSeenAt,
    })
    .from(sessions)
    .where(eq(sessions.userId, userId))
    .orderBy(sessions.lastSeenAt);
}

/** Replaces the passphrase hash and signs out every other device, together. */
export async function replacePassphrase(
  userId: number,
  passphraseHash: string,
  keepSessionId: string,
): Promise<void> {
  await db().transaction(async (tx) => {
    await tx
      .update(users)
      .set({ passphraseHash, passphraseChangedAt: new Date() })
      .where(eq(users.id, userId));
    await tx
      .delete(sessions)
      .where(and(eq(sessions.userId, userId), ne(sessions.id, keepSessionId)));
  });
}

async function readThrottle(networkHash: string): Promise<ThrottleState | null> {
  const [row] = await db()
    .select()
    .from(authAttempts)
    .where(eq(authAttempts.networkHash, networkHash))
    .limit(1);
  return row ?? null;
}

/** Milliseconds this network must still wait, or 0. */
export async function throttleWaitMs(networkHash: string, now: Date = new Date()): Promise<number> {
  return lockRemainingMs(await readThrottle(networkHash), now);
}

/** Records a failed attempt and returns the new lock, in milliseconds (0 if none). */
export async function recordFailure(networkHash: string, now: Date = new Date()): Promise<number> {
  return db().transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(authAttempts)
      .where(eq(authAttempts.networkHash, networkHash))
      .for("update");
    const next = afterFailure(row ?? null, now);
    await tx
      .insert(authAttempts)
      .values({ networkHash, ...next })
      .onConflictDoUpdate({ target: authAttempts.networkHash, set: next });
    return lockRemainingMs(next, now);
  });
}

export async function clearFailures(networkHash: string): Promise<void> {
  await db().delete(authAttempts).where(eq(authAttempts.networkHash, networkHash));
}

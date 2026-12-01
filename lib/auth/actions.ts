"use server";

/**
 * Sign-in server actions. Each one checks what it needs itself: the proxy
 * is a first line, never the only one.
 *
 * A passphrase is read from the form, normalised, hashed or verified, and
 * dropped. It is never logged, stored or returned, and no error message
 * includes it.
 */
import { refresh } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { deviceLabel } from "@/engine/auth/device";
import { clientAddress, networkOf } from "@/engine/auth/network";
import { safeNextPath } from "@/engine/auth/next-path";
import {
  checkPassphrase,
  MAX_PASSPHRASE_LENGTH,
  normalisePassphrase,
} from "@/engine/auth/passphrase";
import { formatWait } from "@/engine/auth/throttle";
import {
  claimCodeMatches,
  hashPassphrase,
  networkFingerprint,
  verifyPassphrase,
} from "./crypto";
import { pepper, requireSession, SESSION_COOKIE, sessionCookie, sessionToken } from "./session";
import {
  clearFailures,
  createAccount,
  createSession,
  deleteAllSessions,
  deleteOtherSessions,
  deleteSessionByToken,
  getAccount,
  OWNER_ID,
  recordFailure,
  replacePassphrase,
  throttleWaitMs,
} from "./store";

export type FormState = {
  error?: string;
  notice?: string;
  /** For the claim form: the account exists, so offer sign-in instead. */
  claimed?: boolean;
};

const NO_MATCH = "That passphrase did not match.";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

async function requestNetwork(): Promise<string> {
  return networkFingerprint(networkOf(clientAddress(await headers())), pepper());
}

function lockedMessage(waitMs: number): string {
  return `Too many attempts from this network. Try again in ${formatWait(waitMs)}.`;
}

async function startSession(): Promise<void> {
  const agent = (await headers()).get("user-agent");
  const session = await createSession(OWNER_ID, deviceLabel(agent));
  (await cookies()).set(sessionCookie(session.token, session.expiresAt));
}

/** A wrong answer: count it, and say so, with the wait if one now applies. */
async function failure(network: string, message: string): Promise<FormState> {
  const lockMs = await recordFailure(network);
  return { error: lockMs > 0 ? `${message} ${lockedMessage(lockMs)}` : message };
}

export async function signIn(_previous: FormState, formData: FormData): Promise<FormState> {
  const passphrase = normalisePassphrase(field(formData, "passphrase"));
  if (!passphrase) return { error: "Enter your passphrase." };

  const network = await requestNetwork();
  const waitMs = await throttleWaitMs(network);
  if (waitMs > 0) return { error: lockedMessage(waitMs) };

  const account = await getAccount();
  if (!account) {
    return { error: "Bedrock has no owner yet. Open your claim link to create your passphrase." };
  }
  if (passphrase.length > MAX_PASSPHRASE_LENGTH) return failure(network, NO_MATCH);
  if (!(await verifyPassphrase(account.passphraseHash, passphrase, pepper()))) {
    return failure(network, NO_MATCH);
  }

  await clearFailures(network);
  await startSession();
  redirect(safeNextPath(field(formData, "next")));
}

export async function claim(_previous: FormState, formData: FormData): Promise<FormState> {
  const code = field(formData, "code").trim();
  if (!code) return { error: "This page needs the claim link you were sent." };

  const network = await requestNetwork();
  const waitMs = await throttleWaitMs(network);
  if (waitMs > 0) return { error: lockedMessage(waitMs) };

  if (!claimCodeMatches(code, process.env.CLAIM_TOKEN_HASH?.trim())) {
    return failure(network, "This claim link is not valid.");
  }
  if (await getAccount()) {
    return { error: "Bedrock already has its owner. Sign in instead.", claimed: true };
  }

  const verdict = checkPassphrase(field(formData, "passphrase"));
  if (!verdict.ok) return { error: verdict.reason };
  if (field(formData, "saved") !== "on") {
    return { error: "Save your passphrase first, then tick the box to confirm." };
  }

  const passphrase = normalisePassphrase(field(formData, "passphrase"));
  const created = await createAccount(await hashPassphrase(passphrase, pepper()));
  if (!created) {
    return { error: "Bedrock already has its owner. Sign in instead.", claimed: true };
  }

  await clearFailures(network);
  await startSession();
  redirect("/");
}

export async function signOut(): Promise<void> {
  await deleteSessionByToken(await sessionToken());
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/sign-in");
}

export async function signOutEverywhere(): Promise<void> {
  const session = await requireSession();
  await deleteAllSessions(session.userId);
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/sign-in");
}

/** Used with useActionState, which passes the previous state and the form. */
export async function signOutOtherDevices(): Promise<FormState> {
  const session = await requireSession();
  const count = await deleteOtherSessions(session.userId, session.id);
  refresh();
  return {
    notice:
      count === 0
        ? "No other devices were signed in."
        : `Signed out ${count} other device${count === 1 ? "" : "s"}.`,
  };
}

export async function changePassphrase(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const current = normalisePassphrase(field(formData, "current"));
  if (!current) return { error: "Enter your current passphrase." };

  const network = await requestNetwork();
  const waitMs = await throttleWaitMs(network);
  if (waitMs > 0) return { error: lockedMessage(waitMs) };

  const account = await getAccount();
  if (
    !account ||
    current.length > MAX_PASSPHRASE_LENGTH ||
    !(await verifyPassphrase(account.passphraseHash, current, pepper()))
  ) {
    return failure(network, "Your current passphrase did not match.");
  }
  await clearFailures(network);

  const verdict = checkPassphrase(field(formData, "passphrase"));
  if (!verdict.ok) return { error: verdict.reason };
  if (field(formData, "saved") !== "on") {
    return { error: "Save your new passphrase first, then tick the box to confirm." };
  }

  const next = normalisePassphrase(field(formData, "passphrase"));
  await replacePassphrase(account.id, await hashPassphrase(next, pepper()), session.id);
  refresh();
  return { notice: "Passphrase changed. Every other device is now signed out." };
}

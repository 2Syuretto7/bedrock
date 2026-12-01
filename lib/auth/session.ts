/**
 * The session cookie, and the signed-in session for server components and
 * server actions.
 *
 * The cookie holds a random 256-bit token; the database holds only its
 * hash. `__Host-` pins the cookie to this exact host over HTTPS, with no
 * Domain attribute and Path=/.
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { validateSession, type ValidSession } from "./store";

export const SESSION_COOKIE = "__Host-bedrock-session";

export function sessionCookie(token: string, expiresAt: Date) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: true,
    sameSite: "lax" as const,
    path: "/",
    expires: expiresAt,
  };
}

export function pepper(): string {
  const value = process.env.AUTH_PEPPER;
  if (!value) throw new Error("AUTH_PEPPER is not set");
  return value;
}

export async function sessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function currentSession(): Promise<ValidSession | null> {
  return validateSession(await sessionToken());
}

/** For server actions and pages that must never run signed out. */
export async function requireSession(): Promise<ValidSession> {
  const session = await currentSession();
  if (!session) redirect("/sign-in");
  return session;
}

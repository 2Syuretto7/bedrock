import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionCookie } from "@/lib/auth/session";
import { validateSession } from "@/lib/auth/store";

/**
 * Every page needs a signed-in session, except signing in and claiming.
 *
 * The proxy checks the session against the database on each request and
 * renews the cookie when the session is extended. Server actions check
 * again themselves, so a change to the matcher can never open one up.
 */
const PUBLIC_PAGES = new Set(["/sign-in", "/claim"]);

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  let session;
  try {
    session = token ? await validateSession(token) : null;
  } catch {
    return new NextResponse("Bedrock cannot reach its database right now. Try again in a minute.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  if (PUBLIC_PAGES.has(pathname)) {
    if (session && pathname === "/sign-in") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (!session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Sign in first." }, { status: 401 });
    }
    const url = new URL("/sign-in", request.url);
    if (pathname !== "/") url.searchParams.set("next", `${pathname}${search}`);
    const response = NextResponse.redirect(url);
    if (token) response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  const response = NextResponse.next();
  if (session.renewed && token) {
    response.cookies.set(sessionCookie(token, session.expiresAt));
  }
  return response;
}

export const config = {
  matcher: [
    // Everything except static files, the public health check, scheduled
    // jobs (which carry their own secret), the Python and TypeScript runtimes and icons.
    "/((?!_next/static|_next/image|api/health|api/cron|pyodide/|typescript/|workers/|icon\\.svg|apple-icon\\.png|favicon\\.ico|manifest\\.webmanifest|robots\\.txt).*)",
  ],
};

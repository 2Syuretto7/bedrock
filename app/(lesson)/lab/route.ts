import { nextStep } from "@/lib/next-step";

/**
 * The Lab opens the lesson the Learn button would: the one in progress, or
 * the next in the plan. The proxy has already checked the session. The
 * redirect is relative, so it stays on whichever host the request came to.
 */
export async function GET() {
  const next = await nextStep();
  return new Response(null, {
    status: 307,
    headers: { Location: next.href, "Cache-Control": "no-store" },
  });
}

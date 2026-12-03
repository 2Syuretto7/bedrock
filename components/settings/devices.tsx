import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { signOut, signOutEverywhere } from "@/lib/auth/actions";
import { requireSession } from "@/lib/auth/session";
import { liveSessionCount } from "@/lib/auth/store";

/** How many devices are signed in, and the two ways out, as in Axiom. */
export async function Devices() {
  // Per request, never prerendered: it reads the session and the clock.
  await connection();
  const session = await requireSession();
  const n = await liveSessionCount(session.userId);
  return (
    <>
      <p className="text-body text-ink-secondary" data-testid="devices">
        Signed in on {n} {n === 1 ? "device" : "devices"}.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <form action={signOut}>
          <Button type="submit" variant="secondary">
            Sign out
          </Button>
        </form>
        <form action={signOutEverywhere}>
          <Button type="submit" variant="secondary">
            Sign out everywhere
          </Button>
        </form>
      </div>
    </>
  );
}

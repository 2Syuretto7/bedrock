import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { SignOutIcon } from "@/components/ui/icons";
import { signOut, signOutEverywhere } from "@/lib/auth/actions";
import { requireSession } from "@/lib/auth/session";
import { listSessions } from "@/lib/auth/store";
import { SignOutOthers } from "./sign-out-others";

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** Signed-in devices, newest visit first, with this one marked. */
export async function Devices() {
  // Per request, never prerendered: it reads the session and the clock.
  await connection();
  const session = await requireSession();
  const devices = (await listSessions(session.userId)).reverse();
  const others = devices.filter((device) => device.id !== session.id).length;

  return (
    <div className="flex flex-col gap-6">
      <ul className="divide-y divide-hairline border-y border-hairline" data-testid="devices">
        {devices.map((device) => (
          <li key={device.id} className="flex flex-col gap-1 py-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <span className="text-body text-ink">{device.deviceLabel}</span>
              {device.id === session.id ? (
                <span className="inline-flex h-5 items-center border border-tag px-1.5 font-mono text-mono-label text-ink-secondary uppercase">
                  This device
                </span>
              ) : null}
            </div>
            <p className="font-mono text-mono-label text-ink-faint uppercase">
              Signed in {dateTime.format(device.createdAt)} · last seen {dateTime.format(device.lastSeenAt)}
            </p>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-start gap-3">
        <SignOutOthers others={others} />
        <form action={signOut}>
          <Button type="submit" variant="ghost" icon={<SignOutIcon size={16} />}>
            Sign out of this device
          </Button>
        </form>
        <form action={signOutEverywhere}>
          <Button type="submit" variant="ghost">
            Sign out everywhere
          </Button>
        </form>
      </div>
    </div>
  );
}

export function DevicesFallback() {
  return (
    <div aria-busy="true" className="h-32 border-y border-hairline">
      <span className="sr-only">Loading signed-in devices</span>
    </div>
  );
}

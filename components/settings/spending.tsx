import { connection } from "next/server";
import { StatusTag } from "@/components/ui/status-tag";
import { hasAi } from "@/lib/ai/client";
import { PURPOSE_LABELS } from "@/lib/ai/models";
import { spendByPurpose, spentThisMonth } from "@/lib/ai/usage";

/** The monthly cap on cloud runs, in US dollars. The tutor has none: Arnav removed it. */
export const CAPS = { cloud: 10 } as const;

const usd = (n: number) => `USD ${n.toFixed(2)}`;

/**
 * This month's AI spending and what it went on, as Axiom shows it. Unlike
 * Axiom, the tutor has no cap, so there is no meter and nothing ever stops
 * it; the month is a calendar month in UTC, as Anthropic bills.
 */
export async function AiSpending() {
  // Per request, never prerendered: it reads this month's spending.
  await connection();
  const now = new Date();
  const [spent, byPurpose] = await Promise.all([spentThisMonth(now), spendByPurpose(now)]);
  return (
    <div className="space-y-5" data-testid="ai-spending">
      <p className="text-body text-ink">{usd(spent)} this month. There is no cap.</p>
      <div className="flex flex-wrap items-center gap-3">
        <StatusTag status="idle">No cap</StatusTag>
        <p className="text-small text-ink-secondary">
          Nothing stops the tutor, grading or fresh questions, however much they are used.
        </p>
      </div>
      {byPurpose.length > 0 ? (
        <ul className="divide-y divide-hairline border-y border-hairline" aria-label="Spending by job">
          {byPurpose.map((r) => (
            <li key={r.purpose} className="flex items-baseline justify-between gap-4 py-2.5">
              <span className="text-body text-ink">{PURPOSE_LABELS[r.purpose] ?? r.purpose}</span>
              <span className="font-mono text-mono text-ink-secondary">
                {r.calls} {r.calls === 1 ? "call" : "calls"} · {usd(r.usd)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {hasAi() ? null : (
        <p className="text-small text-ink-faint">
          The Anthropic API key is not set yet. AI features turn on once it is.
        </p>
      )}
    </div>
  );
}

/**
 * Cloud runs on GPUs, against their monthly cap, in Axiom's spending
 * layout: the month's spend, a meter to the cap and a tag saying how it
 * stands. No lesson runs in the cloud yet, so nothing has been spent.
 */
export function CloudSpending() {
  const spent = 0;
  const fraction = Math.min(1, spent / CAPS.cloud);
  return (
    <div className="space-y-5" data-testid="cloud-spending">
      <p className="text-body text-ink">
        {usd(spent)} this month, of a USD {CAPS.cloud} hard cap.
      </p>
      <div
        role="meter"
        aria-label="Cloud spending this month"
        aria-valuemin={0}
        aria-valuemax={CAPS.cloud}
        aria-valuenow={spent}
        aria-valuetext={`${usd(spent)} of USD ${CAPS.cloud}`}
        className="h-0.5 w-full bg-hairline"
      >
        <div className="h-full bg-ink" style={{ width: `${fraction * 100}%` }} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <StatusTag status="idle">Under the cap</StatusTag>
        <p className="text-small text-ink-secondary">Well within the monthly cap.</p>
      </div>
      <p className="text-small text-ink-faint">
        No cloud runs yet. They start with the first lessons that need a GPU, and each stops itself when it finishes.
      </p>
    </div>
  );
}

export function SpendingFallback() {
  return <p className="text-body text-ink-faint">Adding up this month…</p>;
}

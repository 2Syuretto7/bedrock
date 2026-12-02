import { connection } from "next/server";
import { StatusTag } from "@/components/ui/status-tag";
import { spentThisMonth } from "@/lib/ai/usage";

/** The monthly cap on cloud runs, in US dollars. The tutor has none: Arnav removed it. */
export const CAPS = { cloud: 10 } as const;

const usd = (amount: number) => (amount > 0 && amount < 0.01 ? "under US$0.01" : `US$${amount.toFixed(2)}`);

/**
 * What Bedrock spends, as Axiom shows its AI spending. The tutor has no cap,
 * so nothing ever stops it; Settings shows what it has spent this month
 * (UTC, as Anthropic bills) so the cost is never a surprise.
 */
export async function Spending() {
  // Per request, never prerendered: it reads this month's spending.
  await connection();
  const spent = await spentThisMonth();

  return (
    <div className="flex flex-col gap-5">
      <ul className="divide-y divide-hairline border-y border-hairline" aria-label="Monthly caps">
        <li className="flex items-baseline justify-between gap-4 py-2.5">
          <span className="text-body text-ink">AI: the tutor</span>
          <span className="font-mono text-mono-label text-ink-secondary uppercase">No cap</span>
        </li>
        <li className="flex items-baseline justify-between gap-4 py-2.5">
          <span className="text-body text-ink">Cloud runs on GPUs</span>
          <span className="font-mono text-mono-label text-ink-secondary uppercase">US${CAPS.cloud} a month</span>
        </li>
      </ul>
      {/* As in Axiom, a quiet tag says how spending stands; with no cap, it is what the tutor has spent. */}
      <div className="flex flex-wrap items-center gap-3" data-testid="ai-spent">
        <StatusTag status="idle">{spent > 0 ? `${usd(spent)} spent` : "Nothing spent"}</StatusTag>
        <p className="text-small text-ink-secondary">By the tutor this month. Nothing stops it: there is no cap.</p>
      </div>
    </div>
  );
}

export function SpendingFallback() {
  return (
    <div aria-busy="true" className="h-28 border-y border-hairline">
      <span className="sr-only">Loading spending</span>
    </div>
  );
}

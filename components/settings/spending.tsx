import { StatusTag } from "@/components/ui/status-tag";

/** The monthly caps from the plan, in US dollars. */
export const CAPS = { ai: 20, cloud: 10 } as const;

/**
 * Spending against the monthly caps, as Axiom shows its AI spending. Nothing
 * in Bedrock spends money until the tutor and cloud runs go live in phase 4,
 * so for now this shows the caps and says so; the ledger fills it in then.
 */
export function Spending() {
  return (
    <div className="flex flex-col gap-5">
      <ul className="divide-y divide-hairline border-y border-hairline" aria-label="Monthly caps">
        <li className="flex items-baseline justify-between gap-4 py-2.5">
          <span className="text-body text-ink">AI: the tutor and grading</span>
          <span className="font-mono text-mono-label text-ink-secondary uppercase">US${CAPS.ai} a month</span>
        </li>
        <li className="flex items-baseline justify-between gap-4 py-2.5">
          <span className="text-body text-ink">Cloud runs on GPUs</span>
          <span className="font-mono text-mono-label text-ink-secondary uppercase">US${CAPS.cloud} a month</span>
        </li>
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <StatusTag status="idle">Nothing spent</StatusTag>
        <p className="text-small text-ink-secondary">
          Spending starts once the tutor and cloud runs are live.
        </p>
      </div>
    </div>
  );
}

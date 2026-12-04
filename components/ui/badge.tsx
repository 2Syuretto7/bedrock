import type { ReactNode } from "react";

/**
 * Square badges, as in Axiom. Neutral for facts, strong for an achievement
 * such as mastery. 28 px tall, 0 8 px padding.
 */
type Tone = "neutral" | "strong";

const tones: Record<Tone, string> = {
  neutral: "bg-hairline text-ink",
  strong: "bg-success-fill text-success-ink",
};

export function Badge({ tone = "neutral", icon, children }: { tone?: Tone; icon?: ReactNode; children: ReactNode }) {
  return (
    <span
      data-part="badge"
      className={`inline-flex h-7 items-center gap-1.5 rounded-app px-2 text-small font-medium ${tones[tone]}`}
    >
      {icon}
      {children}
    </span>
  );
}

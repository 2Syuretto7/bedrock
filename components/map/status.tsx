import type { ComponentType } from "react";
import { ArrowRightIcon, BookIcon, CheckIcon, ClockIcon, LockIcon } from "@/components/ui/icons";
import { STATUS_LABEL, STATUS_SHORT, type ConceptStatus } from "@/lib/map";

/** Each status has an icon and a word as well as a colour, never colour alone. As in Axiom. */
const STATUS_LOOK: Record<ConceptStatus, { icon: ComponentType<{ size?: number; className?: string }>; text: string }> =
  {
    mastered: { icon: CheckIcon, text: "text-success" },
    practised: { icon: CheckIcon, text: "text-ink" },
    review: { icon: ClockIcon, text: "text-warning" },
    learnt: { icon: BookIcon, text: "text-ink" },
    started: { icon: BookIcon, text: "text-link" },
    next: { icon: ArrowRightIcon, text: "text-ink" },
    locked: { icon: LockIcon, text: "text-ink-faint" },
  };

/** Where the learner stands with an idea, in mono capitals: the Map's rows and an idea's own page. */
export function StatusLabel({
  status,
  short,
  className = "",
}: {
  status: ConceptStatus;
  short?: boolean;
  className?: string;
}) {
  const look = STATUS_LOOK[status];
  const Icon = look.icon;
  return (
    <span
      data-part="status-label"
      className={`inline-flex items-center gap-1.5 font-mono text-mono-label uppercase ${look.text} ${className}`.trim()}
    >
      <Icon size={14} className="size-3.5 shrink-0" />
      {short ? STATUS_SHORT[status] : STATUS_LABEL[status]}
    </span>
  );
}

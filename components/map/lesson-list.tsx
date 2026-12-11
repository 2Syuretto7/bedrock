import Link from "next/link";
import type { MapStatus } from "@/lib/map-status";
import { StatusLabel } from "./status";

export type MapRow = {
  id: string;
  title: string;
  /** Its subject, in a word, from tablet width up. */
  subject: string;
  /** Where the learner stands with it. */
  status: MapStatus;
};

/**
 * A module's lessons as a plain list, in the order they are taught, laid
 * out as Axiom's Map lists its ideas: each row numbered, its title, its
 * subject, and where the learner stands with it, the whole row opening the
 * lesson. The Map shows lessons alone, never ideas, as Arnav set.
 */
export function LessonList({ rows }: { rows: MapRow[] }) {
  return (
    <ol data-testid="lesson-list" className="border-t border-hairline">
      {rows.map((row, index) => (
        <li key={row.id} className="border-b border-hairline">
          <Link
            href={`/lessons/${row.id}`}
            // A lesson is a heavy page: it loads when opened, never ahead from the Map (tests/e2e/budgets.spec.ts).
            prefetch={false}
            data-lesson={row.id}
            className="-mx-3 flex min-h-14 items-center gap-4 px-3 py-3 hover:bg-raised"
          >
            <span aria-hidden="true" className="w-6 shrink-0 font-mono text-mono-label text-ink-faint tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 text-body text-ink">{row.title}</span>
            <span className="hidden w-28 shrink-0 text-small text-ink-faint sm:block">{row.subject}</span>
            <StatusLabel status={row.status} short className="w-28 shrink-0" />
          </Link>
        </li>
      ))}
    </ol>
  );
}

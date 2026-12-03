import Link from "next/link";
import type { MapConcept } from "@/lib/map";
import { StatusLabel } from "./status";

/**
 * A module's ideas as a plain list, in the order they are taught, as in
 * Axiom: each idea, its subject, and where the learner stands with it. A
 * whole row opens the idea's own page, which says what it needs and what it
 * opens up.
 */
export function ConceptList({ concepts }: { concepts: MapConcept[] }) {
  return (
    <ol data-testid="concept-list" className="border-t border-hairline">
      {concepts.map((concept, index) => (
        <li key={concept.id} className="border-b border-hairline">
          <Link
            href={`/map/${concept.id}`}
            data-concept={concept.id}
            className="-mx-3 flex min-h-14 items-center gap-4 px-3 py-3 hover:bg-raised"
          >
            <span aria-hidden="true" className="w-6 shrink-0 font-mono text-mono-label text-ink-faint tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 text-body text-ink">{concept.title}</span>
            <span className="hidden w-28 shrink-0 text-small text-ink-faint sm:block">{concept.subject}</span>
            <StatusLabel status={concept.status} short className="w-28 shrink-0" />
          </Link>
        </li>
      ))}
    </ol>
  );
}

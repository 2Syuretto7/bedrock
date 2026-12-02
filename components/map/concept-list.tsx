import Link from "next/link";
import type { MapConcept } from "@/lib/map";
import { ConceptState } from "./concept-state";

/**
 * A module's ideas as a plain list, in the order they are taught, as in
 * Axiom: each idea, its subject, and where the learner stands with it. A
 * whole row opens the idea's own page, which says what it builds on and
 * what it opens the way to.
 */
export function ConceptList({ concepts }: { concepts: MapConcept[] }) {
  return (
    <ol data-testid="concept-list" className="border-t border-hairline">
      {concepts.map((concept, index) => (
        <li key={concept.id} className="border-b border-hairline">
          <Link
            href={`/map/${concept.id}`}
            data-concept={concept.id}
            className="-mx-3 flex min-h-14 items-center gap-4 px-3 py-3 transition-colors duration-150 ease-standard hover:bg-raised"
          >
            <span aria-hidden="true" className="w-6 shrink-0 font-mono text-mono-label text-ink-faint tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 text-body text-ink">{concept.title}</span>
            <span className="hidden w-28 shrink-0 text-small text-ink-faint sm:block lg:w-44">{concept.subject}</span>
            <ConceptState status={concept.status} />
          </Link>
        </li>
      ))}
    </ol>
  );
}

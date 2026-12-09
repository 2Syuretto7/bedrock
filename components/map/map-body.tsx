import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/ui/eyebrow";
import { CheckIcon } from "@/components/ui/icons";
import { mapModules, STATUS_MEANING, type MapModule } from "@/lib/map";
import { standing } from "@/lib/learn/standing";
import { ConceptList } from "./concept-list";
import { StatusLabel } from "./status";

/** How a module's lessons stand, for its eyebrow: "3 lessons · 2 complete · 1 mastered". */
function lessonsLine(lessons: MapModule["lessons"]): string {
  const complete = lessons.filter((l) => l.state === "complete").length;
  const mastered = lessons.filter((l) => l.state === "mastered").length;
  return [
    `${lessons.length} ${lessons.length === 1 ? "lesson" : "lessons"}`,
    ...(complete > 0 ? [`${complete} complete`] : []),
    ...(mastered > 0 ? [`${mastered} mastered`] : []),
  ].join(" · ");
}

/**
 * What each status on the Map means, in a line each, in the order an idea
 * moves through them. At the end of the Map, so the top of the page stays
 * as Axiom's is.
 */
function StatusKey() {
  return (
    <section aria-labelledby="map-key-title" className="mt-12" data-testid="map-key">
      <h2 id="map-key-title" className="text-section-title">
        What each status means
      </h2>
      <dl className="mt-6 grid max-w-reading grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-6 gap-y-3">
        {STATUS_MEANING.map(([status, meaning]) => (
          <div key={status} className="contents">
            <dt>
              <StatusLabel status={status} short />
            </dt>
            <dd className="text-small text-ink-secondary">{meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/**
 * Every module on the path, in the order Learn takes them, with its ideas.
 * As Axiom lists its batches, with how each module's lessons stand in its
 * eyebrow, and a mark once the module is mastered.
 */
export async function MapBody() {
  const modules = mapModules(await standing());
  const all = modules.flatMap((entry) => entry.concepts);
  // Mastered over time, even when a review has fallen due, as Axiom counts it.
  const mastered = all.filter((idea) => idea.mastered).length;

  return (
    <div data-testid="map">
      <div className="mt-4 flex flex-wrap gap-2" data-testid="map-totals">
        <Badge tone={mastered > 0 ? "strong" : "neutral"} icon={<CheckIcon />}>
          {mastered} of {all.length} mastered
        </Badge>
        <Badge>
          {modules.length} {modules.length === 1 ? "module" : "modules"}
        </Badge>
      </div>
      {modules.length === 0 ? (
        <p className="mt-10 max-w-measure text-body text-ink-secondary">
          The first ideas are still being written. The map fills in as they arrive.
        </p>
      ) : null}
      {modules.map(({ module, concepts, lessons, mastered: moduleDone }) => {
        const eyebrow = (
          <Eyebrow>
            {concepts.length} {concepts.length === 1 ? "idea" : "ideas"} ·{" "}
            <span data-testid="module-lessons">{lessonsLine(lessons)}</span>
          </Eyebrow>
        );
        return (
          <section key={module.id} aria-labelledby={`module-${module.id}`} className="mt-12" data-module={module.id}>
            {moduleDone ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {eyebrow}
                <StatusLabel status="mastered" />
              </div>
            ) : (
              eyebrow
            )}
            <h2 id={`module-${module.id}`} className="mt-2 text-section-title">
              {module.title}
            </h2>
            {module.summary ? (
              <p className="mt-2 max-w-measure text-small text-ink-secondary">{module.summary}</p>
            ) : null}
            <div className="mt-6 max-w-reading">
              <ConceptList concepts={concepts} />
            </div>
          </section>
        );
      })}
      <StatusKey />
    </div>
  );
}

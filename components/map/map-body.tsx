import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/ui/eyebrow";
import { CheckIcon } from "@/components/ui/icons";
import { mapModules } from "@/lib/map";
import { lessonProgress } from "@/lib/progress";
import { conceptMemories } from "@/lib/review";
import { ConceptList } from "./concept-list";

/** Every module written so far, in the order it is taught, with its ideas. As Axiom lists its batches. */
export async function MapBody() {
  const [progress, memories] = await Promise.all([lessonProgress(), conceptMemories()]);
  const modules = mapModules(progress, { memories, now: new Date() });
  const all = modules.flatMap((entry) => entry.concepts);
  // Due for review is still mastered, as Axiom counts it.
  const mastered = all.filter((idea) => idea.status === "mastered" || idea.status === "review").length;

  return (
    <div data-testid="map">
      <div className="mt-4 flex flex-wrap gap-2" data-testid="map-totals">
        <Badge tone={mastered > 0 ? "strong" : "neutral"} icon={<CheckIcon size={14} className="size-3.5" />}>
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
      {modules.map(({ module, concepts }) => (
        <section key={module.id} aria-labelledby={`module-${module.id}`} className="mt-12" data-module={module.id}>
          <Eyebrow>
            {concepts.length} {concepts.length === 1 ? "idea" : "ideas"}
          </Eyebrow>
          <h2 id={`module-${module.id}`} className="mt-2 text-section-title">
            {module.label} · {module.title}
          </h2>
          {module.summary ? <p className="mt-2 max-w-measure text-small text-ink-secondary">{module.summary}</p> : null}
          <div className="mt-6 max-w-reading">
            <ConceptList concepts={concepts} />
          </div>
        </section>
      ))}
    </div>
  );
}

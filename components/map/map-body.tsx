import { Eyebrow } from "@/components/ui/eyebrow";
import { PageSection } from "@/components/ui/page";
import { Tag } from "@/components/ui/status-tag";
import { mapModules, plannedModules } from "@/lib/map";
import { lessonProgress } from "@/lib/progress";
import { ConceptList } from "./concept-list";

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Every module written so far with its ideas, then the modules still to come. */
export async function MapBody() {
  const modules = mapModules(await lessonProgress());
  const ideas = modules.flatMap((entry) => entry.concepts);
  const learnt = ideas.filter((idea) => idea.status === "learnt").length;
  return (
    <div data-testid="map">
      <div className="flex flex-wrap gap-2 pb-10" data-testid="map-totals">
        <Tag>
          {learnt} of {ideas.length} learnt
        </Tag>
        <Tag>{count(modules.length, "module", "modules")} written</Tag>
      </div>
      {modules.map(({ module, concepts }) => {
        const lessons = module.lessons.filter((id) => concepts.some((idea) => idea.lessonId === id)).length;
        return (
          <PageSection key={module.id} id={`module-${module.id}`} title={`${module.label} · ${module.title}`}>
            <Eyebrow className="mb-4">
              {count(lessons, "lesson", "lessons")} · {count(concepts.length, "idea", "ideas")}
            </Eyebrow>
            <div className="max-w-reading">
              <ConceptList concepts={concepts} />
            </div>
          </PageSection>
        );
      })}
      <PageSection
        id="to-come"
        title="Still to come"
        description="The modules not yet written, track by track. Each fills in on the map as its lessons arrive."
      >
        <div className="flex max-w-reading flex-col gap-8">
          {plannedModules().map(({ track, modules: planned }) => (
            <div key={track.id} data-track={track.id}>
              <h3 className="text-body text-ink">
                {track.number} · {track.title}
              </h3>
              <p className="mt-1 text-small text-ink-secondary">{track.summary}</p>
              <ul aria-label={track.title} className="mt-3 border-t border-hairline">
                {planned.map((module) => (
                  <li key={module.id} className="flex items-center gap-3 border-b border-hairline py-2.5">
                    <Tag>{module.label}</Tag>
                    <span className="min-w-0 flex-1 text-small text-ink-secondary">{module.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </PageSection>
    </div>
  );
}

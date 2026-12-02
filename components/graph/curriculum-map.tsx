import Link from "next/link";
import { SEQUENCE, TRACKS } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import type { Module } from "@/content/types";
import { Eyebrow } from "@/components/ui/eyebrow";
import { PageSection } from "@/components/ui/page";
import { StatusTag, Tag } from "@/components/ui/status-tag";
import { lessonProgress, type LessonProgress } from "@/lib/progress";
import { chooseNext } from "@/lib/next-step";

/*
 * Every track and module, and the lessons written so far with where the
 * learner stands in each. Planned modules are written a batch at a time,
 * ahead of the learner. The interactive graph of concepts replaces this
 * list once the mastery engine can colour each node.
 */

function LessonState({ progress, next }: { progress: LessonProgress | undefined; next: boolean }) {
  if (progress?.state === "done") return <StatusTag status="passed">Done</StatusTag>;
  if (progress?.state === "started") return <StatusTag status="learning">In progress</StatusTag>;
  if (next) return <StatusTag status="due">Up next</StatusTag>;
  return <StatusTag status="idle">Not started</StatusTag>;
}

function ModuleRow({
  module,
  progress,
  nextHref,
}: {
  module: Module;
  progress: Record<string, LessonProgress> | null;
  nextHref: string | null;
}) {
  const lessons = module.lessons.filter((id) => Object.hasOwn(LESSONS, id));
  const written = lessons.length;
  return (
    <li data-module={module.id} className="border-b border-hairline py-4 last:border-b-0">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <Tag>{module.label}</Tag>
        <span className="text-body text-ink">{module.title}</span>
        <span className="ml-auto font-mono text-mono-label text-ink-faint uppercase">
          {written === 0 ? "Planned" : `${written} ${written === 1 ? "lesson" : "lessons"} written`}
        </span>
      </div>
      {written > 0 ? (
        <ol className="mt-3 flex flex-col">
          {lessons.map((id, index) => {
            const lesson = LESSONS[id];
            const early = !SEQUENCE.includes(id);
            return (
              <li
                key={id}
                data-lesson={id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-hairline py-2.5 pl-0 sm:pl-4"
              >
                <span className="w-6 font-mono text-mono-label text-ink-faint">{String(index + 1).padStart(2, "0")}</span>
                <Link href={`/lab/${id}`} className="min-w-0 flex-1 text-small text-ink underline-offset-4 hover:underline">
                  {lesson.title}
                </Link>
                <span className="font-mono text-mono-label text-ink-faint uppercase">
                  {early ? "Written early · " : ""}
                  {lesson.minutes} min
                </span>
                {progress ? <LessonState progress={progress[id]} next={nextHref === `/lab/${id}`} /> : null}
              </li>
            );
          })}
        </ol>
      ) : null}
    </li>
  );
}

/** The map, with the learner's progress on every written lesson. */
export async function CurriculumMap() {
  const progress = await lessonProgress();
  return <MapView progress={progress} nextHref={chooseNext(progress).href} />;
}

/** While progress loads: the same map without the states. */
export function CurriculumMapFallback() {
  return <MapView progress={null} nextHref={null} />;
}

function MapView({ progress, nextHref }: { progress: Record<string, LessonProgress> | null; nextHref: string | null }) {
  return (
    <div data-testid="curriculum-map" aria-busy={progress === null ? true : undefined}>
      {TRACKS.map((track) => {
        const modules = track.strands.flatMap((strand) => strand.modules);
        const written = modules.reduce((sum, module) => sum + module.lessons.length, 0);
        return (
          <PageSection
            key={track.id}
            id={`track-${track.id}`}
            title={`${track.number} · ${track.title}`}
            description={track.summary}
          >
            <Eyebrow className="mb-2">
              {modules.length} modules · about {track.hours} hours
              {written > 0 ? ` · ${written} ${written === 1 ? "lesson" : "lessons"} written` : ""}
            </Eyebrow>
            {track.strands.map((strand) => (
              <div key={strand.id} className="mt-4">
                {track.strands.length > 1 ? (
                  <h3 className="font-mono text-mono-section text-ink-faint uppercase">{strand.title}</h3>
                ) : null}
                <ol aria-label={strand.title} className="mt-1 flex flex-col">
                  {strand.modules.map((module) => (
                    <ModuleRow key={module.id} module={module} progress={progress} nextHref={nextHref} />
                  ))}
                </ol>
              </div>
            ))}
          </PageSection>
        );
      })}
    </div>
  );
}

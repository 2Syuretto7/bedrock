import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonHeader } from "@/components/lesson/blocks";
import { LessonProvider } from "@/components/lesson/lesson-context";
import { LessonEnd, PracticeNote } from "@/components/lesson/lesson-progress";
import { LessonReview } from "@/components/lesson/review";
import { PageTutor } from "@/components/tutor/page-tutor";
import { Workbench, type WorkbenchItem } from "@/components/workbench/workbench";
import { moduleOf, SEQUENCE } from "@/content/curriculum";
import { LESSONS, lessonSpec } from "@/content/lessons";
import { BODIES } from "@/content/lessons/bodies";
import type { LessonSpec } from "@/content/types";

/*
 * A lesson: one page in one flow, as in Axiom, with the editor beside it.
 * Lessons are content, written ahead of time, so each page is built once.
 * Answers stay on the server (content/lessons/keys.ts) and are marked by
 * the actions in ../actions.ts. The page opens with three review questions
 * on earlier lessons, chosen for this learner on each visit.
 */

export function generateStaticParams() {
  return Object.keys(LESSONS).map((lesson) => ({ lesson }));
}

export async function generateMetadata({ params }: PageProps<"/lab/[lesson]">): Promise<Metadata> {
  const lesson = lessonSpec((await params).lesson);
  return { title: lesson?.title ?? "Lesson" };
}

/** What the editor can hold, in the order the page shows it: code to try first, then the code questions. */
function editorItems(lesson: LessonSpec): WorkbenchItem[] {
  const tries = (lesson.tries ?? []).map((item) => ({
    id: item.id,
    fileName: item.fileName,
    starterCode: item.code,
    tests: "",
  }));
  const questions = lesson.questions.flatMap((question, index) =>
    question.kind === "code"
      ? [
          {
            id: question.id,
            fileName: question.fileName,
            starterCode: question.starterCode,
            tests: question.tests,
            number: index + 1,
          },
        ]
      : [],
  );
  return [...tries, ...questions];
}

export default async function LessonPage({ params }: PageProps<"/lab/[lesson]">) {
  const { lesson: id } = await params;
  const lesson = lessonSpec(id);
  const Body = BODIES[id];
  if (!lesson || !Body) notFound();
  const index = SEQUENCE.indexOf(id);
  const following = index >= 0 && index + 1 < SEQUENCE.length ? LESSONS[SEQUENCE[index + 1]] : null;
  const place = moduleOf(id);
  const eyebrow = place
    ? `${place.module.label} · Lesson ${place.module.lessons.indexOf(id) + 1} · ${lesson.minutes} min`
    : `${lesson.minutes} min`;

  return (
    <LessonProvider lessonId={lesson.id} questions={lesson.questions} tries={lesson.tries ?? []}>
      <Workbench
        lessonId={lesson.id}
        questions={editorItems(lesson)}
        tutor={<PageTutor lessonId={lesson.id} />}
        lesson={
          <article>
            <LessonHeader eyebrow={eyebrow} title={lesson.title} dek={lesson.dek}>
              <PracticeNote />
            </LessonHeader>
            <div className="lesson-body pt-5 text-reading text-ink">
              <LessonReview lessonId={lesson.id} />
              <Body />
            </div>
            <LessonEnd next={following ? { href: `/lab/${following.id}`, title: following.title } : null} />
          </article>
        }
      />
    </LessonProvider>
  );
}

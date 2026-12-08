import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LessonHeader } from "@/components/lesson/blocks";
import { LessonProvider } from "@/components/lesson/lesson-context";
import { LessonEnd, LessonStateTag, OpeningReview, PracticeNote } from "@/components/practice/lesson-practice";
import { PracticeData } from "@/components/practice/practice-data";
import { PageTutor } from "@/components/tutor/page-tutor";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Workbench, type WorkbenchItem } from "@/components/workbench/workbench";
import { lessonOpen, moduleOf } from "@/content/curriculum";
import { LESSONS, lessonSpec } from "@/content/lessons";
import { BODIES } from "@/content/lessons/bodies";
import type { LessonSpec } from "@/content/types";
import { db } from "@/lib/db";
import { settleLessons, type AppDb } from "@/lib/learn/store";
import { lessonPractice } from "@/lib/learn/view";
import { lessonTextOf } from "@/lib/tutor/lesson-text";

/*
 * A lesson: one page in one flow, as in Axiom, with the editor beside it.
 * The lesson is content, written ahead of time, so each page is built once.
 * Its practice is this learner's, now: a set of questions served from the
 * bank (content/bank.ts), each just after the part of the lesson it asks
 * about, with five spaced review questions at the top. That streams in
 * separately and is read by the parts of the page that show it. Answers
 * are marked by the actions in ../actions.ts and never reach the browser
 * before the question is the learner's.
 */

/** Grading a proof, with a second opinion or on appeal, can take a minute or two, as in Axiom. */
export const maxDuration = 300;

export function generateStaticParams() {
  return Object.keys(LESSONS).map((lesson) => ({ lesson }));
}

export async function generateMetadata({ params }: PageProps<"/lessons/[lesson]">): Promise<Metadata> {
  const lesson = lessonSpec((await params).lesson);
  return { title: lesson?.title ?? "Lesson" };
}

/** The code to try, which the editor holds from the start; code questions join it as they appear. */
function editorItems(lesson: LessonSpec): WorkbenchItem[] {
  return (lesson.tries ?? []).map((item) => ({
    id: item.id,
    fileName: item.fileName,
    starterCode: item.code,
    tests: "",
  }));
}

/** This learner's practice on the lesson, read fresh for each request. */
async function Practice({ lessonId }: { lessonId: string }) {
  await connection();
  const store = db() as unknown as AppDb;
  // A lesson completed by an earlier version with a question still wrong opens again, to put right.
  await settleLessons(store, new Date(), lessonId);
  const practice = await lessonPractice(store, lessonId);
  const firstSlot = lessonTextOf(lessonId)?.slots[0] ?? null;
  return <PracticeData value={{ ...practice, lessonId, firstSlot }} />;
}

/**
 * When Learn arrives here from another lesson, a sentence on how this one
 * builds on it: the lesson's bridge from that lesson, or its general bridge.
 */
async function Bridge({
  lesson,
  searchParams,
}: {
  lesson: LessonSpec;
  searchParams: PageProps<"/lessons/[lesson]">["searchParams"];
}) {
  const { from } = await searchParams;
  if (typeof from !== "string" || !Object.hasOwn(LESSONS, from)) return null;
  const text = lesson.bridges?.[from] ?? lesson.bridge;
  if (!text) return null;
  return (
    <aside className="mt-8 border-t border-accent-500 pt-4" data-testid="bridge">
      <Eyebrow>From {LESSONS[from].title}</Eyebrow>
      <p className="mt-2 text-body text-ink-secondary">{text}</p>
    </aside>
  );
}

export default async function LessonPage({ params, searchParams }: PageProps<"/lessons/[lesson]">) {
  const { lesson: id } = await params;
  const lesson = lessonSpec(id);
  const Body = BODIES[id];
  // A draft module's lessons are open in previews, development and tests, never in production.
  if (!lesson || !Body || !lessonOpen(id)) notFound();
  const place = moduleOf(id);
  const eyebrow = place
    ? `${place.module.title} · Lesson ${place.module.lessons.indexOf(id) + 1} · ${lesson.minutes} min`
    : `${lesson.minutes} min`;

  return (
    <LessonProvider lessonId={lesson.id} tries={lesson.tries ?? []}>
      <Suspense fallback={null}>
        <Practice lessonId={lesson.id} />
      </Suspense>
      <Workbench
        questions={editorItems(lesson)}
        tutor={<PageTutor lessonId={lesson.id} />}
        lesson={
          // The lesson's pane pads it by 32 px (40 from tablet width); this brings the
          // space above and below the lesson to Axiom's, 48 px on a phone and 80 px
          // from 640 px up, so the eyebrow sits as far under the top bar as there.
          <article className="py-4 sm:py-12 md:py-10">
            <LessonHeader eyebrow={eyebrow} title={lesson.title} dek={lesson.dek}>
              <LessonStateTag lessonId={lesson.id} />
              <Suspense fallback={null}>
                <Bridge lesson={lesson} searchParams={searchParams} />
              </Suspense>
              <PracticeNote lessonId={lesson.id} />
            </LessonHeader>
            <OpeningReview lessonId={lesson.id} />
            <div className="lesson-body pt-5 text-reading text-ink">
              <Body />
            </div>
            <LessonEnd lessonId={lesson.id} />
          </article>
        }
      />
    </LessonProvider>
  );
}

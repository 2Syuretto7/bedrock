import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LessonHeader } from "@/components/lesson/blocks";
import { LessonProvider } from "@/components/lesson/lesson-context";
import {
  LessonEnd,
  LessonIdeas,
  LessonStateTag,
  OpeningReview,
  PracticeNote,
} from "@/components/practice/lesson-practice";
import { PracticeData } from "@/components/practice/practice-data";
import { PageTutor } from "@/components/tutor/page-tutor";
import { Workbench, type WorkbenchItem } from "@/components/workbench/workbench";
import { lessonOpen, moduleOf } from "@/content/curriculum";
import { LESSONS, lessonSpec } from "@/content/lessons";
import { BODIES } from "@/content/lessons/bodies";
import { RETIRED_LESSONS } from "@/content/retired";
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

export default async function LessonPage({ params }: PageProps<"/lessons/[lesson]">) {
  const { lesson: id } = await params;
  const lesson = lessonSpec(id);
  const Body = BODIES[id];
  // A lesson merged into another opens the lesson that teaches its ideas now.
  if (!lesson && Object.hasOwn(RETIRED_LESSONS, id)) permanentRedirect(`/lessons/${RETIRED_LESSONS[id].into}`);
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
              <LessonIdeas lessonId={lesson.id} ideas={lesson.teaches.map(({ id, title }) => ({ id, title }))} />
              <LessonStateTag lessonId={lesson.id} />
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

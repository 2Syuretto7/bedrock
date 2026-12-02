import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Fragment, Suspense } from "react";
import { Tex } from "@/components/maths/tex";
import { promptParts } from "@/engine/review/prompt";
import { lessonReview } from "@/lib/review";
import { Code } from "./code-block";
import { ReviewCard } from "./review-card";

/*
 * The review at the top of every lesson, as in Axiom's warm-up: exactly
 * three questions on ideas from earlier lessons, the ones closest to being
 * forgotten, each one new. They are this learner's, now, so they render
 * per request inside the otherwise static lesson page.
 */

function Prompt({ text }: { text: string }) {
  return (
    <p>
      {promptParts(text).map((part, index) =>
        part.kind === "code" ? (
          <Code key={index}>{part.value}</Code>
        ) : part.kind === "tex" ? (
          <Tex key={index}>{part.value}</Tex>
        ) : (
          <Fragment key={index}>{part.value}</Fragment>
        ),
      )}
    </p>
  );
}

async function ReviewQuestions({ lessonId }: { lessonId: string }) {
  // The review is this learner's, now: never part of the prebuilt page.
  await connection();
  let views;
  try {
    views = await lessonReview(lessonId);
  } catch (error) {
    // Errors Next.js uses to steer rendering pass through.
    unstable_rethrow(error);
    console.error("Could not make the review:", error instanceof Error ? error.name : "unknown error");
    return <p data-part="review" className="text-body text-ink-faint">The review could not load just now. Reload the page to try again.</p>;
  }
  return (
    <>
      {views.map(({ prompt, ...view }, index) => (
        <ReviewCard key={view.id} view={view} number={index + 1} total={views.length}>
          <Prompt text={prompt} />
        </ReviewCard>
      ))}
    </>
  );
}

/** The review, as the first things in the lesson body, so it takes the lesson's own spacing. */
export function LessonReview({ lessonId }: { lessonId: string }) {
  return (
    <>
      <h2 id="review-heading" data-part="review" className="mt-0 text-h4">
        Review
      </h2>
      <p data-part="review" className="text-ink-secondary">
        Three questions on earlier ideas, chosen by spaced repetition: the ideas you are closest to forgetting come
        first.
      </p>
      <Suspense fallback={<p data-part="review" className="text-body text-ink-faint">Choosing your review questions…</p>}>
        <ReviewQuestions lessonId={lessonId} />
      </Suspense>
    </>
  );
}

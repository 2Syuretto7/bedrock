import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StatusLabel } from "@/components/map/status";
import { ButtonLink } from "@/components/ui/button";
import { StatusTag, type Status } from "@/components/ui/status-tag";
import { PageHeader, SectionTitle } from "@/components/ui/page";
import { standing } from "@/lib/learn/standing";
import type { Stage, StageId } from "@/engine/learn/ladder";
import { conceptDetail, conceptIds, LESSON_LABEL, NO_STANDING, type ConceptDetail, type Connection } from "@/lib/map";

/*
 * One idea, as Axiom's concept page: where the learner stands with it, what
 * it is about, the lesson that teaches it and its state, the five stages to
 * mastering it, what it builds on, what it opens the way to, and how it
 * connects with ideas further off.
 */

export function generateStaticParams() {
  return conceptIds().map((conceptId) => ({ conceptId }));
}

const titleOf = (id: string) => conceptDetail(id, NO_STANDING)?.title ?? null;

export async function generateMetadata({ params }: PageProps<"/map/[conceptId]">): Promise<Metadata> {
  return { title: titleOf((await params).conceptId) ?? "Concept" };
}

/** How each kind of link reads, from this idea's side, in Axiom's words. */
const LINK_WORDS: Record<ConceptDetail["related"][number]["type"], { from: string; to: string }> = {
  revisits: { from: "Comes back to", to: "Is revisited in" },
  applies: { from: "Puts to use", to: "Is put to use in" },
  formalises: { from: "Makes exact", to: "Is made exact in" },
  contrasts: { from: "Contrasts with", to: "Contrasts with" },
};

const linkClass = "text-ink underline-offset-4 hover:underline";

function ConnectionList({ items, empty }: { items: Connection[]; empty: string }) {
  if (items.length === 0) return <p className="text-body text-ink-secondary">{empty}</p>;
  return (
    <ul className="border-t border-hairline">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-hairline py-3"
        >
          <Link href={`/map/${item.id}`} className={`text-body ${linkClass}`}>
            {item.title}
          </Link>
          <StatusLabel status={item.status} />
        </li>
      ))}
    </ul>
  );
}

const day = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const STAGE_NAME: Record<StageId, string> = {
  theory: "Theory",
  practice: "Practice",
  recall: "Recall",
  mini: "Mini-capstone",
  capstone: "Capstone",
};

/** What each stage asks, said under it until it is passed. */
const STAGE_ASKS: Record<StageId, string> = {
  theory: "Every question in its lesson right.",
  practice:
    "Every question on it in its lesson right first time, with at least one choice and one typed answer, or the mastery bar of 85 per cent.",
  recall:
    "Two recall questions right first time, each on or after its recall date: the first at least three days after Practice, the next a week after that. An answer before the date neither counts nor restarts the count.",
  mini: "The mini-capstone that closes its module.",
  capstone: "The capstone that closes its track.",
};

/** A stage's tag and its line. */
function stageWords(stage: Stage, now: Date): { tag: Status; word: string; line: string } {
  const asks = STAGE_ASKS[stage.id];
  switch (stage.state) {
    case "passed":
      return { tag: "passed", word: "Passed", line: stage.at ? `Passed on ${day.format(stage.at)}.` : asks };
    case "climbing":
      return {
        tag: "learning",
        word: `${stage.passed} of 2`,
        line:
          stage.from <= now
            ? `${asks} Its recall date has come: the next recall comes with the recall questions that open your next lesson.`
            : `${asks} The next recall date is ${day.format(stage.from)}.`,
      };
    case "open":
      return { tag: "ready", word: "Open", line: asks };
    case "waiting":
      return { tag: "locked", word: "Waiting", line: asks };
    case "unwritten":
      return { tag: "idle", word: "Not written yet", line: asks };
  }
}

/**
 * The five stages to mastery: Theory, Practice and Recall on the idea, then
 * the mini-capstone and capstone that close its module and track. Mastered
 * once the first three are passed (engine/learn/ladder.ts).
 */
function Ladder({ idea }: { idea: ConceptDetail }) {
  // Mastered once Recall, the third stage, is passed: on the day it was.
  const recall = idea.stages.find((stage) => stage.id === "recall");
  const masteredAt = idea.mastered && recall?.state === "passed" ? recall.at : null;
  return (
    <section aria-labelledby="ladder" className="mt-12" data-testid="ladder">
      <SectionTitle id="ladder">Mastery</SectionTitle>
      <p className="mt-2 max-w-measure text-small text-ink-secondary">
        {idea.mastered
          ? masteredAt
            ? `Mastered on ${day.format(masteredAt)}: past its first three stages.`
            : "Mastered: past its first three stages."
          : "An idea is mastered once it is past its first three stages. That takes ten days at the earliest."}
        {idea.lostAt
          ? ` A recall missed on ${day.format(idea.lostAt)}, while its review was due, took Recall back to the start.`
          : null}
      </p>
      <p
        className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-body text-ink-secondary"
        data-testid="lesson-state"
      >
        <span>Its lesson, {idea.lesson.title}, is</span>
        <StatusTag status={idea.lessonState}>{LESSON_LABEL[idea.lessonState]}</StatusTag>
      </p>
      <ol className="mt-4 border-t border-hairline">
        {idea.stages.map((stage) => {
          const words = stageWords(stage, idea.now);
          return (
            <li key={stage.id} data-stage={stage.id} className="flex flex-col gap-1 border-b border-hairline py-3">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <span className="text-body text-ink">{STAGE_NAME[stage.id]}</span>
                <StatusTag status={words.tag}>{words.word}</StatusTag>
              </div>
              <p className="max-w-measure text-small text-ink-secondary">{words.line}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** How well the idea is remembered, once mastered: as Axiom's Memory. */
function Memory({ idea }: { idea: ConceptDetail }) {
  if (idea.recall === null || !idea.nextReview) return null;
  return (
    <section aria-labelledby="memory" className="mt-12">
      <SectionTitle id="memory">Memory</SectionTitle>
      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-body">
        <dt className="text-ink-secondary">Chance of recall today</dt>
        <dd className="font-mono">{Math.round(idea.recall * 100)} per cent</dd>
        <dt className="text-ink-secondary">Next review</dt>
        <dd>{day.format(idea.nextReview)}</dd>
      </dl>
    </section>
  );
}

async function Concept({ id }: { id: string }) {
  const idea = conceptDetail(id, await standing());
  if (!idea) notFound();
  return (
    <article data-idea={idea.id}>
      <PageHeader
        eyebrow={`${idea.track.title} · ${idea.module.label} · ${idea.module.title}`}
        title={idea.title}
        flush
      />
      <div className="mt-4">
        <StatusLabel status={idea.status} />
      </div>
      <p className="mt-5 max-w-measure text-lead text-ink-secondary">{idea.lesson.dek}</p>
      {idea.status !== "locked" ? (
        <div className="mt-8">
          <ButtonLink href={`/lessons/${idea.lessonId}`} variant="secondary">
            Open the lesson
          </ButtonLink>
        </div>
      ) : null}

      <Memory idea={idea} />

      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="needs">
          <div className="mb-4">
            <SectionTitle id="needs">Builds on</SectionTitle>
          </div>
          <ConnectionList items={idea.buildsOn} empty="Nothing: this is where it starts." />
        </section>
        <section aria-labelledby="opens">
          <div className="mb-4">
            <SectionTitle id="opens">Opens the way to</SectionTitle>
          </div>
          <ConnectionList items={idea.opens} empty="Nothing yet in the ideas written so far." />
        </section>
      </div>

      {idea.related.length > 0 ? (
        <section aria-labelledby="links" className="mt-12">
          <div className="mb-4">
            <SectionTitle id="links">Connections</SectionTitle>
          </div>
          <ul className="border-t border-hairline">
            {idea.related.map((item) => (
              <li key={`${item.type}-${item.direction}-${item.id}`} className="border-b border-hairline py-3">
                <p className="text-small text-ink-secondary">
                  {LINK_WORDS[item.type][item.direction]}{" "}
                  <Link href={`/map/${item.id}`} className={linkClass}>
                    {item.title}
                  </Link>
                </p>
                {item.note ? <p className="mt-1 text-body text-ink">{item.note}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Ladder idea={idea} />
    </article>
  );
}

export default async function ConceptPage({ params }: PageProps<"/map/[conceptId]">) {
  const { conceptId } = await params;
  const title = titleOf(conceptId);
  if (!title) notFound();
  return (
    <Suspense fallback={<p className="text-body text-ink-faint">Opening {title}…</p>}>
      <Concept id={conceptId} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StatusLabel } from "@/components/map/status";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader, SectionTitle } from "@/components/ui/page";
import { conceptDetail, conceptIds, type ConceptDetail, type Connection } from "@/lib/map";
import { lessonProgress } from "@/lib/progress";
import { conceptMemories } from "@/lib/review";

/*
 * One idea, as Axiom's concept page: where the learner stands with it, what
 * it is about, the lesson that teaches it, what it builds on, what it opens
 * the way to, and how it connects with ideas further off.
 */

export function generateStaticParams() {
  return conceptIds().map((conceptId) => ({ conceptId }));
}

const titleOf = (id: string) => conceptDetail(id, {})?.title ?? null;

export async function generateMetadata({ params }: PageProps<"/map/[conceptId]">): Promise<Metadata> {
  return { title: titleOf((await params).conceptId) ?? "Concept" };
}

/** How a connection reads, from this idea's side, as Axiom words its "revisits" links. */
const LINK_WORDS = { from: "Comes back to", to: "Is revisited in" } as const;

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

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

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
  const [progress, memories] = await Promise.all([lessonProgress(), conceptMemories()]);
  const idea = conceptDetail(id, progress, { memories, now: new Date() });
  if (!idea) notFound();
  return (
    <article data-idea={idea.id}>
      <PageHeader eyebrow={`${idea.track.title} · ${idea.module.label} · ${idea.module.title}`} title={idea.title} flush />
      <div className="mt-4">
        <StatusLabel status={idea.status} />
      </div>
      <p className="mt-5 max-w-measure text-lead text-ink-secondary">{idea.lesson.dek}</p>
      {idea.status !== "locked" ? (
        <div className="mt-8">
          <ButtonLink href={`/lab/${idea.lessonId}`} variant="secondary">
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
              <li key={`${item.direction}-${item.id}`} className="border-b border-hairline py-3">
                <p className="text-small text-ink-secondary">
                  {LINK_WORDS[item.direction]}{" "}
                  <Link href={`/map/${item.id}`} className={linkClass}>
                    {item.title}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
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

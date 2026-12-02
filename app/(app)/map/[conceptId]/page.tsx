import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConceptState } from "@/components/map/concept-state";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader, SectionTitle } from "@/components/ui/page";
import { conceptDetail, conceptIds, type Connection } from "@/lib/map";
import { lessonProgress } from "@/lib/progress";

/*
 * One idea, as Axiom's concept page: where the learner stands with it, the
 * lesson that teaches it, what it builds on and what it opens the way to.
 */

export function generateStaticParams() {
  return conceptIds().map((conceptId) => ({ conceptId }));
}

const titleOf = (id: string) => conceptDetail(id, {})?.title ?? null;

export async function generateMetadata({ params }: PageProps<"/map/[conceptId]">): Promise<Metadata> {
  return { title: titleOf((await params).conceptId) ?? "Idea" };
}

function ConnectionList({ items, empty }: { items: Connection[]; empty: string }) {
  if (items.length === 0) return <p className="text-body text-ink-secondary">{empty}</p>;
  return (
    <ul className="border-t border-hairline">
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-hairline py-3">
          <Link href={`/map/${item.id}`} className="text-body text-ink underline-offset-4 hover:underline">
            {item.title}
          </Link>
          <ConceptState status={item.status} />
        </li>
      ))}
    </ul>
  );
}

async function Concept({ id }: { id: string }) {
  const idea = conceptDetail(id, await lessonProgress());
  if (!idea) notFound();
  return (
    <article data-idea={idea.id}>
      <PageHeader
        eyebrow={`${idea.subject} · ${idea.module.label} · ${idea.module.title}`}
        title={idea.title}
        description={`Taught in lesson ${idea.lessonNumber} of ${idea.module.label}, ${idea.lesson.title}, about ${idea.lesson.minutes} minutes.`}
      />
      <div className="flex flex-wrap items-center gap-4">
        <ConceptState status={idea.status} />
        {idea.status !== "locked" ? (
          <ButtonLink href={`/lab/${idea.lessonId}`} variant="secondary">
            Open the lesson
          </ButtonLink>
        ) : null}
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="builds-on">
          <div className="mb-4">
            <SectionTitle id="builds-on">Builds on</SectionTitle>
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

      {idea.revisitedIn.length > 0 ? (
        <section aria-labelledby="revisited" className="mt-12">
          <div className="mb-4">
            <SectionTitle id="revisited">Comes back in</SectionTitle>
          </div>
          <ul className="border-t border-hairline">
            {idea.revisitedIn.map((lesson) => (
              <li key={lesson.id} className="border-b border-hairline py-3">
                <Link href={`/lab/${lesson.id}`} className="text-body text-ink underline-offset-4 hover:underline">
                  {lesson.title}
                </Link>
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

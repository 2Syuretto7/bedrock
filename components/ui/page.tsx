import type { ReactNode } from "react";
import { Eyebrow } from "./eyebrow";

/**
 * A page's heading, as in Axiom: a mono eyebrow saying where it sits, then
 * the title. `flush` drops the space under it, for a page whose content
 * sits close under the description, as the Map's totals do in Axiom.
 * `quiet` sets the description small, as Axiom's design system page does.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  flush = false,
  quiet = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  flush?: boolean;
  quiet?: boolean;
}) {
  return (
    <div className={`flex flex-col gap-4 md:flex-row md:items-end md:justify-between ${flush ? "" : "pb-10"}`.trim()}>
      <div className="min-w-0">
        {eyebrow ? <Eyebrow className="mb-3">{eyebrow}</Eyebrow> : null}
        <h1 className="text-page-title">{title}</h1>
        {description ? (
          <p className={`mt-3 max-w-measure text-ink-secondary ${quiet ? "text-small" : "text-body"}`}>{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 gap-3">{actions}</div> : null}
    </div>
  );
}

/**
 * What will appear here and when, as Axiom says it: plain, left-aligned
 * text under a hairline, never a boxed or centred tile.
 */
export function EmptyState({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-measure border-t border-hairline pt-8" data-testid="empty-state">
      <Eyebrow>{label}</Eyebrow>
      <p className="mt-3 text-h5 text-ink">{title}</p>
      {children ? <div className="mt-2 text-body text-ink-secondary">{children}</div> : null}
    </div>
  );
}

/**
 * A section of a page, the same everywhere: a hairline above, a mono label,
 * an optional line saying what it is for, then its content.
 */
export function PageSection({
  id,
  title,
  description,
  className = "",
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
}) {
  const headingId = id ?? title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <section aria-labelledby={headingId} className={`border-t border-hairline py-10 ${className}`.trim()}>
      <SectionTitle id={headingId}>{title}</SectionTitle>
      {description ? <p className="mt-3 max-w-measure text-body text-ink-secondary">{description}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function SectionTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="font-mono text-mono-section text-ink-faint uppercase">
      {children}
    </h2>
  );
}

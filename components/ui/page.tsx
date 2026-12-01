import type { ReactNode } from "react";
import { Eyebrow } from "./eyebrow";

/** A page's heading, as in Axiom: a mono eyebrow saying where it sits, then the title. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 pb-8 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow ? <Eyebrow className="mb-3">{eyebrow}</Eyebrow> : null}
        <h1 className="text-page-title">{title}</h1>
        {description ? <p className="mt-3 max-w-measure text-body text-ink-secondary">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 gap-3">{actions}</div> : null}
    </div>
  );
}

/** A dashed tile that says what will appear here and when. */
export function EmptyState({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mt-8 border border-dashed border-input px-6 py-12 text-center">
      <p className="font-mono text-mono-label text-ink-faint uppercase">{label}</p>
      <p className="mt-3 text-h5">{title}</p>
      {children ? (
        <div className="mx-auto mt-2 max-w-[480px] text-small text-ink-faint">{children}</div>
      ) : null}
    </div>
  );
}

export function SectionTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="font-mono text-mono-section text-ink-faint uppercase">
      {children}
    </h2>
  );
}

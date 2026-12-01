import type { ReactNode } from "react";
import { Frame } from "@/components/shell/frame";
import { SignedOutTopBar } from "@/components/shell/top-bar";
import { Eyebrow } from "@/components/ui/eyebrow";

/**
 * The signed-out pages, as in Axiom: a quiet column with an eyebrow, the
 * headline, one line on what to do, and the form.
 */
export function AuthHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col pt-topbar">
      <SignedOutTopBar />
      <main id="main" className="flex flex-1 flex-col">
        <Frame className="flex flex-1 flex-col justify-center py-16">
          <section aria-labelledby="auth-title" className="w-full max-w-measure-md">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 id="auth-title" className="mt-3 text-h3 sm:text-h3-lg">
              {title}
            </h1>
            {lead ? <p className="mt-4 text-body text-ink-secondary">{lead}</p> : null}
            <div className="mt-10">{children}</div>
          </section>
        </Frame>
      </main>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page";

export const metadata: Metadata = { title: "Portfolio" };

/**
 * Every capstone the learner has passed, in their own words and code,
 * typeset and ready to print, as Axiom's Portfolio. A mini-capstone closes
 * each module; until the first is passed, the page says what will be here.
 */
export default function PortfolioPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your work"
        title="Portfolio"
        description="Every capstone you have passed, in your own words and code, typeset and ready to print."
        flush
      />
      <div className="mt-10 max-w-measure space-y-4" data-testid="portfolio-empty">
        <p className="text-body text-ink-secondary">
          Nothing here yet. Each capstone you pass is kept here, typeset and ready to print. A mini-capstone closes each
          module, the first of them Python 1, and Learn brings you to it once its ideas are mastered.
        </p>
        <Link href="/" className="inline-flex items-center gap-1 text-link underline-offset-4 hover:underline">
          Back to Learn
        </Link>
      </div>
    </>
  );
}

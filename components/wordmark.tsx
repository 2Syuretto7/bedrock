import Link from "next/link";

/**
 * Bedrock's name as it appears in the top bar: mono capitals, as Axiom sets
 * its own. The favicon (app/icon.svg) carries the mark.
 */
export function Wordmark({ current = false }: { current?: boolean }) {
  return (
    <Link
      href="/"
      aria-current={current ? "page" : undefined}
      className="font-mono text-mono-section text-ink uppercase transition-colors hover:text-ink-secondary"
    >
      Bedrock
    </Link>
  );
}

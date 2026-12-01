import Link from "next/link";

/**
 * Bedrock's mark: three strata, the widest at the bottom. The geometry
 * matches the favicon (app/icon.svg); drawn in currentColor so it follows
 * the text colour.
 */
export function Mark({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="16 15 32 34"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect x="22" y="17" width="20" height="6" rx="3" />
      <rect x="19" y="29" width="26" height="6" rx="3" />
      <rect x="16" y="41" width="32" height="6" rx="3" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 text-ink transition-colors hover:text-ink-secondary"
    >
      <Mark />
      {/* Mono and uppercase, as Axiom sets its name. */}
      <span className="font-mono text-mono-section uppercase">Bedrock</span>
    </Link>
  );
}

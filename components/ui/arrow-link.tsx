import Link from "next/link";
import type { ComponentProps } from "react";
import { ArrowRightIcon } from "./icons";

/**
 * An inline link that names its destination, as Axiom's arrow link: the link
 * colour, underlined on hover, with an arrow that nudges right.
 */
export function ArrowLink({ children, className = "", ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={`group/link inline-flex items-center gap-1 text-link underline-offset-4 hover:underline ${className}`.trim()}
      {...props}
    >
      <span>{children}</span>
      <ArrowRightIcon className="shrink-0 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover/link:translate-x-1" />
    </Link>
  );
}

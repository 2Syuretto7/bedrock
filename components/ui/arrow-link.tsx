import Link from "next/link";
import type { ComponentProps } from "react";
import { ArrowRightIcon } from "./icons";

/** An inline link that names its destination, with an arrow that nudges on hover. */
export function ArrowLink({ children, className = "", ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={`group inline-flex items-center gap-1.5 text-link transition-colors hover:text-ink ${className}`}
      {...props}
    >
      <span>{children}</span>
      <ArrowRightIcon
        size={16}
        className="shrink-0 transition-transform duration-150 ease-standard motion-safe:group-hover:translate-x-1"
      />
    </Link>
  );
}

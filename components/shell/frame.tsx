import type { ReactNode } from "react";

/**
 * The page column, as in Axiom: at most 1440 px wide and centred, with the
 * specification's gutters. The top bar, every page and the footer sit in
 * it, so their left edges line up. `wide` drops the width limit for the
 * lab, whose panes fill the screen, so the top bar still lines up with the
 * lesson text there.
 */
export function Frame({
  children,
  className = "",
  wide = false,
}: {
  children: ReactNode;
  className?: string;
  wide?: boolean;
}) {
  const width = wide ? "w-full" : "mx-auto w-full max-w-page";
  return <div className={`${width} px-4 sm:px-8 ${className}`.trim()}>{children}</div>;
}

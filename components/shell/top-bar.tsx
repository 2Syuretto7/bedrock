"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronRightIcon } from "@/components/ui/icons";
import { Mark, Wordmark } from "@/components/wordmark";
import { SearchButton } from "./palette";
import { crumbsFor } from "./nav";
import { MobileNav } from "./sidebar";

/**
 * The top bar is fixed: it never moves when the page scrolls. Pages pad
 * their content by `pt-topbar` to clear it.
 */
const barClass =
  "fixed top-0 right-0 left-0 z-30 flex h-topbar items-center gap-2 border-b border-hairline bg-canvas px-2 sm:px-6 lg:px-10";

/** Where you are, as in Axiom: the trail, separated by chevrons. Phones get the mark as a way home. */
function Breadcrumbs() {
  const pathname = usePathname();
  const crumbs = crumbsFor(pathname);
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-1.5 text-small">
        <li className="shrink-0 lg:hidden">
          <Link href="/" aria-label="Bedrock home" className="flex size-10 items-center justify-center text-ink">
            <Mark />
          </Link>
        </li>
        {crumbs.map((crumb, index) => (
          <li key={crumb} className="flex min-w-0 items-center gap-1.5">
            {index > 0 ? <ChevronRightIcon size={16} className="shrink-0 text-ink-faint" /> : null}
            <span
              aria-current={index === crumbs.length - 1 ? "page" : undefined}
              className="truncate text-ink"
            >
              {crumb}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Top bar for pages inside the app shell; it starts right of the sidebar. */
export function AppTopBar() {
  return (
    <header
      data-testid="top-bar"
      className={`${barClass} transition-[left] duration-200 ease-in-out lg:left-sidebar lg:sidebar-collapsed:left-sidebar-collapsed`}
    >
      <MobileNav />
      <Breadcrumbs />
      <SearchButton />
    </header>
  );
}

/** The pages the home header names, as Axiom's does. Every page is also in the menu and search. */
const HOME_LINKS = [
  { href: "/graph", label: "Graph" },
  { href: "/progress", label: "Progress" },
  { href: "/settings", label: "Settings" },
];

/**
 * Top bar for the home page, which has no sidebar: the menu, the wordmark,
 * a few text links (from tablet width up) and search.
 */
export function HomeTopBar({ children }: { children?: ReactNode }) {
  return (
    <header data-testid="top-bar" className={`${barClass} justify-between`}>
      <div className="flex items-center gap-3">
        <MobileNav always />
        <Wordmark />
      </div>
      <div className="flex items-center gap-6">
        <nav aria-label="Pages" className="hidden items-center gap-6 md:flex">
          {HOME_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-small text-link underline-offset-4 hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
        {children}
        <SearchButton />
      </div>
    </header>
  );
}

/** Top bar for signing in and claiming: the wordmark and nothing else. */
export function SignedOutTopBar() {
  return (
    <header data-testid="top-bar" className={barClass}>
      <Wordmark />
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Mark, Wordmark } from "@/components/wordmark";
import { SearchButton } from "./palette";
import { crumbsFor } from "./nav";
import { MobileNav } from "./sidebar";

/**
 * The top bar is fixed: it never moves when the page scrolls. Pages pad
 * their content by `pt-topbar` to clear it.
 */
const barClass =
  "fixed top-0 right-0 left-0 z-30 flex h-topbar items-center gap-3 border-b border-input bg-canvas px-4 md:px-8";

function Breadcrumbs() {
  const pathname = usePathname();
  const crumbs = crumbsFor(pathname);
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-2 text-small">
        <li className="hidden shrink-0 lg:block">
          <Link href="/" className="text-ink-faint transition-colors hover:text-ink">
            Bedrock
          </Link>
        </li>
        <li className="shrink-0 lg:hidden">
          <Link href="/" aria-label="Bedrock home" className="text-ink">
            <Mark />
          </Link>
        </li>
        {crumbs.map((crumb, index) => (
          <li key={crumb} className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="text-ink-faint">
              /
            </span>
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

/**
 * Top bar for the home and sign-in pages, which have no sidebar: the menu,
 * the wordmark and search.
 */
export function HomeTopBar({ children }: { children?: ReactNode }) {
  return (
    <header data-testid="top-bar" className={`${barClass} justify-between`}>
      <div className="flex items-center gap-3">
        <MobileNav always />
        <Wordmark />
      </div>
      <div className="flex items-center gap-3">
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

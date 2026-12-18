"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  closeTutor,
  openTutor,
  TUTOR_PANEL_ID,
  TUTOR_TAB_ID,
  useTutorDocked,
  useTutorOpen,
} from "@/components/tutor/tutor-state";
import { Wordmark } from "@/components/wordmark";
import { Frame } from "./frame";
import { NAV_ITEMS, isActive } from "./nav";

/**
 * The top bar, the only navigation in Bedrock. As in Axiom: the name on the
 * left, then Portfolio, Map and Settings (in that order, as Arnav set) as
 * evenly spaced text links in one style, and Tutor on a page that has the tutor, with a hairline under them
 * within the page's gutters. It is fixed: it never moves when the page
 * scrolls, and pages pad their content by `pt-topbar` to clear it.
 */

/**
 * A text link in the top bar, as Axiom sets its own: small text in the link
 * colour, underlined on hover. The current page is in the text colour.
 */
export const barLinkClass =
  "text-small text-link underline-offset-4 hover:underline aria-[current=page]:text-ink aria-[current=page]:no-underline";

function BarShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <header data-testid="top-bar" className="fixed inset-x-0 top-0 z-30 bg-canvas print:hidden">
      <Frame wide={wide}>
        <div data-part="bar" className="flex h-topbar items-center justify-between gap-6 border-b border-hairline">
          {children}
        </div>
      </Frame>
    </header>
  );
}

/**
 * Every page. From tablet width up the pages' links sit beside the name; on
 * a phone, where they do not all fit, Tutor stays and Menu drops the pages
 * down from the bar. `wide` is for a lesson, whose panes run edge to edge;
 * `tutor` is for a page that has the tutor.
 */
export function TopBar({ wide = false, tutor = false }: { wide?: boolean; tutor?: boolean }) {
  const pathname = usePathname();
  // Home is the wordmark, so the links start at the Portfolio.
  const links = NAV_ITEMS.filter((item) => item.href !== "/");
  return (
    <BarShell wide={wide}>
      <Wordmark current={pathname === "/"} />
      <div className="flex items-center gap-6">
        <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              data-part="bar-link"
              className={barLinkClass}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {tutor ? <TutorTab /> : null}
        <div className="flex items-center gap-6 md:hidden">
          <PhoneMenu />
        </div>
      </div>
    </BarShell>
  );
}

/**
 * The tutor is a tab in the top bar, never a floating button, as in Axiom.
 * It is there on a page that has the tutor, opens and closes its panel, and
 * reads as current while the panel is open. Where the tutor is not on hand
 * just then, it stays in place, unavailable.
 */
function TutorTab() {
  const docked = useTutorDocked();
  const open = useTutorOpen();
  // The tutor loads with the rest of the page, a moment after the bar. Until it
  // has had that moment the tab is ready (pressed early, the tutor opens as soon
  // as it is there), so the tab looks the same from the first paint.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setWaited(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);
  const here = docked || !waited;
  return (
    <button
      id={TUTOR_TAB_ID}
      type="button"
      data-part="bar-link"
      onClick={() => {
        if (!here) return;
        if (open) closeTutor();
        else openTutor();
      }}
      aria-disabled={here ? undefined : true}
      aria-expanded={here ? open : undefined}
      aria-controls={here && open ? TUTOR_PANEL_ID : undefined}
      className={`${barLinkClass} aria-expanded:text-ink aria-expanded:no-underline aria-disabled:cursor-default aria-disabled:text-disabled aria-disabled:no-underline`}
    >
      Tutor
    </button>
  );
}

/** Signing in and claiming: the name and nothing else. */
export function SignedOutTopBar() {
  return (
    <BarShell>
      <Wordmark />
    </BarShell>
  );
}

/**
 * Phones: Menu, in the top bar, drops the list of pages down from it. No
 * drawer from the side.
 */
function PhoneMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger data-part="bar-link" className={barLinkClass}>
        Menu
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-canvas/70 md:hidden print:hidden" />
        {/* As in Axiom: one panel on the canvas, ruled off below, that drops down from the bar. */}
        <Dialog.Content
          aria-describedby={undefined}
          className="menu-panel fixed inset-x-0 top-0 z-50 border-b border-hairline bg-canvas focus:outline-none md:hidden print:hidden"
        >
          <Frame>
            <div className="flex h-topbar items-center justify-between gap-6 border-b border-hairline">
              <Dialog.Title asChild>
                <span className="font-mono text-mono-section text-ink uppercase">Menu</span>
              </Dialog.Title>
              <Dialog.Close className={barLinkClass}>Close</Dialog.Close>
            </div>
            <nav aria-label="Main" className="py-2">
              <ul>
                {NAV_ITEMS.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`-mx-3 flex h-11 items-center justify-between gap-4 px-3 text-body ${
                          active ? "bg-active-fill text-active-ink" : "text-ink hover:bg-raised"
                        }`}
                      >
                        <span>{item.label}</span>
                        <span
                          className={`truncate font-mono text-mono-label uppercase ${active ? "text-active-ink" : "text-ink-faint"}`}
                        >
                          {item.short}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </Frame>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

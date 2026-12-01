"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "@/components/wordmark";
import { Frame } from "./frame";
import { NAV_ITEMS, isActive } from "./nav";

/**
 * The top bar, the only navigation in Bedrock. As in Axiom: the name on the
 * left, plain text links on the right, evenly spaced, and a hairline under
 * them within the page's gutters. It is fixed: it never moves when the page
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
 * Every page from tablet width up; Menu on phones, where five links do not
 * fit beside the name. `wide` is for the lab, whose panes run edge to edge.
 */
export function TopBar({ wide = false }: { wide?: boolean }) {
  const pathname = usePathname();
  // Home is the wordmark, so the links start at the Lab.
  const links = NAV_ITEMS.filter((item) => item.href !== "/");
  return (
    <BarShell wide={wide}>
      <Wordmark current={pathname === "/"} />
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
      <div className="flex items-center md:hidden">
        <PhoneMenu />
      </div>
    </BarShell>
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
        <Dialog.Overlay className="fixed inset-0 z-50 bg-canvas/70 motion-safe:data-[state=open]:animate-fade-in" />
        <Dialog.Content aria-describedby={undefined} className="fixed inset-x-0 top-0 z-50 focus:outline-none">
          <div className="bg-canvas">
            <Frame>
              <div className="flex h-topbar items-center justify-between gap-6 border-b border-hairline">
                <Dialog.Title asChild>
                  <span className="font-mono text-mono-section text-ink uppercase">Menu</span>
                </Dialog.Title>
                <Dialog.Close className={barLinkClass}>Close</Dialog.Close>
              </div>
            </Frame>
          </div>
          <nav aria-label="Main" className="border-b border-hairline bg-raised py-2 shadow-menu">
            <Frame>
              <ul>
                {NAV_ITEMS.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`-mx-3 flex items-baseline justify-between gap-4 px-3 py-2.5 text-body focus-visible:-outline-offset-2 ${
                          active ? "bg-active-fill text-active-ink" : "text-ink hover:bg-canvas"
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
            </Frame>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

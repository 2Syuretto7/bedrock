"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { CloseIcon, MenuIcon, SidebarIcon } from "@/components/ui/icons";
import { Wordmark, Mark } from "@/components/wordmark";
import { isSidebarCollapsed, setSidebarCollapsed } from "@/lib/sidebar-state";
import { NAV_GROUPS, isActive } from "./nav";

/**
 * The primary links, in Axiom's groups with mono labels. In the sidebar
 * they shrink to icons when it is collapsed; in the drawer they always show
 * their labels.
 */
function NavLinks({ onNavigate, inDrawer = false }: { onNavigate?: () => void; inDrawer?: boolean }) {
  const pathname = usePathname();
  const iconOnly = inDrawer ? "" : "sidebar-collapsed:justify-center sidebar-collapsed:px-0";
  const labelHidden = inDrawer ? "" : "sidebar-collapsed:sr-only";
  return (
    <div className="flex flex-col gap-6">
      {NAV_GROUPS.map(({ group, items }) => (
        <div key={group}>
          <p
            className={`mb-2 px-2.5 font-mono text-mono-label text-ink-faint uppercase ${
              inDrawer ? "" : "sidebar-collapsed:hidden"
            }`}
          >
            {group}
          </p>
          <ul className="flex flex-col gap-0.5">
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    title={item.label}
                    className={`flex h-9 items-center gap-3 px-2.5 py-1.5 text-body transition-colors focus-visible:-outline-offset-2 ${iconOnly} ${
                      active ? "bg-active-fill text-active-ink" : "text-ink-secondary hover:bg-raised hover:text-ink"
                    }`}
                  >
                    <item.icon size={16} className="shrink-0" />
                    <span className={`truncate ${labelHidden}`}>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function subscribeSidebar(callback: () => void) {
  window.addEventListener("bedrock:sidebar", callback);
  return () => window.removeEventListener("bedrock:sidebar", callback);
}

/**
 * Laptop and wider: a fixed sidebar that collapses to icons. Lesson pages
 * keep it as icons (`collapsible={false}`) to leave room for the workbench.
 */
export function Sidebar({ collapsible = true }: { collapsible?: boolean }) {
  const collapsed = useSyncExternalStore(subscribeSidebar, isSidebarCollapsed, () => false);

  return (
    <aside
      aria-label="Primary"
      className="fixed inset-y-0 left-0 z-40 hidden w-sidebar flex-col border-r border-hairline bg-canvas transition-[width] duration-200 ease-in-out lg:flex sidebar-collapsed:w-sidebar-collapsed"
    >
      <div className="flex h-topbar shrink-0 items-center border-b border-input px-4 sidebar-collapsed:justify-center sidebar-collapsed:px-0">
        <span className="sidebar-collapsed:hidden">
          <Wordmark />
        </span>
        <Link href="/" aria-label="Bedrock home" className="hidden text-ink sidebar-collapsed:block">
          <Mark />
        </Link>
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4 sidebar-collapsed:px-2">
        <NavLinks />
      </nav>
      {collapsible ? (
        <div className="border-t border-hairline p-3 sidebar-collapsed:p-2">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!collapsed)}
            aria-pressed={collapsed}
            aria-label={collapsed ? "Expand the sidebar" : "Collapse the sidebar"}
            className="flex h-9 w-full items-center gap-3 px-2.5 text-small text-ink-secondary transition-colors hover:bg-raised hover:text-ink focus-visible:-outline-offset-2 sidebar-collapsed:justify-center sidebar-collapsed:px-0"
          >
            <SidebarIcon size={16} className="shrink-0" />
            <span aria-hidden="true" className="sidebar-collapsed:hidden">
              Collapse
            </span>
          </button>
        </div>
      ) : null}
    </aside>
  );
}

/**
 * A menu button that opens the same links in a drawer. Below laptop width
 * it stands in for the sidebar; the home page, which has no sidebar, shows
 * it at every width (`always`).
 */
export function MobileNav({ always = false }: { always?: boolean }) {
  const narrowOnly = always ? "" : "lg:hidden";
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label="Open menu"
        className={`-ml-2 flex size-10 items-center justify-center text-ink-secondary transition-colors hover:text-ink ${narrowOnly}`}
      >
        <MenuIcon />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay
          className={`fixed inset-0 z-50 bg-scrim motion-safe:data-[state=open]:animate-fade-in ${narrowOnly}`}
        />
        <Dialog.Content
          aria-describedby={undefined}
          className={`fixed inset-y-0 left-0 z-50 flex w-[min(294px,85vw)] flex-col border-r border-hairline bg-canvas focus:outline-none motion-safe:data-[state=open]:animate-slide-in-left ${narrowOnly}`}
        >
          <div className="flex h-topbar shrink-0 items-center justify-between border-b border-input px-4">
            <Dialog.Title asChild>
              <span>
                <Wordmark />
              </span>
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close menu"
              className="-mr-2 flex size-10 items-center justify-center text-ink-secondary transition-colors hover:text-ink"
            >
              <CloseIcon />
            </Dialog.Close>
          </div>
          <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
            <NavLinks inDrawer onNavigate={() => setOpen(false)} />
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

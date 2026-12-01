"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { BookIcon, SearchIcon, SidebarIcon } from "@/components/ui/icons";
import { Kbd } from "@/components/ui/status-tag";
import { isSidebarCollapsed, setSidebarCollapsed } from "@/lib/sidebar-state";
import { NAV_ITEMS, shellFor, type Shell } from "./nav";

type PaletteContext = { open: () => void };

const Context = createContext<PaletteContext>({ open: () => {} });

export function usePalette() {
  return useContext(Context);
}

/**
 * Hosts the command palette for every page. Ctrl+K or Cmd+K toggles it
 * from anywhere; the search button in the top bar opens it too.
 */
export function PaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpenState] = useState(false);
  const isOpenRef = useRef(false);
  // Where focus goes back to when the palette closes.
  const returnFocus = useRef<HTMLElement | null>(null);

  const setIsOpen = useCallback((value: boolean) => {
    isOpenRef.current = value;
    setIsOpenState(value);
  }, []);

  const openPalette = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      returnFocus.current = document.activeElement;
    }
    setIsOpen(true);
  }, [setIsOpen]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (isOpenRef.current) setIsOpen(false);
        else openPalette();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openPalette, setIsOpen]);

  const value = useMemo(() => ({ open: openPalette }), [openPalette]);

  return (
    <Context.Provider value={value}>
      {children}
      <CommandPalette
        open={isOpen}
        onOpenChange={setIsOpen}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (returnFocus.current?.isConnected) returnFocus.current.focus();
          returnFocus.current = null;
        }}
      />
    </Context.Provider>
  );
}

/** The search starts where the top bar does: right of the sidebar, if the page has one. */
const PALETTE_LEFT: Record<Shell, string> = {
  none: "",
  lesson: "lg:left-sidebar-collapsed",
  app: "lg:left-sidebar lg:sidebar-collapsed:left-sidebar-collapsed",
};

/* As in Axiom: rows as wide as the bar, the label on the left and a mono detail on the right. */
const gutter = "px-4 sm:px-6 lg:px-10";

const itemClass =
  `group/item flex cursor-pointer items-center gap-3 py-2.5 ${gutter} text-body text-ink ` +
  "data-[selected=true]:bg-active-fill data-[selected=true]:text-active-ink";

const detailClass =
  "ml-auto hidden shrink-0 truncate font-mono text-mono-label text-ink-faint uppercase sm:block " +
  "group-data-[selected=true]/item:text-active-ink";

const groupClass =
  "[&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:px-4 " +
  "sm:[&_[cmdk-group-heading]]:px-6 lg:[&_[cmdk-group-heading]]:px-10 " +
  "[&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-mono-label " +
  "[&_[cmdk-group-heading]]:text-ink-faint [&_[cmdk-group-heading]]:uppercase";

function CommandPalette({
  open,
  onOpenChange,
  onCloseAutoFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const run = useCallback(
    (action: () => void) => {
      onOpenChange(false);
      action();
    },
    [onOpenChange],
  );

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-canvas/70 motion-safe:data-[state=open]:animate-fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={onCloseAutoFocus}
          className={`fixed inset-x-0 top-0 z-50 focus:outline-none ${PALETTE_LEFT[shellFor(pathname)]}`}
        >
          <Dialog.Title className="sr-only">Search Bedrock</Dialog.Title>
          {/* As in Axiom, the top bar turns into the search field and the results drop down beneath it. */}
          <Command label="Search Bedrock" loop>
            <div className="flex h-topbar items-center gap-3 border-b border-hairline bg-canvas pr-2 pl-4 sm:pl-6 lg:pl-10">
              <SearchIcon size={16} className="shrink-0 text-ink-faint" />
              <Command.Input
                autoFocus
                placeholder="Search for a page or an action"
                className="h-full min-w-0 flex-1 bg-transparent text-body text-ink placeholder:text-ink-faint focus:outline-none"
              />
              <Dialog.Close className="flex h-10 shrink-0 items-center gap-2 px-2 text-small text-ink-secondary transition-colors hover:text-ink focus-visible:-outline-offset-2">
                <span className="hidden sm:inline">Close search</span>
                <span className="sm:hidden">Close</span>
                <Kbd>Esc</Kbd>
              </Dialog.Close>
            </div>
            <Command.List className="max-h-[min(70dvh,560px)] overflow-y-auto border-b border-hairline bg-raised py-2 shadow-menu">
              <Command.Empty className={`py-6 ${gutter} text-small text-ink-secondary`}>
                Nothing matches that. Try a shorter word.
              </Command.Empty>
              <Command.Group heading="Pages" className={groupClass}>
                {NAV_ITEMS.map((item) => (
                  <Command.Item
                    key={item.href}
                    value={`${item.label} ${item.description}`}
                    onSelect={() => run(() => router.push(item.href))}
                    className={itemClass}
                  >
                    <item.icon size={16} className="shrink-0" />
                    <span className="min-w-0 truncate">{item.label}</span>
                    <span className={detailClass}>{item.description}</span>
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group heading="Actions" className={groupClass}>
                <Command.Item
                  value="Toggle sidebar collapse expand"
                  onSelect={() => run(() => setSidebarCollapsed(!isSidebarCollapsed()))}
                  className={itemClass}
                >
                  <SidebarIcon size={16} className="shrink-0" />
                  <span className="min-w-0 truncate">Collapse or expand the sidebar</span>
                </Command.Item>
                <Command.Item
                  value="Design kit components tokens"
                  onSelect={() => run(() => router.push("/kit"))}
                  className={itemClass}
                >
                  <BookIcon size={16} className="shrink-0" />
                  <span className="min-w-0 truncate">Design kit</span>
                  <span className={detailClass}>Every component and token</span>
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const subscribeNever = () => () => {};

export function useIsApple() {
  return useSyncExternalStore(
    subscribeNever,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );
}

/** Search in the top bar, as in Axiom: a quiet button set off by a hairline, with its shortcut. */
export function SearchButton() {
  const { open } = usePalette();
  const isApple = useIsApple();
  return (
    <button
      type="button"
      onClick={open}
      aria-keyshortcuts={isApple ? "Meta+K" : "Control+K"}
      className="flex h-10 shrink-0 items-center gap-2 border-l border-hairline pr-2 pl-3 text-small text-ink-secondary transition-colors hover:text-ink focus-visible:-outline-offset-2"
    >
      <SearchIcon size={16} className="shrink-0" />
      <span>Search</span>
      <span aria-hidden="true" className="hidden sm:inline-flex">
        <Kbd>{isApple ? "\u2318K" : "Ctrl K"}</Kbd>
      </span>
    </button>
  );
}

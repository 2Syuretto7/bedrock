"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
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
import { NAV_ITEMS } from "./nav";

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

const itemClass =
  "flex h-10 cursor-pointer items-center gap-3 px-2 text-small text-ink-secondary " +
  "data-[selected=true]:bg-active-fill data-[selected=true]:text-active-ink";

const groupClass =
  "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-2 " +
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
        <Dialog.Overlay className="fixed inset-0 z-50 bg-scrim motion-safe:data-[state=open]:animate-fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={onCloseAutoFocus}
          className="fixed top-[12vh] left-1/2 z-50 w-[min(640px,calc(100vw-32px))] -translate-x-1/2 border border-hairline bg-raised shadow-menu focus:outline-none"
        >
          <Dialog.Title className="sr-only">Search Bedrock</Dialog.Title>
          <Command label="Search Bedrock" loop>
            <div className="flex h-12 items-center gap-3 border-b border-hairline px-3">
              <SearchIcon size={16} className="shrink-0 text-ink-faint" />
              <Command.Input
                autoFocus
                placeholder="Search pages and actions"
                className="h-full min-w-0 flex-1 bg-transparent text-body text-ink placeholder:text-ink-faint focus:outline-none"
              />
              <Dialog.Close className="flex shrink-0 items-center gap-2 text-small text-ink-faint transition-colors hover:text-ink">
                <span className="hidden sm:inline">Close search</span>
                <Kbd>Esc</Kbd>
              </Dialog.Close>
            </div>
            <Command.List className="max-h-[min(400px,60vh)] overflow-y-auto p-2">
              <Command.Empty className="px-2 py-8 text-center text-small text-ink-faint">
                Nothing matches that yet.
              </Command.Empty>
              <Command.Group heading="Go to" className={groupClass}>
                {NAV_ITEMS.map((item) => (
                  <Command.Item
                    key={item.href}
                    value={`${item.label} ${item.description}`}
                    onSelect={() => run(() => router.push(item.href))}
                    className={itemClass}
                  >
                    <item.icon size={16} className="shrink-0" />
                    <span className="text-ink">{item.label}</span>
                    <span className="truncate text-ink-faint">{item.description}</span>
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
                  <span className="text-ink">Collapse or expand the sidebar</span>
                </Command.Item>
                <Command.Item
                  value="Design kit components tokens"
                  onSelect={() => run(() => router.push("/kit"))}
                  className={itemClass}
                >
                  <BookIcon size={16} className="shrink-0" />
                  <span className="text-ink">Design kit</span>
                  <span className="truncate text-ink-faint">Every component and token</span>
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

/** Looks like an input; opens the command palette. */
export function SearchButton() {
  const { open } = usePalette();
  const isApple = useIsApple();
  return (
    <button
      type="button"
      onClick={open}
      aria-keyshortcuts={isApple ? "Meta+K" : "Control+K"}
      className="flex h-9 items-center gap-2 border border-input px-2 text-small text-ink-faint transition-colors hover:border-gray-500 hover:text-ink-secondary sm:w-56 sm:px-3"
    >
      <SearchIcon size={16} className="shrink-0" />
      <span className="sr-only flex-1 text-left sm:not-sr-only">Search</span>
      <span aria-hidden="true" className="hidden items-center gap-1 sm:flex">
        <Kbd>{isApple ? "\u2318" : "Ctrl"}</Kbd>
        <Kbd>K</Kbd>
      </span>
    </button>
  );
}

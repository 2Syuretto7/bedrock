import type { ReactNode } from "react";
import { Sidebar } from "@/components/shell/sidebar";
import { AppTopBar } from "@/components/shell/top-bar";

/**
 * Lesson pages: the sidebar stays as icons and the workbench fills the
 * screen below the fixed top bar. The page itself never scrolls; each pane
 * scrolls on its own.
 */
export default function LessonLayout({ children }: { children: ReactNode }) {
  return (
    <div data-sidebar="collapsed" className="contents">
      <Sidebar collapsible={false} />
      <AppTopBar />
      <main id="main" className="flex h-dvh flex-col overflow-hidden pt-topbar lg:pl-sidebar-collapsed">
        {children}
      </main>
    </div>
  );
}

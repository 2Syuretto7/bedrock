import type { ReactNode } from "react";
import { TopBar } from "@/components/shell/top-bar";

/**
 * Lesson pages: the workbench fills the screen below the fixed top bar,
 * whose Tutor tab opens the lesson's tutor. The page itself never scrolls;
 * each pane scrolls on its own.
 */
export default function LessonLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar wide tutor />
      <main id="main" className="flex h-dvh flex-col overflow-hidden pt-topbar">
        {children}
      </main>
    </>
  );
}

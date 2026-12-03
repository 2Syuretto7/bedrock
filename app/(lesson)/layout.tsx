import type { ReactNode } from "react";
import { TopBar } from "@/components/shell/top-bar";

/**
 * Lesson pages: the workbench fills the screen below the fixed top bar,
 * whose Tutor tab opens the lesson's tutor. The page itself never scrolls;
 * each pane scrolls on its own.
 *
 * `relative` makes this the box that anything absolutely placed inside the
 * lesson is placed against, such as a visually hidden label far down the
 * lesson, so nothing can reach past the screen and make the page longer
 * than it. `overflow-clip`, unlike `overflow-hidden`, cannot be scrolled
 * either, not even by moving to an element inside, so the panes never move
 * as a whole.
 */
export default function LessonLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar wide tutor />
      <main id="main" className="relative flex h-dvh flex-col overflow-clip pt-topbar">
        {children}
      </main>
    </>
  );
}

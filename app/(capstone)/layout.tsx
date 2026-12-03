import type { ReactNode } from "react";
import { Frame } from "@/components/shell/frame";
import { TopBar } from "@/components/shell/top-bar";

/**
 * Capstone pages: a page that scrolls, as every app page does, with the
 * tutor's tab in the top bar while a part is being written.
 */
export default function CapstoneLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar tutor />
      <main id="main" className="flex min-h-dvh flex-1 flex-col pt-topbar">
        <Frame className="flex-1 pt-8 pb-20">{children}</Frame>
      </main>
    </>
  );
}

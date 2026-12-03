import type { ReactNode } from "react";
import { Frame } from "@/components/shell/frame";
import { TopBar } from "@/components/shell/top-bar";

/**
 * Capstone pages, as Axiom's: a page that scrolls, its column centred and as
 * wide as a lesson's text, with the tutor's tab in the top bar while a part
 * is being written.
 */
export default function CapstoneLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar tutor />
      <main id="main" className="flex min-h-dvh flex-1 flex-col pt-topbar">
        <Frame className="flex-1 py-12 sm:py-20">{children}</Frame>
      </main>
    </>
  );
}

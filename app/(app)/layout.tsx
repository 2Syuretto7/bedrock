import { Frame } from "@/components/shell/frame";
import { TopBar } from "@/components/shell/top-bar";

/**
 * Every app page: the fixed top bar, which holds all the navigation, and
 * the page in the same column, padded clear of the bar. The page starts
 * 32 px under the bar, as Axiom's pages do.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <TopBar />
      <main id="main" className="flex min-h-dvh flex-1 flex-col pt-topbar">
        <Frame className="flex-1 pt-8 pb-20">{children}</Frame>
      </main>
    </>
  );
}

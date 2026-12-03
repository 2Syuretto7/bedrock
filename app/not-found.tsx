import { Frame } from "@/components/shell/frame";
import { NotFoundMessage } from "@/components/shell/not-found-message";
import { TopBar } from "@/components/shell/top-bar";

/** An address that leads nowhere, as Axiom shows it: the top bar, a plain word and the way home. */
export default function NotFound() {
  return (
    <>
      <TopBar />
      <main id="main" className="flex min-h-dvh flex-1 flex-col pt-topbar">
        <Frame className="flex flex-1 flex-col justify-center py-16 sm:py-24">
          <NotFoundMessage />
        </Frame>
      </main>
    </>
  );
}

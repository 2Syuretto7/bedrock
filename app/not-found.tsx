import { Frame } from "@/components/shell/frame";
import { TopBar } from "@/components/shell/top-bar";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";

/** An address that leads nowhere, as Axiom shows it: the top bar, a plain word and the way home. */
export default function NotFound() {
  return (
    <>
      <TopBar />
      <main id="main" className="flex min-h-dvh flex-1 flex-col pt-topbar">
        <Frame className="flex flex-1 flex-col justify-center py-16 sm:py-24">
          <Eyebrow>Not found</Eyebrow>
          <h1 className="mt-4 text-h3 sm:text-h3-lg">Nothing here.</h1>
          <p className="mt-4 max-w-measure text-lead text-ink-secondary">
            This page does not exist. Everything Bedrock teaches starts from the home page.
          </p>
          <div className="mt-10">
            <ButtonLink href="/" variant="secondary">
              Go home
            </ButtonLink>
          </div>
        </Frame>
      </main>
    </>
  );
}

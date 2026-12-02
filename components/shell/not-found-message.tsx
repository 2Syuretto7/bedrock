import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";

/**
 * What an address that leads nowhere says, as Axiom's not-found page does:
 * a plain word and the way home. The page around it supplies the top bar.
 */
export function NotFoundMessage() {
  return (
    <>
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
    </>
  );
}

import { Fragment, type CSSProperties } from "react";

/**
 * The signature headline reveal, as in Axiom. Each character sweeps through
 * the burn gradient, sharpens, lifts and fades in, staggered by about 20 ms.
 * Words never break inside. Screen readers get the plain headline through
 * aria-label; with reduced motion the headline simply appears.
 */
export function BurnHeadline({
  text,
  as: Tag = "h1",
  id,
  className = "",
}: {
  text: string;
  as?: "h1" | "h2";
  id?: string;
  className?: string;
}) {
  let index = 0;
  const words = text.split(" ");
  return (
    <Tag id={id} aria-label={text} className={`text-balance ${className}`.trim()}>
      {words.map((word, w) => (
        <Fragment key={w}>
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, c) => (
              <span key={c} className="burn-char" style={{ "--i": index++ } as CSSProperties}>
                {char}
              </span>
            ))}
          </span>
          {w < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}

"use client";

import type { Message } from "@/lib/viz/sequence";

/** Where each party's line stands, from the left, in per cent of the width. */
const PLACES: Record<number, number[]> = { 2: [14, 86], 3: [13, 50, 87] };

/** An arrow's head, drawn as the lines are, at the end the message reaches. */
function Head({ left }: { left: boolean }) {
  return (
    <svg viewBox="0 0 8 10" className={`absolute -top-[5.5px] h-2.5 w-2 ${left ? "left-0" : "right-0"}`} aria-hidden>
      <path
        d={left ? "M7 1 L1 5 L7 9" : "M1 1 L7 5 L1 9"}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.25}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/**
 * Messages between two or three parties, down the page in the order they
 * are sent, as network protocols are drawn. The first `shown` are drawn and
 * the last of them stands out; the rest keep their room, so nothing moves
 * as the learner steps on. A lost message is dashed, ends short, and says
 * so. Shared by the visuals of Networking and web APIs.
 */
export function Sequence({
  parties,
  messages,
  shown,
  label,
}: {
  parties: string[];
  messages: Message[];
  shown: number;
  label: string;
}) {
  const places = PLACES[parties.length];
  return (
    <div className="border border-hairline bg-raised px-2 py-4">
      <div className="relative h-6">
        {parties.map((party, i) => (
          <span
            key={party}
            className="absolute -translate-x-1/2 text-center font-mono text-mono-label text-ink-secondary uppercase"
            style={{ left: `${places[i]}%` }}
          >
            {party}
          </span>
        ))}
      </div>
      <div className="relative">
        {places.map((place) => (
          <span
            key={place}
            aria-hidden
            className="absolute top-0 bottom-0 border-l border-dashed border-hairline"
            style={{ left: `${place}%` }}
          />
        ))}
        <ol className="relative flex flex-col" aria-label={label}>
          {messages.map((m, i) => {
            const seen = i < shown;
            const now = i === shown - 1;
            const own = m.from === m.to;
            const left = Math.min(places[m.from], places[m.to]);
            const width = Math.abs(places[m.from] - places[m.to]);
            const back = m.to < m.from;
            return (
              <li
                key={i}
                aria-hidden={!seen}
                aria-current={now ? "step" : undefined}
                className={`relative min-h-10 pt-1 ${seen ? "" : "invisible"} ${now ? "text-active-ink" : "text-ink"}`}
              >
                <span className="sr-only">
                  {own ? `${parties[m.from]}: ` : `${parties[m.from]} to ${parties[m.to]}: `}
                </span>
                {own ? (
                  <span
                    className={`relative mx-auto block w-fit max-w-[90%] border px-2 py-0.5 text-center font-mono text-log ${
                      now ? "border-active-ink bg-active-fill" : "border-hairline bg-canvas"
                    }`}
                    style={{ marginLeft: m.from === 0 ? "2%" : undefined, marginRight: m.from > 0 ? "2%" : undefined }}
                  >
                    {m.text}
                  </span>
                ) : (
                  <span className="relative block" style={{ marginLeft: `${left}%`, width: `${width}%` }}>
                    <span className="block px-3 pb-1 text-center font-mono text-log">
                      {m.text}
                      {m.lost ? <span className="text-ink-faint"> (lost)</span> : null}
                    </span>
                    <span
                      aria-hidden
                      className={`relative block border-t border-current ${m.lost ? "border-dashed" : ""}`}
                      style={m.lost ? { width: "55%", marginLeft: back ? "45%" : 0 } : undefined}
                    >
                      {m.lost ? null : <Head left={back} />}
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

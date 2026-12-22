"use client";

export type Bar = { from: number; to: number; kind: "wait" | "work" | "fault"; text?: string };
export type BarRow = { name: string; bars: Bar[] };

/** What each kind of bar looks like: an outline for waiting, a fill for work, and hatching for a fault, so none is told by colour alone. */
const LOOKS: Record<Bar["kind"], string> = {
  wait: "border border-ink-faint bg-raised",
  work: "bg-link",
  fault:
    "border border-ink-secondary bg-[repeating-linear-gradient(135deg,var(--color-ink-secondary)_0_1px,transparent_1px_5px)]",
};

/**
 * Rows of bars against one clock, for what waits on what: requests on a
 * connection, promises on an event loop, tries of a call. A key under it
 * says what each kind of bar is. Shared by the visuals of Networking and
 * web APIs.
 */
export function TimeBars({
  rows,
  end,
  label,
  legend,
  unit = "ms",
  mark,
}: {
  rows: BarRow[];
  /** The last moment the clock shows. */
  end: number;
  label: string;
  legend: Partial<Record<Bar["kind"], string>>;
  unit?: string;
  /** A moment to mark with a dashed line, and what happens at it. */
  mark?: { at: number; says: string };
}) {
  const at = (t: number) => `${(Math.min(t, end) / end) * 100}%`;
  const spans = (bars: Bar[]) =>
    bars.length ? bars.map((b) => `${legend[b.kind] ?? b.kind} from ${b.from} to ${b.to}`).join(", then ") : "nothing";
  const said = [
    ...rows.map((r) => `${r.name}: ${spans(r.bars)}`),
    ...(mark ? [`at ${mark.at}, ${mark.says}`] : []),
  ].join("; ");
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000].find((s) => end / s <= 5) ?? end;
  const ticks = Array.from({ length: Math.floor(end / step) + 1 }, (_, i) => i * step);
  return (
    <div className="flex flex-col gap-3">
      <div role="img" aria-label={`${label}, in ${unit}. ${said}.`} className="flex flex-col gap-1.5">
        {rows.map((row) => (
          <div key={row.name} className="flex items-center gap-3">
            <span className="w-16 shrink-0 truncate font-mono text-log text-ink-secondary">{row.name}</span>
            <span className="relative h-5 min-w-0 flex-1 border-b border-hairline">
              {row.bars.map((b, i) => (
                <span
                  key={i}
                  className={`absolute top-0.5 h-3.5 ${LOOKS[b.kind]}`}
                  style={{ left: at(b.from), width: `max(2px, calc(${at(b.to)} - ${at(b.from)}))` }}
                />
              ))}
              {mark ? (
                <span
                  className="absolute top-0 -bottom-1.5 border-l border-dashed border-ink"
                  style={{ left: at(mark.at) }}
                />
              ) : null}
            </span>
          </div>
        ))}
        <div className="flex gap-3">
          <span className="w-16 shrink-0 font-mono text-mono-label text-ink-faint">{unit}</span>
          <span className="relative h-4 min-w-0 flex-1">
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute font-mono text-mono-label text-ink-faint"
                style={{ left: at(t), transform: t === 0 ? undefined : `translateX(${t === end ? "-100%" : "-50%"})` }}
              >
                {t}
              </span>
            ))}
          </span>
        </div>
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1">
        {(Object.keys(legend) as Bar["kind"][]).map((kind) => (
          <li key={kind} className="flex items-center gap-2 text-small text-ink-secondary">
            <span aria-hidden className={`inline-block h-3 w-5 ${LOOKS[kind]}`} />
            {legend[kind]}
          </li>
        ))}
        {mark ? (
          <li className="flex items-center gap-2 text-small text-ink-secondary">
            <span aria-hidden className="inline-block h-4 w-5">
              <span className="mx-auto block h-full w-0 border-l border-dashed border-ink" />
            </span>
            {mark.says}
          </li>
        ) : null}
      </ul>
    </div>
  );
}

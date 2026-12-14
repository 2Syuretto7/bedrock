"use client";

import { useState } from "react";
import { HOLDS, LIMITS, schedule, semaphoreProgram, semaphoreWords, summarise } from "@/lib/viz/semaphore";
import { Choice, CodeLines, Readout, Reading } from "./controls";

const WIDTH = 320;
const ROW = 16;
const LEFT = 20;
const LONGEST = HOLDS.reduce((a, b) => a + b, 0);

/**
 * Eight tasks behind a semaphore, each holding a connection for a few
 * seconds. The learner chooses how many the semaphore lets in at once, and
 * a chart shows each task waiting, as a line, and holding its connection,
 * as a bar, with how long the whole takes. Built for the lesson on
 * concurrency patterns.
 */
export function SemaphoreGantt() {
  const [limit, setLimit] = useState<number>(2);
  const slots = schedule(limit);
  const s = summarise(slots);
  const scale = (WIDTH - LEFT - 8) / LONGEST;
  const height = ROW * HOLDS.length + 22;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Semaphore lets in" options={LIMITS} value={limit} onChange={setLimit} />
      <CodeLines lines={semaphoreProgram(limit)} label={`The program, with a semaphore of ${limit}`} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${height}`}
          role="img"
          aria-label={`When each of the ${HOLDS.length} tasks holds a connection, with ${limit} allowed at once: ${slots
            .map((x) => `task ${x.task} from ${x.from} to ${x.to} seconds`)
            .join(", ")}.`}
          className="w-full max-w-[360px]"
        >
          {slots.map((x, i) => (
            <g key={x.task}>
              <text x={0} y={i * ROW + 12} className="fill-ink-faint font-mono text-mono-label">
                {x.task}
              </text>
              {x.from > 0 ? (
                <line
                  x1={LEFT}
                  y1={i * ROW + 8}
                  x2={LEFT + x.from * scale}
                  y2={i * ROW + 8}
                  className="stroke-ink-faint"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
              ) : null}
              <rect
                x={LEFT + x.from * scale}
                y={i * ROW + 2}
                width={Math.max(2, (x.to - x.from) * scale - 1)}
                height={12}
                className="fill-link"
              />
            </g>
          ))}
          <line
            x1={LEFT + s.total * scale}
            y1={0}
            x2={LEFT + s.total * scale}
            y2={ROW * HOLDS.length}
            className="stroke-ink"
            strokeWidth={1}
          />
          {[0, 5, 10, 15, 20, 25].map((t) => (
            <text
              key={t}
              x={LEFT + t * scale}
              y={height - 4}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {t}
            </text>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="All done after">{`${s.total} s`}</Reading>
          <Reading label="Most at once">{s.mostAtOnce}</Reading>
          <Reading label="Average in flight">{Number(s.inFlight.toFixed(2))}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        Each row is a task: the dashed line is its wait for a place, the bar its time holding a connection, and the
        upright line when the last finishes. {semaphoreWords(limit)}
      </p>
    </div>
  );
}

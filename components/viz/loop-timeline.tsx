"use client";

import { useState } from "react";
import { FIRST_WAITS, loopProgram, loopRun, loopWords, spans, type Style, STYLES } from "@/lib/viz/event-loop";
import { Choice, CodeLines, Printed, Readout, Reading, Slider, Steps } from "./controls";

const WIDTH = 320;
const ROW = 22;
const LEFT = 22;
/** The clock runs to the longest a run can take: every wait one after another. */
const LONGEST = Math.max(...FIRST_WAITS) + 3;

/**
 * Three coroutines on one event loop, each printing, waiting and printing
 * again: awaited one after another, gathered, or gathered while waiting
 * with time.sleep, which blocks the loop. The learner steps through the
 * prints on the loop's clock, and a timeline shows when each coroutine was
 * waiting. Built for the lesson on async and await.
 */
export function LoopTimeline() {
  const [style, setStyle] = useState<Style>(STYLES[0]);
  const [first, setFirst] = useState(3);
  const [shown, setShown] = useState(0);
  const wait = FIRST_WAITS[first];
  const prints = loopRun(style, wait);
  const clock = shown === 0 ? 0 : prints[shown - 1].at;
  const scale = (WIDTH - LEFT - 8) / LONGEST;
  const choose = (s: Style) => {
    setStyle(s);
    setShown(0);
  };
  const pick = (i: number) => {
    setFirst(i);
    setShown(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="The coroutines are" options={STYLES} value={style} onChange={choose} />
      <Slider
        label="a waits"
        value={first}
        min={0}
        max={FIRST_WAITS.length - 1}
        onChange={pick}
        display={`${wait} s`}
        code
      />
      <CodeLines lines={loopProgram(style, wait)} label={`The program, with the coroutines ${style}`} />
      <Steps
        step={shown}
        count={prints.length + 1}
        onStep={setShown}
        where={shown === 0 ? "Not started" : `Print ${shown} of ${prints.length}`}
      />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${ROW * 3 + 24}`}
          role="img"
          aria-label={`A timeline of the three coroutines up to ${clock} seconds: ${spans(prints)
            .filter((s) => s.from <= clock && shown > 0)
            .map((s) => `${s.name} from ${s.from} to ${Math.min(s.to, clock)} seconds`)
            .join(", ")}.`}
          className="w-full max-w-[360px]"
        >
          {spans(prints).map((s, i) => {
            const started = shown > 0 && s.from <= clock;
            const end = Math.min(s.to, clock);
            return (
              <g key={s.name}>
                <text x={0} y={i * ROW + 15} className="fill-ink-faint font-mono text-mono-label">
                  {s.name}
                </text>
                <line
                  x1={LEFT}
                  y1={i * ROW + 11}
                  x2={WIDTH - 8}
                  y2={i * ROW + 11}
                  className="stroke-hairline"
                  strokeWidth={1}
                />
                {started ? (
                  <rect
                    x={LEFT + s.from * scale}
                    y={i * ROW + 4}
                    width={Math.max(2, (end - s.from) * scale)}
                    height={14}
                    className={style === STYLES[2] ? "fill-ink-secondary" : "fill-link"}
                  />
                ) : null}
              </g>
            );
          })}
          <line
            x1={LEFT + clock * scale}
            y1={0}
            x2={LEFT + clock * scale}
            y2={ROW * 3 + 4}
            className="stroke-ink"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          {[0, 2, 4, 6].map((t) => (
            <text
              key={t}
              x={LEFT + t * scale}
              y={ROW * 3 + 20}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {t}
            </text>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Loop's clock">{`${clock} s`}</Reading>
          <Reading label="Threads">1</Reading>
        </Readout>
      </div>
      <Printed
        text={prints
          .slice(0, shown)
          .map((p) => p.line)
          .join("\n")}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        Each bar is a coroutine from its start to its done, {style === STYLES[2] ? "holding the thread" : "awaiting"}{" "}
        its sleep; the dashed line is the loop&rsquo;s clock. {loopWords(style, wait, shown)}
      </p>
    </div>
  );
}

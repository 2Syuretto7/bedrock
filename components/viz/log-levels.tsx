"use client";

import { useState } from "react";
import { LOG_CALLS, fate, logged, loggingSource, type Level, type Levels } from "@/lib/viz/logging";
import { Choice, CodeLines, Printed } from "./controls";

const TRAIN: Level[] = ["DEBUG", "INFO", "WARNING", "ERROR"];
const DATA: Level[] = ["NOTSET", "DEBUG", "WARNING", "ERROR"];
const HANDLER: Level[] = ["DEBUG", "INFO", "WARNING"];

const WORDS = {
  printed: "Printed",
  logger: "Dropped by its logger",
  handler: "Dropped by the handler",
} as const;

/**
 * Two loggers, train and its child train.data, one handler on train, and
 * six messages. Choose each logger's level and the handler's, and see which
 * messages are printed and, for each that is not, what dropped it: the
 * level of the logger it was logged on, or the handler's. A parent's level
 * is never checked for a child's message. Built for the lesson on logging
 * and flaky tests.
 */
export function LogLevels() {
  const [levels, setLevels] = useState<Levels>({ train: "DEBUG", data: "NOTSET", handler: "INFO" });
  const set = (key: keyof Levels) => (value: Level) => setLevels((l) => ({ ...l, [key]: value }));
  const fates = LOG_CALLS.map((c) => fate(c, levels));
  const childOverride =
    levels.data !== "NOTSET" &&
    fates.some((f, i) => f === "printed" && LOG_CALLS[i].logger === "train.data" && LOG_CALLS[i].level === "DEBUG") &&
    levels.train !== "DEBUG";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Choice label="train's level" options={TRAIN} value={levels.train} onChange={set("train")} />
        <Choice label="train.data's level" options={DATA} value={levels.data} onChange={set("data")} />
        <Choice label="The handler's level" options={HANDLER} value={levels.handler} onChange={set("handler")} />
      </div>
      <CodeLines lines={loggingSource(levels)} label="train_log.py" />
      <ol className="flex flex-col border-t border-hairline" aria-label="What becomes of each message">
        {LOG_CALLS.map((c, i) => (
          <li
            key={i}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-hairline py-2 font-mono text-small"
          >
            <span className={fates[i] === "printed" ? "text-ink" : "text-ink-faint"}>
              {c.level} {c.logger}: {c.message}
            </span>
            <span
              className={`text-mono-label uppercase ${fates[i] === "printed" ? "text-active-ink" : "text-ink-faint"}`}
            >
              {WORDS[fates[i]]}
            </span>
          </li>
        ))}
      </ol>
      <Printed text={logged(levels).join("\n")} label="Standard error" />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {levels.data === "NOTSET"
          ? `train.data's level is NOTSET, so its messages are judged by train's level, ${levels.train}.`
          : childOverride
            ? `train.data's own level, ${levels.data}, lets its debug message through, and train's level, ${levels.train}, is never checked for it: only the handler's is.`
            : `train.data judges its own messages at ${levels.data}; those it passes go up to train's handler, which checks its own level, ${levels.handler}.`}
      </p>
    </div>
  );
}

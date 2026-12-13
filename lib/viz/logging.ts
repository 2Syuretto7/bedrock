/**
 * Logging, worked out for its visual: a training script's loggers, train
 * and its child train.data, one handler on train, and six messages. A
 * message is printed if its level reaches the effective level of the logger
 * it was logged on, which is the logger's own level or, if that is NOTSET,
 * its parent's, and then the level of the handler it reaches. A parent's
 * own level is never checked for a message that comes up from a child.
 * tests/unit/viz-testing.test.ts runs the program with every choice of
 * levels in real Python and checks every line it prints. Pure, and safe to
 * send to the browser.
 */

export const LEVELS = { NOTSET: 0, DEBUG: 10, INFO: 20, WARNING: 30, ERROR: 40, CRITICAL: 50 } as const;
export type Level = keyof typeof LEVELS;

export type LogCall = { logger: "train" | "train.data"; level: Exclude<Level, "NOTSET">; message: string };

export const LOG_CALLS: LogCall[] = [
  { logger: "train.data", level: "DEBUG", message: "opened shard 3 of 8" },
  { logger: "train.data", level: "WARNING", message: "shard 3: 12 rows had no label" },
  { logger: "train", level: "INFO", message: "step 100: loss 2.31" },
  { logger: "train", level: "DEBUG", message: "learning rate 0.0003" },
  { logger: "train", level: "ERROR", message: "step 140: loss is nan" },
  { logger: "train.data", level: "INFO", message: "prefetching shard 4" },
];

export type Levels = { train: Level; data: Level; handler: Level };

const variable = (logger: LogCall["logger"]) => (logger === "train" ? "log" : "data");

/** The program, train_log.py, with the three levels chosen. */
export function loggingSource(levels: Levels): string[] {
  return [
    "import logging",
    "",
    "handler = logging.StreamHandler()",
    `handler.setLevel(logging.${levels.handler})`,
    'handler.setFormatter(logging.Formatter("%(levelname)s %(name)s: %(message)s"))',
    'log = logging.getLogger("train")',
    `log.setLevel(logging.${levels.train})`,
    "log.addHandler(handler)",
    'data = logging.getLogger("train.data")',
    `data.setLevel(logging.${levels.data})`,
    "",
    ...LOG_CALLS.map((c) => `${variable(c.logger)}.${c.level.toLowerCase()}(${JSON.stringify(c.message)})`),
  ];
}

export type Fate = "printed" | "logger" | "handler";

/** What becomes of a message: printed, dropped by the logger it was logged on, or dropped by the handler. */
export function fate(call: LogCall, levels: Levels): Fate {
  // NOTSET hands the decision up the tree: train.data to train, and train to the root, which is at WARNING.
  const chain: Level[] =
    call.logger === "train.data" ? [levels.data, levels.train, "WARNING"] : [levels.train, "WARNING"];
  const effective = chain.find((l) => l !== "NOTSET") ?? "WARNING";
  if (LEVELS[call.level] < LEVELS[effective]) return "logger";
  if (LEVELS[call.level] < LEVELS[levels.handler]) return "handler";
  return "printed";
}

/** What the program writes to standard error, a line for each message printed. */
export function logged(levels: Levels): string[] {
  return LOG_CALLS.filter((c) => fate(c, levels) === "printed").map((c) => `${c.level} ${c.logger}: ${c.message}`);
}

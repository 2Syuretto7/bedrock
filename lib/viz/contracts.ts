/**
 * Errors and contracts, worked out for its visual: a learning-rate schedule
 * read from a settings file, with or without checks where the settings come
 * in. Each bad file either stops the program at the boundary, with a
 * message naming the setting, or gets through: to fail deep inside, far
 * from its cause, or never to fail and print a wrong answer.
 * tests/unit/viz-design.test.ts runs every pair in real Python and reads
 * the frames of each traceback. Pure, and safe to send to the browser.
 */

export const SETTINGS = ["good", "lr missing", "warmup equals steps", "negative lr"] as const;
export type Settings = (typeof SETTINGS)[number];

export const CHECKING = ["no checks", "checks at the boundary"] as const;
export type Checking = (typeof CHECKING)[number];

/** The settings file each choice gives. */
export const SETTINGS_TEXT: Record<Settings, string[]> = {
  good: ["lr = 0.1", "warmup = 100", "steps = 1000"],
  "lr missing": ["warmup = 100", "steps = 1000"],
  "warmup equals steps": ["lr = 0.1", "warmup = 100", "steps = 100"],
  "negative lr": ["lr = -0.1", "warmup = 100", "steps = 1000"],
};

const CHECKS = [
  '    for key in ("lr", "warmup", "steps"):',
  "        if key not in config:",
  '            raise ValueError(f"missing setting: {key}")',
  '    if config["lr"] <= 0:',
  "        raise ValueError(f\"lr must be positive, got {config['lr']}\")",
  '    if not 0 < config["warmup"] < config["steps"]:',
  '        raise ValueError(f"need 0 < warmup < steps, got {config}")',
];

/** The program: read the settings, then use them, with or without checks as they come in. */
export function scheduleLines(settings: Settings, checking: Checking): string[] {
  return [
    `TEXT = "${SETTINGS_TEXT[settings].join("\\n")}"`,
    "",
    "",
    "def load_config(text):",
    "    config = {}",
    "    for line in text.splitlines():",
    '        key, value = line.split("=")',
    "        config[key.strip()] = float(value)",
    ...(checking === "checks at the boundary" ? CHECKS : []),
    "    return config",
    "",
    "",
    "def lr_at(step, config):",
    '    warmup = config["warmup"]',
    "    if step < warmup:",
    '        return config["lr"] * step / warmup',
    '    return config["lr"] * (config["steps"] - step) / (config["steps"] - warmup)',
    "",
    "",
    "config = load_config(TEXT)",
    "print([round(lr_at(s, config), 4) for s in (0, 50, 100, 150)])",
  ];
}

export type ScheduleRun = {
  /** What the program prints, or the last line of its traceback. */
  printed: string[];
  /** Where its traceback says each call was, outermost first, as "line 20, in lr_at". */
  frames: string[];
  caught: "fine" | "boundary" | "deep" | "never";
  note: string;
};

/** What the program does with these settings, and why. */
export function scheduleRun(settings: Settings, checking: Checking): ScheduleRun {
  const shift = checking === "checks at the boundary" ? CHECKS.length : 0;
  if (settings === "good")
    return {
      printed: ["[0.0, 0.05, 0.1, 0.0944]"],
      frames: [],
      caught: "fine",
      note: "Good settings pass any checks, and the schedule warms up to 0.1 over 100 steps, then falls towards 0.",
    };
  if (shift > 0) {
    const [message, line] =
      settings === "lr missing"
        ? ["ValueError: missing setting: lr", 11]
        : settings === "negative lr"
          ? ["ValueError: lr must be positive, got -0.1", 13]
          : ["ValueError: need 0 < warmup < steps, got {'lr': 0.1, 'warmup': 100.0, 'steps': 100.0}", 15];
    return {
      printed: [message as string],
      frames: [`line ${19 + shift}, in <module>`, `line ${line}, in load_config`],
      caught: "boundary",
      note: "The settings are checked as they come in, so the program stops at once, in load_config, with a message that names the setting and its value. Nothing past the boundary ever sees bad settings.",
    };
  }
  if (settings === "lr missing")
    return {
      printed: ["KeyError: 'lr'"],
      frames: ["line 20, in <module>", "line 15, in lr_at"],
      caught: "deep",
      note: "Nothing checks the settings as they come in, so the program fails later, inside lr_at, with KeyError: 'lr'. The traceback points at the arithmetic, not at the file that left the setting out.",
    };
  if (settings === "warmup equals steps")
    return {
      printed: ["ZeroDivisionError: division by zero"],
      frames: ["line 20, in <module>", "line 16, in lr_at"],
      caught: "deep",
      note: "Steps 0 and 50 are fine; at step 100 the schedule divides by steps minus warmup, which is 0. The error is far from its cause: a settings file whose warmup is as long as the whole run.",
    };
  return {
    printed: ["[-0.0, -0.05, -0.1, -0.0944]"],
    frames: [],
    caught: "never",
    note: "Nothing fails at all: a negative learning rate is a number like any other, and training would climb the loss instead of descending it. The worst bugs raise no error.",
  };
}

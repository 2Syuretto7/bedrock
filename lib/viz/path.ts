/**
 * How bash finds the program for a command, for the visual of the lesson on
 * the environment: a name with a slash is run as it is, and any other name
 * is looked for in each folder of PATH in turn, skipping files without
 * their x bit, until one is found. What each search finds, prints and
 * leaves in $? is held against real bash in tests/unit/viz-path.test.ts.
 */

export const HOME = "/home/arnav";
export const WORK = `${HOME}/work`;

/** A program on disk: whether its x bit is set, and the line it prints. */
export type Program = { exec: boolean; prints: string };

/** Every program in the visual's folders, by its full path. */
export const PROGRAMS: Record<string, Program> = {
  [`${HOME}/bin/tool`]: { exec: true, prints: "my own tool" },
  [`${HOME}/bin/draft`]: { exec: false, prints: "a draft" },
  "/usr/local/bin/tool": { exec: true, prints: "the installed tool" },
  "/usr/bin/report": { exec: true, prints: "a report" },
  [`${WORK}/tool`]: { exec: true, prints: "the tool in this folder" },
};

export const PATHS = [
  { title: "The usual", path: "/usr/local/bin:/usr/bin:/bin" },
  { title: "Yours first", path: `${HOME}/bin:/usr/local/bin:/usr/bin:/bin` },
  { title: "Yours last", path: `/usr/local/bin:/usr/bin:/bin:${HOME}/bin` },
] as const;

export const COMMANDS = ["tool", "report", "draft", "./tool", "nope"] as const;

export type Look = { at: string; found: "none" | "not executable" | "runs" };
export type Search = { looks: Look[]; ran: string | null; printed: string; error: string | null; status: number };

/** What bash does with a command name, under a PATH, from the work folder. */
export function search(name: string, path: string): Search {
  const looks: Look[] = [];
  let denied: string | null = null;
  const places = name.includes("/")
    ? [`${WORK}/${name.replace(/^\.\//, "")}`]
    : path.split(":").map((d) => `${d}/${name}`);
  for (const at of places) {
    const p = PROGRAMS[at];
    if (!p) {
      looks.push({ at, found: "none" });
      continue;
    }
    if (!p.exec) {
      looks.push({ at, found: "not executable" });
      denied ??= at;
      if (name.includes("/")) break;
      continue;
    }
    looks.push({ at, found: "runs" });
    return { looks, ran: at, printed: `${p.prints}\n`, error: null, status: 0 };
  }
  if (denied) return { looks, ran: null, printed: "", error: `${denied}: Permission denied`, status: 126 };
  return {
    looks,
    ran: null,
    printed: "",
    error: name.includes("/") ? `${name}: No such file or directory` : `${name}: command not found`,
    status: 127,
  };
}

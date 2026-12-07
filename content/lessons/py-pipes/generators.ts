import "server-only";
import { nth, number, quick, shell, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { byteOrder, runSession } from "@/lib/viz/shell";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** What the last line of a session prints, as the shell lessons' visuals work it out (and real bash checks). */
const lastPrinted = (commands: string[]) => runSession(commands).at(-1)!.printed.replace(/\n$/, "");

const FILES = ["notes.txt", "plan.md", "data.csv", "todo.txt", "log.txt", "report.md", "marks.csv", "ideas.txt"];
const WORDS = ["red", "tea", "milk", "rice", "kiwi", "plum", "fig", "lime", "date", "pear"];
const NAMES = ["asha", "kabir", "meera", "ravi", "diya", "arjun"];
const PAGES = ["/map", "/lessons", "/settings"];

/** Distinct wrong answers, none of them the right one, as many as there are up to three. */
const others = (right: string, wrong: string[]) => [...new Set(wrong)].filter((w) => w !== right).slice(0, 3);

function until<T>(rng: Rng, make: (rng: Rng) => T, ok: (t: T) => boolean): T {
  for (;;) {
    const t = make(rng);
    if (ok(t)) return t;
  }
}

/** Some files that are there and some that are not, named in a random order. */
function files(rng: Rng) {
  const names = rng.shuffle(FILES);
  const there = names.slice(0, rng.int(1, 3));
  const missing = names.slice(3, 3 + rng.int(1, 2));
  const listed = rng.shuffle([...there, ...missing]);
  return { there, missing, listed };
}

const sorted = (xs: string[]) => [...xs].sort(byteOrder).join("\n");

const templates: Generator[] = [
  // Streams, redirection and exit status.
  quick({
    id: "py.pipes.where",
    concept: "py.shell-streams",
    slot: "pp-redirect",
    seconds: 45,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const f = files(r);
          const right = sorted(f.there);
          const wrong = others(right, [
            sorted(f.listed),
            sorted(f.missing),
            f.listed.filter((n) => f.there.includes(n)).join("\n"),
            `${right}\nerr.txt`,
          ]);
          return { ...f, right, wrong };
        },
        (m) => m.wrong.length === 3,
      );
      const viaFile = rng.pick([true, false]);
      const ls = `ls ${made.listed.join(" ")}`;
      const commands = viaFile
        ? [`touch ${made.there.join(" ")}`, `${ls} > out.txt 2> err.txt`, "cat out.txt"]
        : [`touch ${made.there.join(" ")}`, `${ls} 2> err.txt`];
      const item = shell(lines(commands), made.right, {
        explanation: `ls lists the files that are there, ${made.there.join(", ")}, in order, on standard output${
          viaFile ? ", which goes into out.txt for cat to print" : ", which still reaches the screen"
        }. Its complaints about ${made.missing.join(" and ")} go to standard error, into err.txt.`,
        hints: ["Which names are files that touch made?", "Which stream does 2> catch?"],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  quick({
    id: "py.pipes.status",
    concept: "py.shell-streams",
    slot: "pp-status",
    seconds: 50,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const [file, other] = r.shuffle(FILES);
          const words = r.shuffle(WORDS).slice(0, 3);
          const rows = words.map((w) => {
            const ok = r.pick([true, false]);
            const and = r.pick([true, false]);
            const test = ok ? `ls ${file} > /dev/null` : `ls ${other} 2> /dev/null`;
            return { w, ok, and, line: `${test} ${and ? "&&" : "||"} echo ${w}` };
          });
          const printed = (pick: (row: (typeof rows)[number]) => boolean) =>
            rows
              .filter(pick)
              .map((row) => row.w)
              .join("\n");
          const right = printed((row) => row.ok === row.and);
          const wrong = others(right, [
            printed((row) => row.ok !== row.and),
            printed((row) => row.ok),
            printed(() => true),
            printed((row) => row.and),
          ]).filter((w) => w !== "");
          return { file, rows, right, wrong };
        },
        (m) => m.right !== "" && m.wrong.length === 3,
      );
      const item = shell(lines([`touch ${made.file}`, ...made.rows.map((row) => row.line)]), made.right, {
        explanation: `Only ${made.file} is there, so ls succeeds on it and fails on anything else. && runs its echo after a success, and || after a failure: ${made.rows
          .map((row) => `${row.w} ${row.ok === row.and ? "is" : "is not"} printed`)
          .join(", ")}.`,
        hints: ["Which ls lines succeed?", "&& runs after a success; || after a failure."],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  short({
    id: "py.pipes.count-errors",
    concept: "py.shell-streams",
    slot: "pp-redirect",
    seconds: 45,
    make(rng) {
      const f = files(rng);
      const counted = rng.pick(["err.txt", "out.txt"] as const);
      const n = counted === "err.txt" ? f.missing.length : f.there.length;
      return number("What does this session print?", n, {
        code: lines([
          `touch ${f.there.join(" ")}`,
          `ls ${f.listed.join(" ")} > out.txt 2> err.txt`,
          `wc -l < ${counted}`,
        ]),
        lang: "shell",
        run: "stdout",
        explanation: `ls prints one line on standard output, into out.txt, for each file that is there (${f.there.length}), and one complaint on standard error, into err.txt, for each that is not (${f.missing.length}). wc -l counts the lines of ${counted}: ${n}.`,
        hints: ["Which names are files?", `What goes into ${counted}?`],
      });
    },
  }),

  // Pipes and filters.
  quick({
    id: "py.pipes.distinct",
    concept: "py.shell-pipes",
    slot: "pp-pipelines",
    seconds: 50,
    make(rng) {
      const [a, b, c, d] = rng.shuffle(WORDS);
      const pattern = rng.pick([
        [a, a, b, a, c, b],
        [a, b, b, a, c, c, a],
        [c, a, a, b, c, b],
        [a, b, a, a, b, c],
        [a, b, a, b, a],
        [b, a, a, b, b, a],
        [a, b, c, a, d, b, c],
        [d, a, d, b, c, c, a],
      ]);
      const distinct = new Set(pattern).size;
      const pipeline = rng.pick(["sort f.txt | uniq | wc -l", "uniq f.txt | wc -l", "sort f.txt | uniq -c | wc -l"]);
      const commands = [`printf '%s\\n' ${pattern.join(" ")} > f.txt`, pipeline];
      const right = lastPrinted(commands);
      const runs = String(pattern.filter((w, i) => i === 0 || w !== pattern[i - 1]).length);
      const wrong = others(right, [
        runs,
        String(distinct),
        String(pattern.length),
        String(pattern.length - 1),
        String(distinct + 1),
      ]);
      const item = shell(lines(commands), right, {
        explanation: pipeline.startsWith("sort")
          ? `sort puts equal lines next to each other, so uniq keeps one of each of the ${distinct} words, and wc -l counts ${right}.`
          : `Without sort, uniq only merges equal lines that sit next to each other, so it keeps one line for each run: ${right}.`,
        hints: ["Is the input sorted before uniq sees it?", "uniq only merges neighbours."],
      });
      return { ...item, wrong };
    },
  }),
  quick({
    id: "py.pipes.grep",
    concept: "py.shell-pipes",
    slot: "pp-filters",
    seconds: 45,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const rows = Array.from({ length: r.int(5, 7) }, () => `${r.pick(NAMES)} ${r.pick(PAGES)}`);
          const page = r.pick(PAGES);
          const kind = r.pick(["count", "invert", "c"] as const);
          const line =
            kind === "count"
              ? `grep ${page} log.txt | wc -l`
              : kind === "invert"
                ? `grep -v ${page} log.txt | wc -l`
                : `grep -c ${page} log.txt`;
          const commands = [`printf '%s\\n' ${rows.map((x) => `"${x}"`).join(" ")} > log.txt`, line];
          const hits = rows.filter((x) => x.includes(page)).length;
          const right = lastPrinted(commands);
          const wrong = others(right, [
            String(kind === "invert" ? hits : rows.length - hits),
            String(rows.length),
            String(Number(right) + 1),
            String(Math.max(0, Number(right) - 1)),
          ]);
          return { commands, page, kind, hits, rows, right, wrong };
        },
        (m) => m.hits > 0 && m.hits < m.rows.length && m.wrong.length === 3,
      );
      const item = shell(lines(made.commands), made.right, {
        explanation: `${made.hits} of the ${made.rows.length} lines have ${made.page} in them. ${
          made.kind === "invert" ? `grep -v keeps the other ${made.right}` : `grep keeps those ${made.right}`
        }, and ${made.kind === "c" ? "-c prints how many" : "wc -l counts them"}.`,
        hints: [`Which lines have ${made.page} in them?`, ...(made.kind === "invert" ? ["What does -v do?"] : [])],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  short({
    id: "py.pipes.nth",
    concept: "py.shell-pipes",
    slot: "pp-filters",
    seconds: 50,
    make(rng) {
      const words = rng.shuffle(WORDS).slice(0, 6);
      const k = rng.int(2, 5);
      const first = rng.pick(["", "sort f.txt | ", "sort -r f.txt | "]);
      const line = first === "" ? `head -n ${k} f.txt | tail -n 1` : `${first}head -n ${k} | tail -n 1`;
      const commands = [`printf '%s\\n' ${words.join(" ")} > f.txt`, line];
      const right = lastPrinted(commands);
      return shell(lines(commands), right, {
        explanation: `${first === "" ? "The lines in the file's order" : first.startsWith("sort -r") ? "Sorted in reverse" : "Sorted"}, head keeps the first ${k}, and tail -n 1 keeps the last of those: line ${k}, ${right}.`,
        hints: ["Write the lines out in the order head sees them.", `Which line is the ${nth(k)}?`],
      });
    },
  }),
];

export const generators = generated(templates);

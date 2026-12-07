import "server-only";
import { number, quick, shell, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { byteOrder, HOME, resolvePath, runSession } from "@/lib/viz/shell";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A Python expression for the folder an absolute path names, with . and .. worked out. */
const normal = (path: string) => `__import__("posixpath").normpath(${JSON.stringify(path)})`;

/** What the last line of a session prints, as the shell lesson's visual works it out (and real bash checks). */
const lastPrinted = (commands: string[]) => runSession(commands).at(-1)!.printed.replace(/\n$/, "");

const FOLDERS = ["maths", "python", "notes", "data", "runs", "tests", "docs", "week1", "week2", "drafts"];
const FILES = ["notes.txt", "plan.md", "data.csv", "todo.txt", "log.txt", "report.md", "marks.csv", "ideas.txt"];
const WORDS = ["red", "green", "blue", "tea", "milk", "rice", "seven", "nine", "north", "south"];

/** Distinct wrong answers, none of them the right one, as many as there are up to three. */
const others = (right: string, wrong: string[]) => [...new Set(wrong)].filter((w) => w !== right).slice(0, 3);

/** Picks again until `ok` holds, so a question always has its three wrong options. */
function until<T>(rng: Rng, make: (rng: Rng) => T, ok: (t: T) => boolean): T {
  for (;;) {
    const t = make(rng);
    if (ok(t)) return t;
  }
}

const templates: Generator[] = [
  // The working directory and paths.
  quick({
    id: "py.shell.absolute",
    concept: "py.shell-paths",
    slot: "sh-relative",
    seconds: 40,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const depth = r.int(2, 3);
          const below = r.shuffle(FOLDERS).slice(0, depth + 2);
          const cwd = `${HOME}/work/${below.slice(0, depth).join("/")}`;
          const ups = r.int(1, depth);
          const names = below.slice(depth, depth + r.int(1, 2));
          const rel = [...Array(ups).fill(".."), ...names].join("/");
          const right = resolvePath(cwd, rel);
          const withUps = (k: number) => resolvePath(cwd, [...Array(k).fill(".."), ...names].join("/"));
          const wrong = others(right, [
            `${cwd}/${names.join("/")}`,
            withUps(ups + 1),
            ...(ups > 1 ? [withUps(ups - 1)] : []),
            `${HOME}/${names.join("/")}`,
          ]);
          return { cwd, rel, right, wrong };
        },
        (m) => m.wrong.length === 3,
      );
      const item = word(`You are in ${made.cwd}. Which absolute path does ${made.rel} name?`, made.right, {
        check: normal(`${made.cwd}/${made.rel}`),
        explanation: `Start at ${made.cwd} and read ${made.rel} a name at a time: each .. goes up one folder, and each name goes into it. That ends at ${made.right}.`,
        hints: ["How many folders up do the .. take you?", "Then go down into each name in turn."],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  quick({
    id: "py.shell.cd-ls",
    concept: "py.shell-paths",
    slot: "sh-where",
    seconds: 45,
    make(rng) {
      const [top, a, b, a1, a2, b1] = rng.shuffle(FOLDERS).slice(0, 6);
      const start = [`mkdir -p ${top}/${a}/${a1} ${top}/${a}/${a2} ${top}/${b}/${b1}`, `cd ${top}/${a}/${a1}`];
      const moves = ["..", "../..", `../../${b}`];
      const move = rng.pick(moves);
      const out = (m: string) => lastPrinted([...start, `cd ${m}`, "ls"]);
      const right = out(move);
      const wrong = others(right, [...moves.map(out), [a, b, top].sort(byteOrder).join("\n"), a1]);
      const item = shell(lines([...start, `cd ${move}`, "ls"]), right, {
        explanation: `After cd ${top}/${a}/${a1}, the shell is in ${a1}. cd ${move} moves it to ${
          move === ".." ? a : move === "../.." ? top : b
        }, and ls lists what that folder holds.`,
        hints: ["Which folder is the shell in before the last cd?", "Each .. goes up one folder."],
      });
      return { ...item, wrong };
    },
  }),
  short({
    id: "py.shell.cd-chain",
    concept: "py.shell-paths",
    slot: "sh-relative",
    seconds: 60,
    make(rng) {
      const depth = rng.int(1, 3);
      const names = rng.shuffle(FOLDERS);
      const cwd = `${HOME}/work/${names.slice(0, depth).join("/")}`;
      const steps = rng.int(2, 3);
      const pool = names.slice(depth);
      const moves: string[] = [];
      for (let i = 0; i < steps; i++) {
        const kind = rng.pick(["up", "upInto", "into", "home"] as const);
        const name = pool[i];
        moves.push(kind === "up" ? ".." : kind === "upInto" ? `../${name}` : kind === "into" ? name : `~/${name}`);
      }
      let at = cwd;
      let joined = cwd;
      for (const m of moves) {
        at = resolvePath(at, m);
        joined = m.startsWith("~") ? HOME + m.slice(1) : `${joined}/${m}`;
      }
      const list = moves.map((m) => `\`cd ${m}\``);
      return word(
        `Your home folder is ${HOME}, and you are in ${cwd}. You type ${list.slice(0, -1).join(", then ")}, then ${list.at(-1)}, and every folder they name is there. What is the absolute path of the folder you end in?`,
        at,
        {
          ...(at !== "/" ? { accept: [`${at}/`] } : {}),
          check: normal(joined),
          explanation: `Follow each cd from where the one before left you: ${moves.map((m, i) => `cd ${m} goes to ${moves.slice(0, i + 1).reduce((p, x) => resolvePath(p, x), cwd)}`).join("; ")}.`,
          hints: [
            "Each relative path starts from where the last cd left you.",
            "A path starting with ~ starts from home.",
          ],
        },
      );
    },
  }),
  short({
    id: "py.shell.ups",
    concept: "py.shell-paths",
    slot: "sh-relative",
    seconds: 45,
    make(rng) {
      const names = rng.shuffle(FOLDERS);
      const shared = rng.int(1, 2);
      const fromDepth = rng.int(1, 3);
      const toDepth = rng.int(1, 2);
      const root = `${HOME}/${names.slice(0, shared).join("/")}`;
      const from = `${root}/${names.slice(shared, shared + fromDepth).join("/")}`;
      const to = `${root}/${names.slice(shared + fromDepth, shared + fromDepth + toDepth).join("/")}`;
      return number(
        `You are in ${from}. How many .. does the shortest relative path from there to ${to} start with?`,
        fromDepth,
        {
          check: `__import__("posixpath").relpath(${JSON.stringify(to)}, ${JSON.stringify(from)}).split("/").count("..")`,
          explanation: `The two paths share ${root}. From ${from}, it takes ${fromDepth} .. to climb back to it, and then the names down to the other folder.`,
          hints: ["What is the deepest folder the two paths share?", "Count the names of your path after it."],
        },
      );
    },
  }),

  // Files and folders.
  quick({
    id: "py.shell.files-ls",
    concept: "py.shell-files",
    slot: "sh-move",
    seconds: 50,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const names = r.shuffle(FILES);
          const [x, y, z, n1, n2] = names;
          const first = r.pick(["cp", "rm"] as const);
          const op1 = first === "cp" ? `cp ${x} ${n1}` : `rm ${x}`;
          const moved = r.pick(first === "cp" ? [y, n1] : [y, z]);
          const op2 = `mv ${moved} ${n2}`;
          const session = (one: string, two: string) => [`touch ${x} ${y} ${z}`, one, two, "ls"];
          const right = lastPrinted(session(op1, op2));
          const asCopy = op2.replace("mv", "cp");
          const wrong = others(right, [
            lastPrinted(session(op1, asCopy)),
            first === "cp" ? lastPrinted(session(op1.replace("cp", "mv"), op2)) : lastPrinted(session("touch", op2)),
            [x, y, z].sort(byteOrder).join("\n"),
            right.split("\n").reverse().join("\n"),
          ]);
          return { commands: session(op1, op2), right, wrong, first, moved };
        },
        (m) => m.wrong.length === 3,
      );
      const item = shell(lines(made.commands), made.right, {
        explanation: `${
          made.first === "cp"
            ? "cp leaves the first file where it was and makes a second."
            : "rm deletes the file for good."
        } mv then renames ${made.moved}, so nothing is left under its old name. ls prints what remains, in order.`,
        hints: ["Which of cp and mv leaves the first file where it was?", "ls prints names in order, one a line here."],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  quick({
    id: "py.shell.redirect",
    concept: "py.shell-files",
    slot: "sh-make",
    seconds: 45,
    make(rng) {
      const pattern = rng.pick([
        [">", ">>", ">", ">>"],
        [">", ">", ">>"],
        [">", ">>", ">", ">>", ">>"],
        [">", ">>", ">>", ">", ">>"],
      ]);
      const words = rng.shuffle(WORDS).slice(0, pattern.length);
      const file = rng.pick(["f.txt", "out.txt", "list.txt"]);
      const commands = [...pattern.map((op, i) => `echo ${words[i]} ${op} ${file}`), `cat ${file}`];
      const last = pattern.lastIndexOf(">");
      const right = words.slice(last).join("\n");
      const wrong = others(right, [words.join("\n"), words.at(-1)!, words.slice(last).reverse().join("\n")]);
      const item = shell(lines(commands), right, {
        explanation: `Each > empties the file before writing, so only what comes from the last > on is left: ${words[last]}, then each later >> adds a line at the end.`,
        hints: ["Find the last line that uses a single >.", "What does > do to what the file held before?"],
      });
      return { ...item, wrong };
    },
  }),
  short({
    id: "py.shell.files-count",
    concept: "py.shell-files",
    slot: "sh-move",
    seconds: 60,
    make(rng) {
      const folder = rng.pick(["box", "inbox", "work2", "store"]);
      const names = rng.shuffle(FILES);
      const count = rng.int(3, 4);
      const made = names.slice(0, count);
      const [copied, moved, removed] = rng.shuffle(made);
      const commands = [
        `mkdir ${folder}`,
        `touch ${made.map((n) => `${folder}/${n}`).join(" ")}`,
        `cp ${folder}/${copied} ${folder}/${names[count]}`,
        `mv ${folder}/${moved} .`,
        `rm ${folder}/${removed}`,
        `ls ${folder}`,
      ];
      const n = runSession(commands).at(-1)!.printed.split("\n").length - 1;
      return number("How many names does the last line of this session print?", n, {
        code: lines(commands),
        lang: "shell",
        run: "lines",
        explanation: `${count} files are made in ${folder}. cp adds one more there, mv takes one out to the working directory, and rm deletes one: ${count} + 1 - 1 - 1 = ${n}.`,
        hints: [
          "Which commands add a file to the folder, and which take one away?",
          "Does mv to . leave a file in the folder?",
        ],
      });
    },
  }),
];

export const generators = generated(templates);

import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listRepr, strRepr } from "@/lib/viz/python";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const WORDS = ["tea", "milk", "jam", "bread", "rice", "dal", "salt", "eggs", "figs", "oats"];
const FILES = ["log.txt", "notes.txt", "out.txt", "list.txt", "data.txt"];

/** n different words, in a random order. */
const words = (rng: Rng, n: number) => rng.shuffle(WORDS).slice(0, n);

/** A string as Python writes it in code, with \n for each newline. */
const literal = (s: string) => `"${s.replace(/\n/g, "\\n")}"`;

const templates: Generator[] = [
  // Writing files.
  quick({
    id: "py.files-write.modes",
    concept: "py.files-write",
    slot: "fw-modes",
    seconds: 45,
    make(rng) {
      const file = rng.pick(FILES);
      const ws = words(rng, 3);
      // The first block always writes; then the second and third each write afresh or append.
      const modes = ["w", rng.pick(["w", "a"]), rng.pick(["w", "a"])];
      let kept: string[] = [];
      const code: string[] = [];
      ws.forEach((w, k) => {
        code.push(`with open("${file}", "${modes[k]}") as f:`, `    f.write("${w}\\n")`);
        kept = modes[k] === "w" ? [w] : [...kept, w];
      });
      code.push(`with open("${file}") as f:`, "    print(f.read())");
      const right = kept.join("\n");
      const item = output(lines(code), right, {
        explanation: `"w" empties the file before it writes and "a" adds to the end, so the file ends holding ${kept.join(", then ")}.`,
        hints: ['Which blocks open the file with "w"?', 'Start from the last "w": what is written from there on?'],
      });
      return {
        ...item,
        wrong: mistakes(right, [ws.join("\n"), ws[2], [...kept].reverse().join("\n"), ws.slice(1).join("\n")]),
      };
    },
  }),
  quick({
    id: "py.files-write.joined",
    concept: "py.files-write",
    slot: "fw-write",
    seconds: 45,
    make(rng) {
      const ws = words(rng, rng.int(2, 3));
      const after = rng.pick(["", " ", "\n", ","] as const);
      const ending = rng.pick([true, false]);
      const text = ws.map((w) => w + after).join("") + (ending ? "\n" : "");
      const code = [
        'with open("a.txt", "w") as f:',
        `    for w in ${listRepr(ws)}:`,
        after === "" ? "        f.write(w)" : `        f.write(w + ${literal(after)})`,
        ...(ending ? ['    f.write("\\n")'] : []),
        'with open("a.txt") as f:',
        "    print(repr(f.read()))",
      ];
      const right = strRepr(text);
      const item = output(lines(code), right, {
        explanation: `write adds nothing of its own, so the file holds each word followed by ${after === "" ? "nothing" : after === "\n" ? "a newline" : `${strRepr(after)}`}${ending ? ", then one newline at the end" : ""}: ${right}.`,
        hints: ["What is written after each word?", "Does write add a newline of its own?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          strRepr(ws.map((w) => `${w}\n`).join("")),
          strRepr(ws.join(after) + (ending ? "\n" : "")),
          strRepr(text.replace(/\n$/, "")),
          strRepr(ws.join(" ") + "\n"),
          strRepr(ws.join("")),
        ]),
      };
    },
  }),
  short({
    id: "py.files-write.lines",
    concept: "py.files-write",
    slot: "fw-modes",
    seconds: 60,
    make(rng) {
      const blocks = rng.int(2, 4);
      const code: string[] = [];
      let count = 0;
      const lastW: number[] = [];
      for (let k = 0; k < blocks; k++) {
        const mode = k === 0 ? "w" : rng.pick(["w", "a", "a"]);
        const n = rng.int(1, 3);
        code.push(
          `with open("out.txt", "${mode}") as f:`,
          `    for i in range(${n}):`,
          '        f.write(f"line {i}\\n")',
        );
        count = mode === "w" ? n : count + n;
        if (mode === "w") lastW.push(k + 1);
      }
      return number("How many lines does `out.txt` hold once this program has run?", count, {
        code: lines(code),
        explanation: `The last block that opens the file with "w" is block ${lastW.at(-1)}, which empties it first; from there on each block's lines are added, ${count} in all.`,
        hints: ['Find the last block that opens with "w".', "Count the lines written from that block on."],
        run: { value: 'len(open("out.txt").readlines())' },
      });
    },
  }),

  // Reading files.
  quick({
    id: "py.files-read.readers",
    concept: "py.files-read",
    slot: "rd-read",
    seconds: 40,
    make(rng) {
      const ws = words(rng, rng.int(2, 3));
      const text = ws.map((w) => `${w}\n`).join("");
      const readers = {
        read: { line: "    print(repr(f.read()))", out: strRepr(text) },
        readlines: { line: "    print(f.readlines())", out: listRepr(ws.map((w) => `${w}\n`)) },
        strip: { line: "    print([line.strip() for line in f])", out: listRepr(ws) },
      };
      const kind = rng.pick(["read", "readlines", "strip"] as const);
      const right = readers[kind].out;
      const item = output(
        lines([
          `with open("w.txt", "w") as f:`,
          `    f.write(${literal(text)})`,
          `with open("w.txt") as f:`,
          readers[kind].line,
        ]),
        right,
        {
          explanation:
            kind === "read"
              ? `read gives the whole file as one string, newlines and all: ${right}.`
              : kind === "readlines"
                ? `readlines gives a list of the lines, each keeping its newline: ${right}.`
                : `The loop gives one line at a time, and strip takes each line's newline off: ${right}.`,
          hints: ["One string, or a list?", "Does each line keep its newline?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          ...Object.values(readers).map((r) => r.out),
          strRepr(ws.join("\n")),
          listRepr([ws.map((w) => `${w}\n`).join("")]),
        ]),
      };
    },
  }),
  quick({
    id: "py.files-read.total",
    concept: "py.files-read",
    slot: "rd-lines",
    seconds: 50,
    make(rng) {
      // Some number passes and some does not, so the test matters.
      let ns: number[], limit: number, kept: number[];
      do {
        ns = rng.shuffle([3, 5, 8, 12, 15, 20, 7, 9, 11, 4]).slice(0, 4);
        limit = rng.pick([5, 7, 9, 10]);
        kept = ns.filter((n) => n > limit);
      } while (kept.length === 0 || kept.length === ns.length);
      const total = kept.reduce((s, n) => s + n, 0);
      const item = output(
        lines([
          'with open("nums.txt", "w") as f:',
          `    for n in [${ns.join(", ")}]:`,
          '        f.write(f"{n}\\n")',
          "total = 0",
          'with open("nums.txt") as f:',
          "    for line in f:",
          `        if int(line) > ${limit}:`,
          "            total += int(line)",
          "print(total)",
        ]),
        String(total),
        {
          explanation: `The file holds ${ns.join(", ")}, a line each, and int ignores each newline. Those more than ${limit} are ${kept.join(", ")}, which add up to ${total}.`,
          hints: ["What does the file hold?", `Which numbers are more than ${limit}?`],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(total), [
          String(ns.reduce((s, n) => s + n, 0)),
          String(kept.length),
          String(ns.filter((n) => n >= limit).reduce((s, n) => s + n, 0)),
          String(total - kept[0]),
        ]),
      };
    },
  }),
  short({
    id: "py.files-read.lengths",
    concept: "py.files-read",
    slot: "rd-lines",
    seconds: 75,
    make(rng) {
      // The newline must matter: counting without it gives a different answer.
      let ws: string[], k: number, count: number;
      do {
        ws = rng.shuffle(["ox", "cat", "emu", "yak", "horse", "goat", "deer", "ant", "bee", "lion"]).slice(0, 5);
        k = rng.int(3, 5);
        count = ws.filter((w) => w.length + 1 > k).length;
      } while (count === ws.filter((w) => w.length > k).length);
      return number("What number does `n` hold after this runs?", count, {
        code: lines([
          'with open("w.txt", "w") as f:',
          `    f.write(${literal(ws.map((w) => `${w}\n`).join(""))})`,
          "n = 0",
          'with open("w.txt") as f:',
          "    for line in f:",
          `        if len(line) > ${k}:`,
          "            n += 1",
        ]),
        explanation: `Each line keeps its newline, so its length is one more than its word's: ${ws.map((w) => w.length + 1).join(", ")}. ${count} of them are more than ${k}.`,
        hints: ["Does len count the newline at the end of a line?", "Write down the length of each line."],
        run: { value: "n" },
      });
    },
  }),
];

export const generators = generated([...templates, ...reading]);

import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { floatRepr } from "@/lib/viz/python";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A value of one of JSON's kinds, written three ways: in Python, in JSON, and as Python prints it. */
type Field = { key: string; python: string; json: string; printed: string };

function field(rng: Rng, key: string): Field {
  const kind = rng.pick(["bool", "none", "int", "float", "list", "str"] as const);
  if (kind === "bool") {
    const b = rng.pick([true, false]);
    return { key, python: b ? "True" : "False", json: b ? "true" : "false", printed: b ? "True" : "False" };
  }
  if (kind === "none") return { key, python: "None", json: "null", printed: "None" };
  if (kind === "int") {
    const n = String(rng.int(2, 99));
    return { key, python: n, json: n, printed: n };
  }
  if (kind === "float") {
    const x = floatRepr(rng.pick([0.5, 0.25, 0.001, 1.5, 2.75]));
    return { key, python: x, json: x, printed: x };
  }
  if (kind === "list") {
    const xs = [rng.int(1, 9), rng.int(10, 30)].join(", ");
    return { key, python: `[${xs}]`, json: `[${xs}]`, printed: `[${xs}]` };
  }
  const s = rng.pick(["adam", "sgd", "relu", "tanh"]);
  return { key, python: `"${s}"`, json: `"${s}"`, printed: `'${s}'` };
}

const KEYS = ["lr", "seed", "done", "note", "layers", "opt", "decay", "warmup"];

/** A log of steps and losses, as (step, loss) pairs. */
function log(rng: Rng, n: number): [number, number][] {
  const losses = rng.shuffle([3.5, 3.0, 2.75, 2.5, 2.25, 2.0, 1.75, 1.5, 1.25]).slice(0, n);
  const stride = rng.pick([1, 10, 100]);
  return losses.map((loss, i) => [(i + 1) * stride, loss]);
}

const record = ([step, loss]: [number, number]) => `{"step": ${step}, "loss": ${floatRepr(loss)}}`;

const templates: Generator[] = [
  // dumps and loads.
  quick({
    id: "py.json.dumps",
    concept: "py.json",
    slot: "js-dumps",
    seconds: 45,
    make(rng) {
      const keys = rng.shuffle(KEYS).slice(0, 3);
      const fields = keys.map((k) => field(rng, k));
      // At least one True, False or None, so the question is about what JSON calls them.
      if (!fields.some((f) => /True|False|None/.test(f.python)))
        fields[0] = { key: keys[0], python: "None", json: "null", printed: "None" };
      const right = `{${fields.map((f) => `"${f.key}": ${f.json}`).join(", ")}}`;
      const item = output(
        lines([
          "import json",
          `value = {${fields.map((f) => `"${f.key}": ${f.python}`).join(", ")}}`,
          "print(json.dumps(value))",
        ]),
        right,
        {
          explanation:
            "json.dumps writes JSON: strings in double quotes, True, False and None as true, false and null, and numbers and lists as they are.",
          hints: ["Which quotes does JSON use for strings?", "What are True, False and None in JSON?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `{${fields.map((f) => `'${f.key}': ${f.printed}`).join(", ")}}`,
          `{${fields.map((f) => `"${f.key}": ${f.python}`).join(", ")}}`,
          `{${fields.map((f) => `"${f.key}": ${f.json.replace("null", "none")}`).join(", ")}}`,
          `'${right}'`,
        ]),
      };
    },
  }),
  quick({
    id: "py.json.back",
    concept: "py.json",
    slot: "js-changes",
    seconds: 45,
    make(rng) {
      const kind = rng.pick(["tuple", "keys", "both"] as const);
      const a = rng.int(2, 9);
      const b = rng.int(10, 64);
      const n = rng.int(1, 5);
      const word = rng.pick(["one", "red", "tea", "cat"]);
      const python =
        kind === "tuple"
          ? `{"shape": (${a}, ${b})}`
          : kind === "keys"
            ? `{${n}: "${word}", ${n + 1}: ${a}}`
            : `{${n}: (${a}, ${b})}`;
      const right =
        kind === "tuple"
          ? `{'shape': [${a}, ${b}]}`
          : kind === "keys"
            ? `{'${n}': '${word}', '${n + 1}': ${a}}`
            : `{'${n}': [${a}, ${b}]}`;
      const item = output(lines(["import json", `value = ${python}`, "print(json.loads(json.dumps(value)))"]), right, {
        explanation:
          "JSON has no tuples, so a tuple comes back as a list; and JSON keys are always strings, so a number key comes back as a string.",
        hints: ["Does JSON have tuples?", "Can a JSON key be a number?"],
      });
      const asWent =
        kind === "tuple"
          ? `{'shape': (${a}, ${b})}`
          : kind === "keys"
            ? `{${n}: '${word}', ${n + 1}: ${a}}`
            : `{${n}: (${a}, ${b})}`;
      const keysOnly =
        kind === "both"
          ? `{'${n}': (${a}, ${b})}`
          : kind === "keys"
            ? `{"${n}": "${word}", "${n + 1}": ${a}}`
            : `{"shape": [${a}, ${b}]}`;
      const listsOnly =
        kind === "both"
          ? `{${n}: [${a}, ${b}]}`
          : kind === "keys"
            ? `{'${n}': '${word}', ${n + 1}: ${a}}`
            : `{'shape': [[${a}, ${b}]]}`;
      return { ...item, wrong: mistakes(right, [asWent, keysOnly, listsOnly]) };
    },
  }),
  short({
    id: "py.json.file",
    concept: "py.json",
    slot: "js-dumps",
    seconds: 75,
    make(rng) {
      const [a, b] = rng.shuffle(["Asha", "Ravi", "Meera", "Kabir", "Diya"]).slice(0, 2);
      const xs = [rng.int(1, 9), rng.int(1, 9)];
      const ys = [rng.int(1, 9)];
      const extra = rng.int(1, 9);
      const total = xs[0] + xs[1] + ys[0] + extra;
      return number("What number does `total` hold after this runs?", total, {
        code: lines([
          "import json",
          `marks = {"${a}": [${xs.join(", ")}], "${b}": [${ys.join(", ")}]}`,
          'with open("marks.json", "w") as f:',
          "    json.dump(marks, f)",
          'with open("marks.json") as f:',
          "    back = json.load(f)",
          `back["${b}"].append(${extra})`,
          "total = sum([sum(m) for m in back.values()])",
        ]),
        explanation: `json.load gives back the same dictionary of lists, and ${extra} is appended to ${b}'s list. Every mark added up: ${xs[0]} + ${xs[1]} + ${ys[0]} + ${extra} = ${total}.`,
        hints: ["What does json.load give back?", "Count the appended mark too."],
        run: { value: "total" },
      });
    },
  }),

  // JSON lines.
  quick({
    id: "py.json-lines.best",
    concept: "py.json-lines",
    slot: "jl-log",
    seconds: 50,
    make(rng) {
      const steps = log(rng, rng.int(3, 4));
      const [bestStep, bestLoss] = steps.reduce((m, s) => (s[1] < m[1] ? s : m));
      const want = rng.pick(["step", "loss"] as const);
      const right = want === "step" ? String(bestStep) : floatRepr(bestLoss);
      const item = output(
        lines([
          "import json",
          `lines = [${steps.map((s) => `'${record(s)}'`).join(", ")}]`,
          "best = None",
          "for line in lines:",
          "    record = json.loads(line)",
          '    if best is None or record["loss"] < best["loss"]:',
          "        best = record",
          `print(best["${want}"])`,
        ]),
        right,
        {
          explanation: `Each line reads back as a dictionary, and the loop keeps the record with the lowest loss, ${floatRepr(bestLoss)} at step ${bestStep}.`,
          hints: ["Which loss is lowest?", `Which field is printed, the step or the loss?`],
        },
      );
      const [lastStep, lastLoss] = steps[steps.length - 1];
      const [worstStep, worstLoss] = steps.reduce((m, s) => (s[1] > m[1] ? s : m));
      return {
        ...item,
        wrong: mistakes(right, [
          want === "step" ? floatRepr(bestLoss) : String(bestStep),
          want === "step" ? String(lastStep) : floatRepr(lastLoss),
          want === "step" ? String(worstStep) : floatRepr(worstLoss),
          want === "step" ? String(steps[0][0]) : floatRepr(steps[0][1]),
        ]),
      };
    },
  }),
  quick({
    id: "py.json-lines.broken",
    concept: "py.json-lines",
    slot: "jl-read",
    seconds: 50,
    make(rng) {
      const steps = log(rng, rng.int(2, 4));
      const broken = rng
        .shuffle(['""', "'{\"step\": 9'", '\'{"step": 9, "loss":\'', "'step 9'"])
        .slice(0, rng.int(1, 2));
      const all = rng.shuffle([...steps.map((s) => `'${record(s)}'`), ...broken]);
      const right = `${steps.length} ${broken.length}`;
      const item = output(
        lines([
          "import json",
          `lines = [${all.join(", ")}]`,
          "good = 0",
          "bad = 0",
          "for line in lines:",
          "    try:",
          "        json.loads(line)",
          "        good += 1",
          "    except ValueError:",
          "        bad += 1",
          "print(good, bad)",
        ]),
        right,
        {
          explanation: `${steps.length} lines are whole JSON records. The others are empty, cut short or not JSON at all, and json.loads raises JSONDecodeError, a ValueError, for each.`,
          hints: ["Which lines are finished JSON objects?", "Is an empty string good JSON?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${all.length} 0`,
          `${steps.length + 1} ${broken.length - 1}`,
          `${steps.length - 1} ${broken.length + 1}`,
          `${broken.length} ${steps.length}`,
        ]),
      };
    },
  }),
  short({
    id: "py.json-lines.total",
    concept: "py.json-lines",
    slot: "jl-read",
    seconds: 75,
    make(rng) {
      const steps = log(rng, rng.int(3, 4));
      const limit = rng.pick([2.0, 2.5, 3.0]);
      const kept = steps.filter(([, loss]) => loss < limit);
      const count = kept.length;
      return number("What number does `n` hold after this runs?", count, {
        code: lines([
          "import json",
          'with open("log.jsonl", "w") as f:',
          `    for step, loss in [${steps.map(([s, l]) => `(${s}, ${floatRepr(l)})`).join(", ")}]:`,
          '        f.write(json.dumps({"step": step, "loss": loss}) + "\\n")',
          '    f.write(\'{"step": 0, "lo\')',
          "n = 0",
          'with open("log.jsonl") as f:',
          "    for line in f:",
          "        try:",
          `            if json.loads(line)["loss"] < ${floatRepr(limit)}:`,
          "                n += 1",
          "        except ValueError:",
          "            pass",
        ]),
        explanation: `The last line is cut short and skipped. Of the losses ${steps.map(([, l]) => floatRepr(l)).join(", ")}, ${count} ${count === 1 ? "is" : "are"} below ${floatRepr(limit)}.`,
        hints: ["Which line cannot be read?", `Which losses are below ${floatRepr(limit)}?`],
        run: { value: "n" },
      });
    },
  }),
];

export const generators = generated([...templates, ...reading]);

import "server-only";
import { mistakes } from "@/content/algebra";
import { semverAfter } from "@/content/design";
import { counted, number, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong whole-number answers that are not the answer, none of them below zero. */
function near(answer: number, tries: number[]) {
  return mistakes(String(answer), tries.map(String)).filter((w) => Number(w) >= 0);
}

/** A parameter of a signature: how it may be passed, and its default if it has one. */
type Param = { name: string; kind: "posonly" | "normal" | "kwonly"; default?: number };

/** A call: values by position, then values by keyword. */
type Call = { args: number[]; kwargs: [string, number][] };

/** The signature as Python writes it, with / and * where they belong. */
function signature(name: string, params: Param[]) {
  const parts: string[] = [];
  params.forEach((p, i) => {
    if (p.kind === "kwonly" && (i === 0 || params[i - 1].kind !== "kwonly")) parts.push("*");
    parts.push(p.default === undefined ? p.name : `${p.name}=${p.default}`);
    if (p.kind === "posonly" && params[i + 1]?.kind !== "posonly") parts.push("/");
  });
  return `def ${name}(${parts.join(", ")}):`;
}

/** The call as Python writes it. */
function callText(name: string, call: Call) {
  return `${name}(${[...call.args.map(String), ...call.kwargs.map(([k, v]) => `${k}=${v}`)].join(", ")})`;
}

/** Binds a call to a signature as Python does, giving each parameter's value, or null where Python raises TypeError. */
function bind(params: Param[], call: Call): Record<string, number> | null {
  const positional = params.filter((p) => p.kind !== "kwonly");
  if (call.args.length > positional.length) return null;
  const bound: Record<string, number> = {};
  call.args.forEach((v, i) => (bound[positional[i].name] = v));
  for (const [k, v] of call.kwargs) {
    const p = params.find((q) => q.name === k);
    if (!p || p.kind === "posonly" || k in bound) return null;
    bound[k] = v;
  }
  for (const p of params) {
    if (!(p.name in bound)) {
      if (p.default === undefined) return null;
      bound[p.name] = p.default;
    }
  }
  return bound;
}

/** A random signature over a, b, c and d, with defaults only where Python allows them. */
function randomParams(rng: Rng): Param[] {
  const kinds: Param["kind"][] = rng.pick([
    ["posonly", "normal", "normal", "kwonly"],
    ["normal", "normal", "kwonly", "kwonly"],
    ["posonly", "posonly", "normal", "kwonly"],
    ["normal", "normal", "normal", "kwonly"],
  ]);
  const names = ["a", "b", "c", "d"];
  let defaulted = false;
  return kinds.map((kind, i) => {
    const give = kind === "kwonly" ? rng.int(0, 1) === 1 : defaulted || (i > 0 && rng.int(0, 2) === 0);
    if (give && kind !== "kwonly") defaulted = true;
    return give ? { name: names[i], kind, default: rng.int(1, 9) } : { name: names[i], kind };
  });
}

/** A random call of a signature over a, b, c and d, right or wrong. */
function randomCall(rng: Rng, params: Param[]): Call {
  const positional = params.filter((p) => p.kind !== "kwonly").length;
  const count = rng.int(1, Math.min(positional + 1, 4));
  const args = Array.from({ length: count }, () => rng.int(1, 9));
  const names = rng.shuffle(["a", "b", "c", "d"]).slice(0, rng.int(0, 2));
  return { args, kwargs: names.map((n) => [n, rng.int(1, 9)] as [string, number]) };
}

/** Changes to scale(x, factor=2, offset=0) that a version 2 might make. */
const SCALE_V1: Param[] = [
  { name: "x", kind: "normal" },
  { name: "factor", kind: "normal", default: 2 },
  { name: "offset", kind: "normal", default: 0 },
];
const SCALE_CHANGES: { what: string; params: Param[]; body: string }[] = [
  {
    what: "factor's default becomes 3",
    params: [SCALE_V1[0], { ...SCALE_V1[1], default: 3 }, SCALE_V1[2]],
    body: "x * factor + offset",
  },
  {
    what: "offset and factor swap places",
    params: [SCALE_V1[0], SCALE_V1[2], SCALE_V1[1]],
    body: "x * factor + offset",
  },
  {
    what: "offset is renamed shift",
    params: [SCALE_V1[0], SCALE_V1[1], { name: "shift", kind: "normal", default: 0 }],
    body: "x * factor + shift",
  },
  {
    what: "factor and offset become keyword-only",
    params: [SCALE_V1[0], { ...SCALE_V1[1], kind: "kwonly" }, { ...SCALE_V1[2], kind: "kwonly" }],
    body: "x * factor + offset",
  },
];
const SCALE_CALLS: Call[] = [
  { args: [5], kwargs: [] },
  { args: [5, 3], kwargs: [] },
  { args: [5, 3, 1], kwargs: [] },
  { args: [5], kwargs: [["factor", 4]] },
  { args: [5], kwargs: [["offset", 2]] },
  {
    args: [],
    kwargs: [
      ["x", 5],
      ["factor", 2],
      ["offset", 1],
    ],
  },
  { args: [5, 2], kwargs: [["offset", 7]] },
];
const scaleOf = (params: Param[], call: Call) => {
  const b = bind(params, call);
  if (!b) return "TypeError";
  return String(b.x * b.factor + ("shift" in b ? b.shift : b.offset));
};

const templates: Generator[] = [
  // API design.
  quick({
    id: "design.api-design.calls",
    concept: "design.api-design",
    slot: "ap-small",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const params = randomParams(rng);
        const calls = Array.from({ length: 5 }, () => randomCall(rng, params));
        const texts = calls.map((c) => callText("f", c));
        if (new Set(texts).size < calls.length) return null;
        const valid = calls.filter((c) => bind(params, c) !== null);
        const answer = valid.length;
        if (answer === 0 || answer === calls.length) return null;
        const wrong = near(answer, [answer + 1, answer - 1, calls.length, calls.length - answer]).filter(
          (w) => Number(w) > 0,
        );
        if (wrong.length < 3) return null;
        const code = lines([
          signature("f", params),
          "    return a + b + c + d",
          "",
          "",
          "calls = [",
          ...texts.map((t) => `    lambda: ${t},`),
          "]",
          "ok = 0",
          "for call in calls:",
          "    try:",
          "        call()",
          "        ok += 1",
          "    except TypeError:",
          "        pass",
        ]);
        return {
          ...number("How many of the calls bind their arguments without a TypeError?", answer, {
            code,
            run: { value: "ok" },
            explanation: `Parameters before / are positional-only, those after * keyword-only, and every parameter without a default must get a value exactly once. ${valid.map((c) => callText("f", c)).join(", ")} ${answer === 1 ? "binds" : "bind"}: ${answer}.`,
            hints: [
              "Fill the parameters from the left with the positional values first.",
              "A keyword may not name a positional-only parameter, or one already filled.",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.api-design.flags",
    concept: "design.api-design",
    slot: "ap-small",
    seconds: 40,
    make(rng) {
      const flags = ["keep_ratio", "crop", "upscale"];
      const passed = Array.from({ length: rng.int(1, 3) }, () => rng.int(0, 1) === 1);
      const asked = rng.pick(flags);
      const index = flags.indexOf(asked);
      const value = index < passed.length ? passed[index] : false;
      const py = (b: boolean) => (b ? "True" : "False");
      const code = lines([
        "def resize(image, keep_ratio=False, crop=False, upscale=False):",
        '    return {"keep_ratio": keep_ratio, "crop": crop, "upscale": upscale}',
        "",
        "",
        `options = resize("cat.png", ${passed.map(py).join(", ")})`,
      ]);
      return {
        ...word(`What is \`options["${asked}"]\`?`, py(value), {
          code,
          run: { value: `str(options["${asked}"])` },
          explanation:
            index < passed.length
              ? `Positional values fill the parameters in order, so ${asked}, which comes ${["first", "second", "third"][index]} after image, gets ${py(value)}. A reader of the call cannot tell, which is why options like these should be keyword-only.`
              : `Only ${counted(passed.length, "value")} ${passed.length === 1 ? "was" : "were"} passed after image, so ${asked} keeps its default, False.`,
          hints: [
            "Line the values up with the parameters after image.",
            "A parameter with no value takes its default.",
          ],
        }),
        wrong: [py(!value), "None", "TypeError"],
      };
    },
  }),
  short({
    id: "design.api-design.bind",
    concept: "design.api-design",
    slot: "ap-misuse",
    seconds: 80,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const params = randomParams(rng);
        const call = randomCall(rng, params);
        const bound = bind(params, call);
        if (!bound) return null;
        const answer = 1000 * bound.a + 100 * bound.b + 10 * bound.c + bound.d;
        const code = lines([
          signature("f", params),
          "    return 1000 * a + 100 * b + 10 * c + d",
          "",
          "",
          `result = ${callText("f", call)}`,
        ]);
        return number("What is `result`?", answer, {
          code,
          run: { value: "result" },
          explanation: `The call binds a = ${bound.a}, b = ${bound.b}, c = ${bound.c} and d = ${bound.d}, positional values first, then keywords, then defaults for whatever is left: ${answer}. Each digit of the result is one parameter.`,
          hints: ["Bind the positional values first, left to right.", "Then the keywords, then the defaults."],
        });
      });
    },
  }),

  // Versioning.
  quick({
    id: "design.versioning.bump",
    concept: "design.versioning",
    slot: "vr-semver",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const start = [rng.int(1, 3), rng.int(0, 9), rng.int(0, 9)];
        const changes = Array.from({ length: 3 }, () => rng.pick(["fix", "fix", "add", "add", "break"]));
        const next = (v: number[], c: string) =>
          c === "fix" ? [v[0], v[1], v[2] + 1] : c === "add" ? [v[0], v[1] + 1, 0] : [v[0] + 1, 0, 0];
        const noReset = (v: number[], c: string) =>
          c === "fix" ? [v[0], v[1], v[2] + 1] : c === "add" ? [v[0], v[1] + 1, v[2]] : [v[0] + 1, v[1], v[2]];
        const final = changes.reduce(next, start).join(".");
        const options = [
          changes.reduce(noReset, start).join("."),
          changes.slice(0, 2).reduce(next, start).join("."),
          changes.slice(1).reduce(next, start).join("."),
          [
            start[0] + changes.filter((c) => c === "break").length,
            start[1] + changes.filter((c) => c === "add").length,
            start[2] + changes.filter((c) => c === "fix").length,
          ].join("."),
        ];
        const wrong = [...new Set(options)].filter((w) => w !== final).slice(0, 3);
        if (wrong.length < 3) return null;
        const words = { fix: "a bug fix", add: "a new function", break: "a removed parameter" };
        const version = start.join(".");
        return {
          ...word(
            `A library at ${version} makes three releases in turn: ${changes.map((c) => words[c as keyof typeof words]).join(", then ")}. By semantic versioning, what is the version after the third?`,
            final,
            {
              check: semverAfter(version, changes),
              explanation: `A fix raises the patch, an addition the minor and a break the major, and the numbers after the one raised reset to 0: ${[start, ...changes.map((_, i) => changes.slice(0, i + 1).reduce(next, start))].map((v) => v.join(".")).join(", then ")}.`,
              hints: ["Take one release at a time.", "Raising a number resets every number after it."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.versioning.survive",
    concept: "design.versioning",
    slot: "vr-semver",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const change = rng.pick(SCALE_CHANGES.slice(2));
        const calls = rng.shuffle(SCALE_CALLS).slice(0, 5);
        const answer = calls.filter((c) => bind(change.params, c) !== null).length;
        if (answer === calls.length) return null;
        const wrong = near(answer, [calls.length, answer + 1, answer - 1, calls.length - answer]).filter(
          (w) => Number(w) > 0,
        );
        if (wrong.length < 3) return null;
        const code = lines([
          signature("scale", change.params),
          `    return ${change.body}`,
          "",
          "",
          "calls = [",
          ...calls.map((c) => `    lambda: ${callText("scale", c)},`),
          "]",
          "ok = 0",
          "for call in calls:",
          "    try:",
          "        call()",
          "        ok += 1",
          "    except TypeError:",
          "        pass",
        ]);
        return {
          ...number(
            `Version 1 was \`def scale(x, factor=2, offset=0)\`, and every call below worked with it. In version 2, ${change.what}. How many of the calls still run?`,
            answer,
            {
              code,
              run: { value: "ok" },
              explanation: `${change.what[0].toUpperCase()}${change.what.slice(1)}, so a call fails if it ${change.what.includes("renamed") ? "names offset" : change.what.includes("keyword-only") ? "passes factor or offset by position" : "has nowhere to put a value"}. ${counted(answer, "call")} still ${answer === 1 ? "runs" : "run"}, so the change is a major release.`,
              hints: ["Match each call against the new signature.", "Calls by keyword survive a reordering."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.versioning.calls",
    concept: "design.versioning",
    slot: "vr-deprecate",
    seconds: 90,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const change = rng.pick(SCALE_CHANGES);
        const calls = rng.shuffle(SCALE_CALLS).slice(0, 5);
        const changed = calls.filter((c) => scaleOf(SCALE_V1, c) !== scaleOf(change.params, c));
        if (changed.length === 0) return null;
        const code = lines([
          signature("old", SCALE_V1),
          "    return x * factor + offset",
          "",
          "",
          signature("new", change.params),
          `    return ${change.body}`,
          "",
          "",
          "def outcome(f, args, kwargs):",
          "    try:",
          "        return f(*args, **kwargs)",
          "    except TypeError:",
          '        return "TypeError"',
          "",
          "",
          "calls = [",
          ...calls.map(
            (c) =>
              `    ((${c.args.join(", ")}${c.args.length === 1 ? "," : ""}), {${c.kwargs.map(([k, v]) => `"${k}": ${v}`).join(", ")}}),`,
          ),
          "]",
          "changed = sum(outcome(old, a, k) != outcome(new, a, k) for a, k in calls)",
        ]);
        return number(
          `Version 2 of a library changes \`scale\`, shown as \`old\` and \`new\`: ${change.what}. How many of the calls give a different answer, or fail, under version 2?`,
          changed.length,
          {
            code,
            run: { value: "changed" },
            explanation: `Each call is bound to each signature in turn. ${changed.map((c) => `scale${callText("", c)} gave ${scaleOf(SCALE_V1, c)} and now gives ${scaleOf(change.params, c)}`).join("; ")}. ${counted(changed.length, "call")} in all, so version 2 must be a major release.`,
            hints: [
              "For each call, bind it to old, then to new.",
              "A call that runs but gives a new answer counts too.",
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);

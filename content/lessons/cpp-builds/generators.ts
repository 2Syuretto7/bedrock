import "server-only";
import { mistakes } from "@/content/algebra";
import { cppMain, fenced } from "@/content/cpp";
import { cppProgram, number, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const HEADERS = ["tensor.h", "shape.h", "ops.h", "io.h", "config.h", "log.h", "loss.h"];
const SOURCES = ["train.cpp", "eval.cpp", "data.cpp", "model.cpp", "serve.cpp", "bench.cpp", "export.cpp"];
const LIBRARIES = ["io", "tensor", "ops", "model", "data", "metrics"];
const PROGRAMS = ["train", "serve", "bench", "convert", "eval", "plot"];

const list = (xs: string[]) =>
  xs.length === 0 ? "nothing" : xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
const py = (x: unknown) => JSON.stringify(x);

/** Whether `start` reaches `goal` by following `edges`, `start` itself included. */
function reaches(edges: Record<string, string[]>, start: string, goal: string, seen = new Set<string>()): boolean {
  if (start === goal) return true;
  seen.add(start);
  return (edges[start] ?? []).some((next) => !seen.has(next) && reaches(edges, next, goal, seen));
}

/** A Python expression counting the starts that reach the goal through the edges: the same count, worked out again. */
const reachCount = (edges: Record<string, string[]>, starts: string[], goal: string) =>
  `(lambda edges, goal: sum(1 for s in ${py(starts)} if (lambda f: f(f, s, frozenset()))(lambda f, x, seen: x == goal or any(f(f, y, seen | {x}) for y in edges.get(x, []) if y not in seen))))(${py(edges)}, ${py(goal)})`;

/** Some of the items, at least `least` and at most `most`, in their own order. */
function some<T>(rng: Rng, xs: T[], least: number, most: number): T[] {
  const n = rng.int(least, Math.min(most, xs.length));
  const chosen = new Set(rng.shuffle(xs).slice(0, n));
  return xs.filter((x) => chosen.has(x));
}

const templates: Generator[] = [
  // CMake.
  quick({
    id: "cpp.cmake.recompile",
    concept: "cpp.cmake",
    slot: "cm-usage",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const headers = rng.shuffle(HEADERS).slice(0, rng.int(3, 4));
        const sources = rng.shuffle(SOURCES).slice(0, rng.int(4, 5));
        const includes: Record<string, string[]> = {};
        // A header includes only headers after it, so no header includes itself, however indirectly.
        headers.forEach((h, i) => {
          const later = headers.slice(i + 1);
          if (later.length > 0 && rng.int(0, 2) > 0) includes[h] = [rng.pick(later)];
        });
        for (const s of sources) includes[s] = some(rng, headers, 1, 2);
        const edited = rng.pick(headers);
        const direct = sources.filter((s) => includes[s].includes(edited)).length;
        const all = sources.filter((s) => reaches(includes, s, edited)).length;
        if (all === direct || all === 0) return null;
        const wrong = mistakes(String(all), [
          String(direct),
          String(all + 1),
          String(sources.length),
          String(all - 1),
        ]).filter((w) => w !== "0");
        if (wrong.length < 3) return null;
        const lines = [...sources, ...headers.filter((h) => includes[h])].map(
          (f) => `${f} includes ${list(includes[f])}`,
        );
        return {
          ...number(
            [
              "A project is fully built. Each file includes, with quotes, exactly the headers listed, and nothing else.",
              fenced(lines.join("\n")),
              `You edit \`${edited}\`. How many object files does the next build compile again?`,
            ].join("\n\n"),
            all,
            {
              explanation: `Every source file that reads ${edited}, directly or through another header, is compiled again: ${list(sources.filter((s) => reaches(includes, s, edited)))}. That is ${all}, where only ${direct} include${direct === 1 ? "s" : ""} it directly.`,
              hints: [`Which headers include ${edited}?`, "A source file that includes one of those reads it too."],
              check: reachCount(includes, sources, edited),
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.cmake.relink",
    concept: "cpp.cmake",
    slot: "cm-usage",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const libs = rng.shuffle(LIBRARIES).slice(0, rng.int(2, 3));
        const programs = rng.shuffle(PROGRAMS).slice(0, rng.int(3, 4));
        const links: Record<string, string[]> = {};
        libs.forEach((l, i) => {
          if (i > 0 && rng.int(0, 2) > 0) links[l] = [rng.pick(libs.slice(0, i))];
        });
        for (const p of programs) links[p] = some(rng, libs, 0, 2);
        const edited = rng.pick(libs);
        const relinked = programs.filter((p) => reaches(links, p, edited));
        const direct = programs.filter((p) => (links[p] ?? []).includes(edited)).length;
        const files = rng.int(0, 1) === 1;
        const answer = files ? relinked.length + 2 : relinked.length;
        if (relinked.length === direct && rng.int(0, 2) > 0) return null;
        const wrong = mistakes(String(answer), [
          String(files ? direct + 2 : direct),
          String(answer + 1),
          String(files ? programs.length + 2 : programs.length),
          String(files ? relinked.length + 1 + libs.filter((l) => reaches(links, l, edited)).length : answer - 1),
          String(answer - 1),
        ]).filter((w) => Number(w) >= 0);
        if (wrong.length < 3) return null;
        const cmake = [
          ...libs.flatMap((l) => [
            `add_library(${l} STATIC ${l}.cpp)`,
            ...(links[l] ?? []).map((d) => `target_link_libraries(${l} PUBLIC ${d})`),
          ]),
          ...programs.flatMap((p) => [
            `add_executable(${p} ${p}.cpp)`,
            ...(links[p].length ? [`target_link_libraries(${p} PRIVATE ${links[p].join(" ")})`] : []),
          ]),
        ];
        const ask = files
          ? "How many files does the next build write again, object files, libraries and programs together?"
          : "How many programs does the next build link again?";
        return {
          ...number(
            [
              "Every target is built from the one source file named after it, and no file includes another's header.",
              fenced(cmake.join("\n")),
              `The project is fully built, and you edit \`${edited}.cpp\`. ${ask}`,
            ].join("\n\n"),
            answer,
            {
              explanation: `${edited}.cpp.o is compiled again and lib${edited}.a archived again. The programs with lib${edited}.a on their link line, directly or through another library, are linked again: ${list(relinked)}${files ? `, so ${answer} files in all` : `, ${answer}`}. A library that links ${edited} is not archived again: a static library holds only its own objects.`,
              hints: [`Which programs reach ${edited} through their links?`, "Follow links through libraries too."],
              check: `${files ? "2 + " : ""}${reachCount(links, programs, edited)}`,
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.cmake.keyword",
    concept: "cpp.cmake",
    slot: "cm-usage",
    seconds: 50,
    make(rng) {
      const [lib, dep] = rng
        .shuffle(["ops", "model", "io", "loader", "metrics", "tokens", "quant", "kernels"])
        .slice(0, 2);
      const Type = rng.pick(["Tensor", "Shape", "Buffer", "Config", "Batch", "Image", "Vocab"]);
      const kind = rng.pick(["private", "public", "interface"] as const);
      const scene =
        kind === "private"
          ? `\`${lib}\` is a static library that calls \`${dep}\` only inside \`${lib}.cpp\`; \`${lib}.h\` never mentions \`${dep}\` or its types.`
          : kind === "public"
            ? `\`${lib}\` is a static library whose header \`${lib}.h\` includes \`${dep}.h\`, since its functions take a \`${Type}\`, defined there.`
            : `\`${lib}\` is a header-only library, \`add_library(${lib} INTERFACE)\`, and its header \`${lib}.h\` includes \`${dep}.h\`, for its \`${Type}\`.`;
      const answer = kind === "private" ? "PRIVATE" : kind === "public" ? "PUBLIC" : "INTERFACE";
      return word(`${scene} Which keyword belongs in \`target_link_libraries(${lib} ____ ${dep})\`?`, answer, {
        explanation:
          kind === "private"
            ? `PRIVATE: only ${lib}'s own files use ${dep}, so its users need nothing of ${dep}'s to compile.`
            : kind === "public"
              ? `PUBLIC: ${lib}.cpp needs ${dep}, and so does every file that includes ${lib}.h, which includes ${dep}.h.`
              : `INTERFACE: ${lib} compiles nothing itself, so only its users need ${dep}, through ${lib}.h, and an INTERFACE library takes no other keyword.`,
        hints: [
          `Who reads ${dep}.h: ${lib}'s own files, its users, or both?`,
          "PRIVATE is for the target alone, INTERFACE for its users alone.",
        ],
        check: `"INTERFACE" if ${kind === "interface" ? "True" : "False"} else ("PUBLIC" if ${kind === "public" ? "True" : "False"} else "PRIVATE")`,
      });
    },
  }),

  // Build types and link-time optimisation.
  quick({
    id: "cpp.build-flags.assert",
    concept: "cpp.build-flags",
    slot: "bf-types",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const release = rng.int(0, 1) === 1;
        const start = rng.int(0, 9);
        const add = rng.int(1, 9);
        const times = rng.int(2, 5);
        const step = rng.pick(["++n", "n += 2", "n *= 2"] as const);
        const after = (n: number) => (step === "++n" ? n + 1 : step === "n += 2" ? n + 2 : n * 2);
        const loop = (n: number) => {
          for (let i = 0; i < times; i++) n = after(n);
          return n;
        };
        const debug = loop(start + add);
        const answer = release ? start : debug;
        const wrong = mistakes(String(answer), [
          String(release ? debug : start),
          String(start + add),
          String(loop(start)),
          String(answer + 1),
        ]).filter((w) => Number(w) >= 0);
        if (wrong.length < 3) return null;
        const code = `${release ? "#define NDEBUG\n" : ""}${cppMain(
          ["cassert", "cstdio"],
          [
            `int n = ${start};`,
            `assert((n += ${add}) > 0);`,
            `for (int i = 0; i < ${times}; ++i)`,
            `    assert((${step}) > 0);`,
            'std::printf("%d\\n", n);',
          ],
        )}`;
        return {
          ...cppProgram(code, String(answer), {
            explanation: release
              ? `The first line defines NDEBUG, as -DNDEBUG does in a release build, so every assert is nothing and n is never changed: ${start}.`
              : `NDEBUG is not defined, as in a debug build, so each assert's condition is evaluated, changes and all: n becomes ${start + add}, then ${step} runs ${times} times, giving ${debug}.`,
            hints: ["Is NDEBUG defined before <cassert> is included?", "The changes to n are inside the asserts."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.build-flags.inline",
    concept: "cpp.build-flags",
    slot: "bf-lto",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const files = ["main.cpp", ...rng.shuffle(["maths.cpp", "io.cpp", "kernels.cpp", "utils.cpp"]).slice(0, 2)];
        const names = rng.shuffle(["scale", "norm", "load", "clip", "pack", "dot", "mean", "parse"]);
        const shared = rng.pick(["deflate", "png_read", "curl_easy_perform", "sqlite3_step"]);
        const lib = {
          deflate: "libz.so",
          png_read: "libpng.so",
          curl_easy_perform: "libcurl.so",
          sqlite3_step: "libsqlite3.so",
        }[shared]!;
        const count = rng.int(3, 5);
        const callees = names.slice(0, count).map((name) => ({ name, file: rng.pick(files) }));
        const withShared = rng.int(0, 2) > 0;
        const all = [...callees, ...(withShared ? [{ name: shared, file: lib }] : [])];
        const lto = rng.int(0, 1) === 1;
        const same = callees.filter((c) => c.file === "main.cpp").length;
        const program = callees.length;
        const answer = lto ? program : same;
        if (same === program) return null;
        const wrong = mistakes(String(answer), [
          String(lto ? same : program),
          String(all.length),
          String(answer + 1),
          String(answer - 1),
          String(0),
        ]).filter((w) => Number(w) >= 0);
        if (wrong.length < 3) return null;
        const described = rng
          .shuffle(all)
          .map(
            (c) =>
              `\`${c.name}\`, ${c.file === lib ? `from the shared library \`${lib}\`` : `defined in \`${c.file}\``}`,
          );
        return {
          ...number(
            `A program is built from ${list(files.map((f) => `\`${f}\``))}${withShared ? ` and links \`${lib}\`` : ""}. \`main\`, in \`main.cpp\`, calls ${list(described)}, each once. Built with \`-O2\`${lto ? " and `-flto`, when compiling and when linking" : ", without link-time optimisation"}, how many of these calls can g++ inline?`,
            answer,
            {
              explanation: lto
                ? `With LTO the optimiser sees every source file of the program at the link step, so all ${program} calls to functions defined in them can be inlined${withShared ? `; ${shared} lives in a shared library, outside the program, and cannot` : ""}.`
                : `Without LTO, main.cpp is compiled on its own, so only calls to functions defined in main.cpp can be inlined: ${same}.${withShared ? ` ${shared}, in a shared library, never can.` : ""}`,
              hints: [
                "Which function bodies are in front of the optimiser?",
                "Without LTO, that is one source file at a time.",
              ],
              check: `sum(1 for f in ${py(all.map((c) => c.file))} if f ${lto ? `in ${py(files)}` : '== "main.cpp"'})`,
            },
          ),
          wrong,
        };
      });
    },
  }),
];

export const generators = generated(templates);

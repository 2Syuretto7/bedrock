import "server-only";
import { mistakes } from "@/content/algebra";
import { cppMain } from "@/content/cpp";
import { cppProgram, number, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** C++ types, with their sizes and alignments on x86-64. */
const TYPES: [string, number][] = [
  ["char", 1],
  ["short", 2],
  ["int", 4],
  ["float", 4],
  ["double", 8],
];

/** sizeof a struct of these fields in this order, as g++ lays it out: each field at a multiple of its size, the whole a multiple of the largest. */
function sizeOf(fields: number[]): number {
  let at = 0;
  for (const size of fields) at = Math.ceil(at / size) * size + size;
  const align = Math.max(...fields);
  return Math.ceil(at / align) * align;
}

const templates: Generator[] = [
  // Contiguous memory and cache lines.
  quick({
    id: "cpp.contiguous.lines",
    concept: "cpp.contiguous",
    slot: "lines-hierarchy",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const [type, size] = rng.pick(TYPES);
        const n = rng.int(3, 60) * rng.pick([4, 10, 25]);
        const lines = Math.ceil((n * size) / 64);
        const wrong = mistakes(String(lines), [
          String(Math.floor((n * size) / 64)),
          String(Math.ceil(n / 64)),
          String(Math.ceil((n * size) / 32)),
          String(n * size),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A loop reads all ${n} elements of a \`std::vector<${type}>\`, whose block starts on a cache-line boundary. A ${type} is ${size} byte${size === 1 ? "" : "s"} and a line is 64. How many cache lines does it fetch?`,
            lines,
            {
              explanation: `The elements take ${n} × ${size} = ${n * size} bytes, side by side. Divided into 64-byte lines that is ${lines}${(n * size) % 64 ? ", the last one only partly used" : ""}.`,
              hints: ["How many bytes do the elements take altogether?", "A partly used line is still fetched whole."],
              check: `-(-${n} * ${size} // 64)`,
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.contiguous.stride",
    concept: "cpp.contiguous",
    slot: "lines-hierarchy",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const [type, size] = rng.pick(TYPES.slice(1));
        const n = rng.pick([256, 384, 512, 768, 1024, 2048]);
        const step = rng.pick([2, 3, 4, 8, 16, 32, 64]);
        const reads = Math.ceil(n / step);
        const lines = new Set(Array.from({ length: reads }, (_, k) => Math.floor((k * step * size) / 64))).size;
        const wrong = mistakes(String(lines), [
          String((n * size) / 64),
          String(reads),
          String(Math.max(1, Math.floor((reads * size) / 64))),
          String((n * size) / 64 / 2),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A loop reads the elements whose index is a multiple of ${step} in \`${type} a[${n}]\`: \`a[0]\`, \`a[${step}]\`, \`a[${2 * step}]\` and so on. The array starts on a cache-line boundary, a ${type} is ${size} bytes and a line 64. How many cache lines does it fetch?`,
            lines,
            {
              explanation: `The array spans ${(n * size) / 64} lines of ${64 / size} elements. A step of ${step} elements is ${step * size} bytes, so ${
                step * size < 64
                  ? `every line holds at least one of the reads and every line is fetched: ${lines}`
                  : `each read lands in a new line${step * size > 64 ? ", skipping the lines between" : ""}: one line per read, ${lines}`
              }.`,
              hints: ["How many bytes apart are two reads?", "Is any line skipped altogether?"],
              check: `len({(k * ${size}) // 64 for k in range(0, ${n}, ${step})})`,
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.contiguous.index",
    concept: "cpp.contiguous",
    slot: "lines-hierarchy",
    seconds: 60,
    make(rng) {
      const [type, size] = rng.pick(TYPES.slice(1));
      const rows = rng.int(8, 40);
      const cols = rng.int(8, 60);
      const [i1, j1, i2, j2] = [rng.int(0, rows - 1), rng.int(0, cols - 1), rng.int(0, rows - 1), rng.int(0, cols - 1)];
      const apart = i2 * cols + j2 - (i1 * cols + j1);
      return cppProgram(
        cppMain(
          ["cstdio"],
          [
            `static ${type} a[${rows}][${cols}];`,
            `long apart = &a[${i2}][${j2}] - &a[${i1}][${j1}];`,
            'std::printf("%ld %zu\\n", apart, sizeof(a[0]));',
          ],
        ),
        `${apart} ${cols * size}`,
        {
          explanation: `Row-major order puts a[i][j] at element i × ${cols} + j, so a[${i2}][${j2}] is element ${i2 * cols + j2} and a[${i1}][${j1}] element ${i1 * cols + j1}: ${apart} apart. A row is ${cols} ${type}s of ${size} bytes: ${cols * size}.`,
          hints: [`a[i][j] is element i × ${cols} + j.`, "Subtracting pointers counts elements, not bytes."],
        },
      );
    },
  }),

  // Arrays of structs against structs of arrays.
  quick({
    id: "cpp.aos-soa.used",
    concept: "cpp.aos-soa",
    slot: "aos-fetch",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const [type, size] = rng.pick([TYPES[3], TYPES[4]]);
        const k = rng.pick([2, 4, 8, 16]);
        const m = rng.int(1, k - 1);
        const used = (64 * m) / k;
        const names = rng
          .shuffle(["x", "y", "z", "w", "vx", "vy", "vz", "mass", "charge", "age", "id", "r", "g", "b", "a", "t"])
          .slice(0, k);
        const read = names.slice(0, m).sort();
        const wrong = mistakes(String(used), [String(64 - used), String(64), String(size * m), String(64 / k)]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A long array of structs holds records of ${k} ${type}s each, \`${names.join(", ")}\`. A loop reads ${read.map((f) => `\`${f}\``).join(", ")} of every record. Of every 64 bytes it fetches, how many does it use?`,
            used,
            {
              explanation: `Each record is ${size * k} bytes, of which the loop reads ${size * m}. Every line of the array is fetched, so the loop uses ${m} in ${k} of the bytes: ${used} of every 64. A struct of arrays would fetch only what it reads.`,
              hints: ["How many of a record's bytes does the loop read?", "Every line of the array is fetched."],
              check: `64 * ${size * m} // ${size * k}`,
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.aos-soa.sizeof",
    concept: "cpp.aos-soa",
    slot: "aos-padding",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const fields = rng.shuffle(TYPES).slice(0, rng.int(3, 4));
        const sorted = [...fields].sort((a, b) => b[1] - a[1]);
        const loose = sizeOf(fields.map((f) => f[1]));
        const tight = sizeOf(sorted.map((f) => f[1]));
        if (loose === tight) return null;
        const sum = fields.reduce((s, f) => s + f[1], 0);
        const answer = `${loose} ${tight}`;
        const wrong = mistakes(answer, [
          `${sum} ${sum}`,
          `${tight} ${tight}`,
          `${loose} ${loose}`,
          `${tight} ${loose}`,
        ]);
        if (wrong.length < 3) return null;
        const names = ["a", "b", "c", "d"];
        const decl = (name: string, fs: [string, number][]) => [
          `struct ${name} {`,
          ...fs.map((f) => `    ${f[0]} ${names[fields.indexOf(f)]};`),
          "};",
        ];
        return {
          ...cppProgram(
            cppMain(
              ["cstdio"],
              ['std::printf("%zu %zu\\n", sizeof(Loose), sizeof(Tight));'],
              [...decl("Loose", fields), "", ...decl("Tight", sorted)],
            ),
            answer,
            {
              explanation: `Each field sits at a multiple of its own size, and the struct's size is a multiple of its largest field. In the order given that takes ${loose} bytes for ${sum} of data; largest first, the padding shrinks and it takes ${tight}.`,
              hints: [
                "Place each field at the next multiple of its size.",
                "Round the end up to a multiple of the largest field.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.aos-soa.lines",
    concept: "cpp.aos-soa",
    slot: "aos-fetch",
    seconds: 70,
    make(rng) {
      const k = rng.pick([4, 8, 16]);
      const n = rng.int(2, 20) * 64;
      const m = rng.int(1, Math.min(3, k - 1));
      const aos = rng.next() < 0.5;
      const lines = aos ? (n * 4 * k) / 64 : (m * n * 4) / 64;
      return number(
        `${n} records each hold ${k} floats. A loop reads ${m === 1 ? "one of the fields" : `${m} of the fields`} of every record. With the records as ${
          aos ? "an array of structs" : "a struct of arrays, each array starting on a cache-line boundary"
        }, how many 64-byte cache lines does it fetch?`,
        lines,
        {
          explanation: aos
            ? `An array of structs keeps all ${k} floats of each record together, so every line of the ${n} × ${4 * k} = ${n * 4 * k} bytes is fetched: ${lines} lines, whatever the loop reads.`
            : `A struct of arrays fetches only the ${m} array${m === 1 ? "" : "s"} read, each ${n} × 4 = ${n * 4} bytes, ${(n * 4) / 64} lines: ${lines} in all.`,
          hints: ["Which bytes share a line with the ones read?", "Count the bytes fetched, then divide by 64."],
          check: aos ? `${n} * 4 * ${k} // 64` : `${m} * (${n} * 4 // 64)`,
        },
      );
    },
  }),
];

export const generators = generated(templates);

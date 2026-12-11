import "server-only";
import { mistakes } from "@/content/algebra";
import { output, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** ctypes types, with their sizes and alignments on x86-64 Linux and in Pyodide alike. */
const FIELDS: [string, number][] = [
  ["c_char", 1],
  ["c_uint8", 1],
  ["c_short", 2],
  ["c_int", 4],
  ["c_float", 4],
  ["c_double", 8],
];

/** Offsets of fields laid out as C lays a struct, and its size. */
function layout(sizes: number[]): { offsets: number[]; size: number } {
  const offsets: number[] = [];
  let at = 0;
  for (const s of sizes) {
    at = Math.ceil(at / s) * s;
    offsets.push(at);
    at += s;
  }
  const align = Math.max(...sizes);
  return { offsets, size: Math.ceil(at / align) * align };
}

const LIBC =
  "import ctypes\n\nlibc = ctypes.CDLL(None)\nlibc.strlen.argtypes = [ctypes.c_char_p]\nlibc.strlen.restype = ctypes.c_size_t\n";

const templates: Generator[] = [
  // ctypes.
  quick({
    id: "cpp.ctypes.layout",
    concept: "cpp.ctypes",
    slot: "ct-layout",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const fields = rng.shuffle(FIELDS).slice(0, rng.int(3, 4));
        const names = ["a", "b", "c", "d"].slice(0, fields.length);
        const { offsets, size } = layout(fields.map((f) => f[1]));
        const k = rng.int(1, fields.length - 1);
        const sum = fields.reduce((s, f) => s + f[1], 0);
        if (size === sum) return null;
        const answer = `${size} ${offsets[k]}`;
        const packed = fields.slice(0, k).reduce((s, f) => s + f[1], 0);
        const wrong = mistakes(answer, [
          `${sum} ${packed}`,
          `${sum} ${offsets[k]}`,
          `${size} ${packed}`,
          `${size + 8} ${offsets[k]}`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...output(
            `import ctypes\n\n\nclass Record(ctypes.Structure):\n    _fields_ = [${fields.map((f, i) => `("${names[i]}", ctypes.${f[0]})`).join(", ")}]\n\n\nprint(ctypes.sizeof(Record), Record.${names[k]}.offset)\n`,
            answer,
            {
              explanation: `ctypes lays the fields out as C would: each at the next multiple of its own size, here at ${offsets.join(", ")}, so ${names[k]} is at ${offsets[k]}. The size is rounded up to a multiple of the largest field: ${size}, for ${sum} bytes of data.`,
              hints: [
                "Place each field at the next multiple of its size.",
                "Round the end up to the largest field's size.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.ctypes.calls",
    concept: "cpp.ctypes",
    slot: "ct-calls",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const w = rng.pick(["kernel", "tensor", "layer", "batch", "token", "grad", "weights", "softmax", "logits"]);
        const n = rng.int(2, 99);
        const letter = rng.pick([..."abcdefghijklmnopqrstuvwxyz"]);
        const answer = `${w.length} ${n} ${letter.toUpperCase()}`;
        const wrong = mistakes(answer, [
          `${w.length + 1} ${n} ${letter.toUpperCase()}`,
          `${w.length} -${n} ${letter.toUpperCase()}`,
          `${w.length} ${n} ${letter.toUpperCase().charCodeAt(0)}`,
          `${w.length} ${n} ${letter}`,
        ]).filter((x) => !x.includes("-"));
        if (wrong.length < 3) return null;
        return {
          ...output(
            `${LIBC}\nprint(libc.strlen(b"${w}"), libc.abs(-${n}), chr(libc.toupper(ord("${letter}"))))\n`,
            answer,
            {
              explanation: `strlen counts the ${w.length} bytes of ${w} before its terminating zero. abs(-${n}) is ${n}. toupper takes and returns a character code as an int, so chr turns ${letter.toUpperCase().charCodeAt(0)} back into ${letter.toUpperCase()}.`,
              hints: [
                "strlen does not count the terminating zero.",
                "toupper returns an int, which chr turns into a character.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "cpp.ctypes.zero",
    concept: "cpp.ctypes",
    slot: "ct-calls",
    seconds: 60,
    make(rng) {
      const head = rng.pick(["id", "key", "name", "tag", "user"]);
      const tail = rng.pick(["value", "data", "rest", "x", "payload"]);
      const extra = rng.int(1, 6);
      const total = head.length + 1 + tail.length;
      return output(
        `${LIBC}\ndata = b"${head}\\0${tail}"\nbuf = ctypes.create_string_buffer(data, ${total + extra})\nprint(len(data), libc.strlen(data), len(buf), buf.value)\n`,
        `${total} ${head.length} ${total + extra} b'${head}'`,
        {
          explanation: `The bytes object holds ${total} bytes, a zero byte among them. A C string ends at its first zero byte, so strlen counts ${head.length} and buf.value reads b'${head}'. The buffer was made ${total + extra} bytes long.`,
          hints: ["Where does a C string end?", "len counts every byte; strlen stops at the first zero."],
        },
      );
    },
  }),

  // pybind11 and NumPy buffers.
  quick({
    id: "cpp.pybind11.strides",
    concept: "cpp.pybind11",
    slot: "pb-buffers",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const [fmt, size] = rng.pick([
          ["b", 1],
          ["h", 2],
          ["i", 4],
          ["d", 8],
        ] as [string, number][]);
        const rows = rng.int(2, 6);
        const cols = rng.int(2, 6);
        if (rows === cols) return null;
        const answer = `(${rows}, ${cols}) (${cols * size}, ${size})`;
        const wrong = mistakes(answer, [
          `(${rows}, ${cols}) (${size}, ${cols * size})`,
          `(${rows}, ${cols}) (${cols}, 1)`,
          `(${rows}, ${cols}) (${rows * size}, ${size})`,
          `(${cols}, ${rows}) (${rows * size}, ${size})`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...output(
            `from array import array\n\nm = memoryview(array("${fmt}", range(${rows * cols}))).cast("B").cast("${fmt}", (${rows}, ${cols}))\nprint(m.shape, m.strides)\n`,
            answer,
            {
              explanation: `The ${rows * cols} items of ${size} byte${size === 1 ? "" : "s"} are seen as ${rows} rows of ${cols}, in C order. One step along a row is one item, ${size} byte${size === 1 ? "" : "s"}; one step down is a whole row, ${cols} × ${size} = ${cols * size}.`,
              hints: ["Strides are in bytes, first axis first.", "How many bytes is one row?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "cpp.pybind11.flags",
    concept: "cpp.pybind11",
    slot: "pb-module",
    seconds: 35,
    make(rng) {
      const cases: [string, string, string[]][] = [
        ["std::out_of_range", "IndexError", ["RuntimeError", "ValueError", "KeyError"]],
        ["std::invalid_argument", "ValueError", ["TypeError", "RuntimeError", "IndexError"]],
        ["std::runtime_error", "RuntimeError", ["ValueError", "SystemError", "OSError"]],
        ["std::bad_alloc", "MemoryError", ["RuntimeError", "OverflowError", "SystemError"]],
        ["std::domain_error", "ValueError", ["ArithmeticError", "RuntimeError", "IndexError"]],
        ["std::length_error", "ValueError", ["IndexError", "OverflowError", "RuntimeError"]],
      ];
      const [thrown, raised, wrong] = rng.pick(cases);
      const fn = rng.pick(["load", "resize", "lookup", "solve", "allocate", "parse", "decode"]);
      return {
        ...word(
          `\`${fn}\`, a C++ function bound with pybind11, throws \`${thrown}\`. Which Python exception does its caller see?`,
          raised,
          {
            explanation: `pybind11 translates the standard exceptions: std::out_of_range to IndexError, std::invalid_argument, std::domain_error and std::length_error to ValueError, std::bad_alloc to MemoryError, and any other std::exception to RuntimeError. So ${thrown} becomes ${raised}.`,
            hints: [
              "Think of the Python exception for the same mistake.",
              "Anything pybind11 has no rule for becomes RuntimeError.",
            ],
            check: `${JSON.stringify(Object.fromEntries(cases.map(([t, r]) => [t, r])))}[${JSON.stringify(thrown)}]`,
          },
        ),
        wrong,
      };
    },
  }),
  short({
    id: "cpp.pybind11.views",
    concept: "cpp.pybind11",
    slot: "pb-buffers",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [dtype, size] = rng.pick([
          ["int8", 1],
          ["int16", 2],
          ["int32", 4],
          ["float32", 4],
          ["float64", 8],
        ] as [string, number][]);
        const rows = rng.int(2, 7);
        const cols = rng.int(2, 7);
        const step = rng.int(2, 3);
        const kind = rng.pick(["a.T", `a[:, ::${step}]`, `a[::${step}, :]`, `a.T[::${step}]`] as const);
        // The lesson's second Try it question uses a (4, 6) float64 transpose.
        if (kind === "a.T" && rows === 4 && cols === 6 && dtype === "float64") return null;
        const [s0, s1] = [cols * size, size];
        const strides =
          kind === "a.T"
            ? [s1, s0]
            : kind.startsWith("a[:,")
              ? [s0, s1 * step]
              : kind.startsWith("a[::")
                ? [s0 * step, s1]
                : [s1 * step, s0];
        const answer = `(${strides.join(", ")})`;
        return word(
          `\`a = np.zeros((${rows}, ${cols}), dtype=np.${dtype})\` is in C order. What is \`${kind}.strides\`? Write it as Python prints a tuple.`,
          answer,
          {
            explanation: `a's strides are (${s0}, ${s1}): a row is ${cols} items of ${size} byte${size === 1 ? "" : "s"}. ${
              kind === "a.T"
                ? "A transpose reverses them."
                : kind.startsWith("a.T")
                  ? `A transpose reverses them to (${s1}, ${s0}), and a step of ${step} along its first axis multiplies that stride by ${step}.`
                  : `A step of ${step} along an axis multiplies that axis's stride by ${step}.`
            } So the strides are ${answer}, a view of the same block with no copy.`,
            hints: ["Work out a's strides first.", "A transpose reverses them; a step multiplies one of them."],
            accept: [answer.replace(" ", ""), strides.join(", "), strides.join(" ")],
            check: `str(__import__("numpy").zeros((${rows}, ${cols}), dtype="${dtype}")${kind.slice(1)}.strides)`,
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);

import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cpp-undefined",
  title: "Undefined behaviour",
  dek: "A loop that counts to 31 at -O0 never stops at -O2, and the compiler is right both times. Some operations in C++ have no meaning at all, and the optimiser is allowed to assume a program never performs them. Learn what undefined behaviour is, what the compiler does on the strength of it, and how UndefinedBehaviorSanitizer and warnings find it before it finds you.",
  minutes: 50,
  teaches: [
    {
      id: "cpp.undefined-behaviour",
      title:
        "Undefined behaviour, and what the compiler may assume: operations the standard gives no meaning, among them signed overflow, reading outside an array, dereferencing null or freed memory, reading an uninitialised variable, shifting by the type's width or more, dividing by zero, falling off the end of a function that returns a value, and reading an object through a pointer of the wrong type; how it differs from implementation-defined and unspecified behaviour; the optimiser's licence to assume it never happens, so checks are folded away and loops never end; and the defined alternatives, unsigned arithmetic, checked indexing, std::bit_cast and overflow builtins",
    },
    {
      id: "cpp.ub-sanitiser",
      title:
        "Catching it with UBSan and warnings: -fsanitize=undefined, which checks overflow, shifts, array bounds, null pointers and missing returns as the program runs and reports the file, line and error; pairing it with AddressSanitizer; -fno-sanitize-recover=all, to stop at the first report, and UBSAN_OPTIONS in the environment; -Wall, -Wextra and -Werror at compile time, with warnings such as -Wreturn-type and -Wshift-count-overflow; and the limits of each, since a sanitiser sees only the code that runs and a warning only what the compiler can prove",
    },
  ],
  requires: ["cpp.optimisation-levels", "cpp.std-types", "cpp.references"],
  revisits: [
    "sys.sanitisers",
    "sys.overflow",
    "sys.fixed-width",
    "sys.memory-bugs",
    "sys.environment",
    "sys.process-tools",
  ],
  links: [
    {
      type: "formalises",
      from: "sys.overflow",
      to: "cpp.undefined-behaviour",
      note: "Fixed-width integers showed what the hardware does when a sum does not fit. The C++ standard says what a program may rely on: unsigned arithmetic wraps by definition, and signed overflow means nothing at all.",
    },
    {
      type: "applies",
      from: "sys.sanitisers",
      to: "cpp.ub-sanitiser",
      note: "UBSan works as AddressSanitizer does, by adding checks to the compiled code, and the two are built together with -fsanitize=address,undefined.",
    },
    {
      type: "contrasts",
      from: "cpp.optimisation-levels",
      to: "cpp.undefined-behaviour",
      note: "The as-if rule promises a program behaves as written only if it never performs undefined behaviour; one that does may behave differently at every level.",
    },
  ],
  tries: [
    {
      id: "cu-try-wrap",
      fileName: "wrap.py",
      code: "import ctypes\n\nbig = 2_000_000_000\nprint(big * 2)\nprint(ctypes.c_int32(big * 2).value)\nprint(1 << 32, ctypes.c_int32(1 << 32).value)\nprint(ctypes.c_uint32(-1).value)\n",
    },
  ],
});

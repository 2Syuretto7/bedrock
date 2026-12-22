import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "nm-floating-point",
  title: "Floating point",
  dek: "Every number a model computes is a float, and nearly every one of them is slightly wrong. Open a float up bit by bit, meet the values that are not numbers at all, and find the one bound on rounding that all the rest of this module is built on.",
  minutes: 50,
  teaches: [
    {
      id: "nm.ieee754",
      title: "How a float is stored: sign, exponent and significand",
    },
    {
      id: "nm.special-values",
      title: "Infinity, NaN, signed zero and subnormals",
    },
    {
      id: "nm.rounding",
      title: "Rounding to the nearest float, the unit in the last place, and machine epsilon",
    },
  ],
  requires: ["py.float-representation", "sys.fixed-width", "sys.binary-formats", "num.scientific-notation"],
  revisits: ["py.float-comparison", "sys.overflow", "sys.masks", "num.laws", "info.arithmetic-coding"],
  links: [
    {
      type: "formalises",
      from: "py.float-representation",
      to: "nm.rounding",
      note: "About 16 significant figures becomes a theorem: rounding to fp64 changes a number by at most one part in 2 to the 53.",
    },
    {
      type: "contrasts",
      from: "sys.overflow",
      to: "nm.special-values",
      note: "An integer that grows too large wraps round to a wrong number without a word. A float goes to infinity and stays there.",
    },
  ],
  tries: [
    {
      id: "fp-try-fields",
      fileName: "fields.py",
      code: 'import struct\n\n\ndef fields(x):\n    # The 64 bits of a float, as text, split into its three fields.\n    whole = int.from_bytes(struct.pack(">d", x), "big")\n    bits = f"{whole:064b}"\n    return bits[0], bits[1:12], bits[12:]\n\n\nfor x in (1.0, 2.0, 0.5, -6.5, 0.1):\n    sign, exponent, fraction = fields(x)\n    print(x)\n    print("  sign", sign, " exponent", exponent, "=", int(exponent, 2))\n    print("  fraction", fraction)\n',
    },
  ],
});

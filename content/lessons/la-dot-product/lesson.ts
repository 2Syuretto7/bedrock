import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-dot-product",
  title: "The dot product",
  dek: "One number from two vectors that says how far they point the same way. Meet the dot product and the angle it gives in any dimension, split a vector into a part along another and a part across it, and prove the two inequalities that every length and angle in linear algebra rests on.",
  minutes: 50,
  teaches: [
    {
      id: "la.dot-product",
      title:
        "The dot product: matching entries multiplied and added, its rules, v · v = |v|², u · v = |u||v| cos θ and the angle between two vectors, and perpendicular vectors",
    },
    {
      id: "la.projection",
      title:
        "Projection onto a vector, (u · v / u · u) u: the nearest multiple, the part left perpendicular, and the distance from a point to a line",
    },
    {
      id: "la.cauchy-schwarz",
      title:
        "The Cauchy–Schwarz inequality |u · v| ≤ |u||v|, equal only for parallel vectors, and the triangle inequality |u + v| ≤ |u| + |v|, both proved",
    },
  ],
  requires: ["la.vectors", "la.length", "geo.trig-ratios", "geo.inverse-trig", "geo.cosine-rule"],
  revisits: ["la.linear-combinations", "fn.perpendicular", "fn.vertex", "geo.unit-circle", "py.generators", "py.raise"],
  links: [
    {
      type: "formalises",
      from: "geo.cosine-rule",
      to: "la.dot-product",
      note: "Expanding |u − v|² with the dot product and setting it beside the cosine rule in the triangle with sides u, v and u − v gives u · v = |u||v| cos θ.",
    },
    {
      type: "formalises",
      from: "fn.perpendicular",
      to: "la.dot-product",
      note: "Lines with gradients m and n run along (1, m) and (1, n), whose dot product 1 + mn is 0 exactly when mn = −1: the rule for perpendicular lines is the dot product at work in two dimensions.",
    },
    {
      type: "applies",
      from: "fn.vertex",
      to: "la.projection",
      note: "The squared distance |v − tu|² is a quadratic in t that opens upwards, and its vertex, at t = (u · v)/(u · u), is the multiple of u nearest to v: the projection.",
    },
  ],
  tries: [
    {
      id: "vec-try-similar",
      fileName: "similar.py",
      code: 'import math\n\n\ndef angle(u, v):\n    # math.sumprod(u, v) is the dot product of u and v.\n    cos = math.sumprod(u, v) / math.sqrt(math.sumprod(u, u) * math.sumprod(v, v))\n    return math.degrees(math.acos(cos))\n\n\n# How often four words turn up near "cat", "dog" and "car": purr, bark, wheel, pet.\ncat = [6, 0, 0, 5]\ndog = [0, 5, 1, 6]\ncar = [0, 0, 7, 1]\nprint("cat and dog", round(angle(cat, dog), 1))\nprint("cat and car", round(angle(cat, car), 1))\nprint("dog and car", round(angle(dog, car), 1))\n',
    },
  ],
});

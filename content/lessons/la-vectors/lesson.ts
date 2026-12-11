import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-vectors",
  title: "Vectors and the dot product",
  dek: "A vector is a list of numbers: a point in space, an arrow, or a word as a model sees it. Add vectors and scale them, measure their lengths, and then meet the dot product, which turns two vectors into one number that says how far they point the same way.",
  minutes: 50,
  teaches: [
    {
      id: "la.vectors",
      title:
        "Vectors: lists of n numbers, drawn as arrows; adding them and multiplying by a number entry by entry, linear combinations, length from Pythagoras in every dimension, unit vectors, and the distance between two points as the length of their difference",
    },
    {
      id: "la.dot-product",
      title:
        "The dot product: the sum of the products of matching entries, its rules, v · v as the length squared, u · v = |u||v| cos θ and the angle between two vectors, perpendicular vectors, projection onto a vector, and the Cauchy–Schwarz inequality",
    },
  ],
  requires: ["geo.pythagoras", "geo.distance", "geo.trig-ratios", "geo.inverse-trig", "seq.sigma", "py.lists"],
  revisits: ["geo.unit-circle", "fn.vertex", "fn.perpendicular", "py.generators", "py.raise", "alg.elimination"],
  links: [
    {
      type: "applies",
      from: "geo.pythagoras",
      to: "la.vectors",
      note: "A vector's length is Pythagoras' theorem used once for each further dimension, and the distance between two points is the length of their difference.",
    },
    {
      type: "applies",
      from: "geo.trig-ratios",
      to: "la.dot-product",
      note: "The dot product of two vectors is the product of their lengths and the cosine of the angle between them, so the angle comes from the inverse cosine.",
    },
    {
      type: "formalises",
      from: "fn.perpendicular",
      to: "la.dot-product",
      note: "Lines with gradients m and n run along (1, m) and (1, n), whose dot product 1 + mn is 0 exactly when mn = −1: the rule for perpendicular lines is the dot product at work in two dimensions.",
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

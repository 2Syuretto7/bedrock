import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-vectors",
  title: "Vectors",
  dek: "A vector is a list of numbers: a point in space, an arrow, or a word as a model sees it. Add vectors and scale them entry by entry, combine them and ask which vectors two of them can reach, and measure lengths and distances in any number of dimensions.",
  minutes: 50,
  teaches: [
    {
      id: "la.vectors",
      title:
        "Vectors: ordered lists of n numbers, drawn as arrows from the origin or from one point to another, added and scaled entry by entry, with the parallelogram rule and parallel vectors as multiples of each other",
    },
    {
      id: "la.linear-combinations",
      title:
        "Linear combinations au + bv: finding the numbers that reach a target, which is a pair of simultaneous equations, and what the combinations of two vectors fill, a point, a line or a plane",
    },
    {
      id: "la.length",
      title:
        "Length from Pythagoras in every dimension, |av| = |a||v|, unit vectors, and the distance between two points as the length of their difference",
    },
  ],
  requires: ["geo.pythagoras", "geo.distance", "alg.elimination", "seq.sigma", "py.lists"],
  revisits: ["geo.similarity", "geo.polygons", "alg.substitution", "py.raise", "py.generators"],
  links: [
    {
      type: "applies",
      from: "geo.pythagoras",
      to: "la.length",
      note: "A vector's length is Pythagoras' theorem used once for each further dimension, and the distance between two points is the length of their difference.",
    },
    {
      type: "applies",
      from: "alg.elimination",
      to: "la.linear-combinations",
      note: "Finding the numbers a and b with au + bv equal to a target is a pair of simultaneous equations, one for each entry, solved by elimination.",
    },
    {
      type: "formalises",
      from: "geo.similarity",
      to: "la.vectors",
      note: "Scaling a vector by a number stretches it without turning it, as an enlargement does: parallel vectors are multiples of each other, as corresponding sides of similar triangles are.",
    },
  ],
});

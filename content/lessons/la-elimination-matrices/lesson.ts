import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-elimination-matrices",
  title: "Elimination as matrices",
  dek: "Every step of elimination is a multiplication by a simple matrix. Write each step as an elementary matrix and each exchange of rows as a permutation matrix, undo them, and multiply them together, so that the whole of elimination becomes one matrix that turns A into U.",
  minutes: 45,
  teaches: [
    {
      id: "la.elementary-matrices",
      title:
        "Elementary matrices: the identity with one entry changed, each elimination step as EA, its inverse adding back, and the product of the steps that turns A into U",
    },
    {
      id: "la.permutation-matrices",
      title:
        "Permutation matrices: the identity with its rows reordered, row exchanges as PA and column exchanges as AP, products of them, and undoing them",
    },
  ],
  requires: ["la.elimination", "la.matrix-multiply", "la.matrix-algebra", "count.permutations"],
  revisits: [
    "la.linear-systems",
    "la.matrix-vector",
    "la.linear-maps",
    "dm.injective-surjective",
    "dm.functions",
    "py.lists",
  ],
  links: [
    {
      type: "formalises",
      from: "la.elimination",
      to: "la.elementary-matrices",
      note: "Each row operation of elimination is multiplication on the left by an elementary matrix, so a whole run of elimination is one product of them: EA = U.",
    },
    {
      type: "applies",
      from: "count.permutations",
      to: "la.permutation-matrices",
      note: "There is one permutation matrix for each order of the rows, so n! of them for n rows, and multiplying two of them reorders the rows twice.",
    },
    {
      type: "formalises",
      from: "dm.injective-surjective",
      to: "la.permutation-matrices",
      note: "A permutation matrix moves the rows by a bijection of 1 to n, so it can always be undone, by the matrix of the inverse bijection.",
    },
  ],
});

import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-orthogonality",
  title: "Orthogonality",
  dek: "The four fundamental subspaces meet at right angles: the null space is perpendicular to every row, and the left null space to every column. Each pair splits its whole space between them, so every vector breaks into two perpendicular parts.",
  minutes: 50,
  teaches: [
    {
      id: "la2.orthogonal-subspaces",
      title:
        "Orthogonal subspaces, every vector of one perpendicular to every vector of the other: the row space perpendicular to the null space, and the column space to the left null space",
    },
    {
      id: "la2.orthogonal-complement",
      title:
        "The orthogonal complement V⊥, with dim V + dim V⊥ = n, the null space as the complement of the row space, and every x split into a row space part and a null space part",
    },
  ],
  requires: ["la2.rank-nullity", "la2.column-null-space", "la.dot-product", "la.transpose"],
  revisits: ["la2.basis", "la2.dimension", "la2.linear-transformations", "la.projection", "la.length"],
  links: [
    {
      type: "applies",
      from: "la.dot-product",
      to: "la2.orthogonal-subspaces",
      note: "Two subspaces are orthogonal when every dot product between them is 0, and because the dot product keeps sums and multiples, checking their bases is enough.",
    },
    {
      type: "formalises",
      from: "la.projection",
      to: "la2.orthogonal-complement",
      note: "Projecting onto a line split a vector into a part along the line and a part perpendicular to it; the orthogonal complement makes that split exact for every subspace.",
    },
  ],
});

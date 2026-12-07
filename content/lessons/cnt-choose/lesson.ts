import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cnt-choose",
  title: "Choosing",
  dek: "Count the ways to choose k things from n when order does not matter, n!/(k!(n − k)!), and see the same numbers fill Pascal's triangle, add up by Pascal's rule and give the coefficients of (a + b)ⁿ.",
  minutes: 45,
  teaches: [
    {
      id: "count.combinations",
      title:
        "Combinations: k things chosen from n different things, order not mattering, in C(n, k) = n!/(k!(n − k)!) ways, with C(n, k) = C(n, n − k)",
    },
    {
      id: "count.pascal",
      title:
        "Pascal's triangle: Pascal's rule C(n, k) = C(n − 1, k − 1) + C(n − 1, k), and the binomial theorem, (a + b)ⁿ as the sum of C(n, k) aⁿ⁻ᵏ bᵏ",
    },
  ],
  requires: ["count.factorial", "count.permutations"],
  revisits: ["alg.expand", "seq.sigma", "count.product-rule", "count.sum-rule", "ex.laws"],
  links: [
    {
      type: "contrasts",
      from: "count.permutations",
      to: "count.combinations",
      note: "A permutation counts every order of the same things apart and a combination counts them once, so each choice of k things is k! permutations.",
    },
    {
      type: "applies",
      from: "alg.expand",
      to: "count.pascal",
      note: "The binomial theorem is expanding brackets by counting: each term of (a + b)ⁿ comes from taking a or b in every bracket.",
    },
    {
      type: "applies",
      from: "count.sum-rule",
      to: "count.pascal",
      note: "Pascal's rule is the sum rule: the choices that take one particular thing and those that leave it out share nothing.",
    },
  ],
});

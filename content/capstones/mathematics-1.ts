import type { CapstoneSpec, WrittenPart } from "./types";

const SETS: WrittenPart = {
  id: "sets-functions",
  title: "Sets and functions",
  prompt:
    "(i) Prove that for any sets $A$, $B$ and $C$, $\\; A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$. (ii) Let $f : A \\to B$ and $g : B \\to C$. Prove that if $g \\circ f$ is injective, then $f$ is injective. Then show, with an example, that $g$ need not be injective.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "strategy",
        guide:
          "In (i), proves both inclusions, each from an arbitrary element, or gives a chain of equivalences each of which holds both ways. In (ii), starts from f(x) = f(y) for arbitrary x and y and reaches x = y, not the other way round. Score 1 when only one of the two is right.",
        concepts: ["dm.set-operations", "dm.functions"],
      },
      {
        criterion: "cases",
        guide:
          "In (i), covers both x ∈ B and x ∈ C in the first inclusion, and both x ∈ A ∩ B and x ∈ A ∩ C in the second, or treats each or as a split into cases within a chain of equivalences. Score 1 when the cases of only one inclusion are covered, or when the cases are folded into one line rather than taken one at a time.",
        concepts: ["dm.set-operations"],
      },
      {
        criterion: "definitions",
        guide:
          "Uses the definitions exactly: ∩ as and, ∪ as or, and injective as f(x) = f(y) implying x = y. In (ii), applies g to both sides of f(x) = f(y) and then uses that g ∘ f is injective.",
        concepts: ["dm.sets", "dm.functions", "dm.injective-surjective"],
      },
      {
        criterion: "conclusion",
        guide:
          "Concludes that the two sets are equal because each is a subset of the other, and that f is injective; and gives an example in which g ∘ f really is injective and g really is not, such as A = {1}, B = {1, 2}, C = {1} with f(1) = 1 and g(1) = g(2) = 1.",
        concepts: ["dm.functions"],
      },
    ],
  },
  solution: [
    "(i) Let $x \\in A \\cap (B \\cup C)$. Then $x \\in A$, and $x \\in B$ or $x \\in C$. If $x \\in B$, then $x \\in A \\cap B$; if $x \\in C$, then $x \\in A \\cap C$. Either way $x \\in (A \\cap B) \\cup (A \\cap C)$, so $A \\cap (B \\cup C) \\subseteq (A \\cap B) \\cup (A \\cap C)$.",
    "Conversely, let $x \\in (A \\cap B) \\cup (A \\cap C)$. If $x \\in A \\cap B$, then $x \\in A$ and $x \\in B$, so $x \\in B \\cup C$. If $x \\in A \\cap C$, then $x \\in A$ and $x \\in C$, so $x \\in B \\cup C$. Either way $x \\in A \\cap (B \\cup C)$, so $(A \\cap B) \\cup (A \\cap C) \\subseteq A \\cap (B \\cup C)$.",
    "Each set is a subset of the other, so they are equal.",
    "(ii) Suppose $g \\circ f$ is injective, and let $x, y \\in A$ with $f(x) = f(y)$. Applying $g$ to both sides gives $g(f(x)) = g(f(y))$, that is $(g \\circ f)(x) = (g \\circ f)(y)$. As $g \\circ f$ is injective, $x = y$. So $f$ is injective.",
    "For $g$, take $A = \\{1\\}$, $B = \\{1, 2\\}$ and $C = \\{1\\}$, with $f(1) = 1$ and $g(1) = g(2) = 1$. Then $g \\circ f$ is injective, since its domain has only one element, but $g$ is not, since $g(1) = g(2)$ while $1 \\ne 2$.",
  ].join("\n"),
  alternatives: [
    "(i) As a chain of equivalences: $x \\in A \\cap (B \\cup C)$ if and only if $x \\in A$ and ($x \\in B$ or $x \\in C$), if and only if ($x \\in A$ and $x \\in B$) or ($x \\in A$ and $x \\in C$), by the distributive law of logic, if and only if $x \\in (A \\cap B) \\cup (A \\cap C)$.",
  ],
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Let $x \\in A \\cap (B \\cup C)$. Then $x \\in A$, and $x \\in B$ or $x \\in C$. If $x \\in B$, then $x \\in A \\cap B$; if $x \\in C$, then $x \\in A \\cap C$. Either way $x \\in (A \\cap B) \\cup (A \\cap C)$.",
        "Conversely let $x \\in (A \\cap B) \\cup (A \\cap C)$. If $x \\in A \\cap B$, then $x \\in A$ and $x \\in B \\subseteq B \\cup C$; if $x \\in A \\cap C$, then $x \\in A$ and $x \\in C \\subseteq B \\cup C$. Either way $x \\in A \\cap (B \\cup C)$.",
        "Each side is a subset of the other, so they are equal.",
        "(ii) Suppose $g \\circ f$ is injective and $f(x) = f(y)$. Applying $g$ gives $g(f(x)) = g(f(y))$, so $x = y$ as $g \\circ f$ is injective. So $f$ is injective.",
        "For $g$: take $A = \\{1\\}$, $B = \\{1, 2\\}$, $C = \\{1\\}$, $f(1) = 1$ and $g(1) = g(2) = 1$. Then $g \\circ f$ has one element in its domain, so it is injective, but $g(1) = g(2)$ with $1 \\ne 2$, so $g$ is not.",
      ].join("\n"),
      scores: { strategy: 2, cases: 2, definitions: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "one inclusion only",
      answer: [
        "(i) Let $x \\in A \\cap (B \\cup C)$, so $x \\in A$ and $x$ is in $B$ or in $C$.",
        "If $x \\in B$, then $x \\in A \\cap B$; if $x \\in C$, then $x \\in A \\cap C$. So $x \\in (A \\cap B) \\cup (A \\cap C)$.",
        "Hence $A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$.",
        "(ii) If $f(x) = f(y)$ then $g(f(x)) = g(f(y))$, and since $g \\circ f$ is injective, $x = y$. So $f$ is injective.",
        "With $f : \\{1\\} \\to \\{1, 2\\}$, $f(1) = 1$, and $g : \\{1, 2\\} \\to \\{1\\}$, $g \\circ f$ is injective but $g(1) = g(2)$, so $g$ is not.",
      ].join("\n"),
      scores: { strategy: 1, cases: 1, definitions: 2, conclusion: 1 },
      failsAt: 3,
      failure: "non-sequitur",
    },
    {
      label: "injective run backwards",
      answer: [
        "(i) If $x \\in A$ and ($x \\in B$ or $x \\in C$), then taking the two cases, $x \\in A \\cap B$ or $x \\in A \\cap C$; so the left side is inside the right.",
        "If $x \\in A \\cap B$ or $x \\in A \\cap C$, then in either case $x \\in A$ and $x \\in B \\cup C$; so the right side is inside the left, and the two are equal.",
        "(ii) Suppose $x = y$. Then $f(x) = f(y)$, and so $g(f(x)) = g(f(y))$, which agrees with $g \\circ f$ being injective. So $f$ is injective.",
        "For $g$, let $f(1) = 1$ from $\\{1\\}$ to $\\{1, 2\\}$ and $g(1) = g(2) = 1$: $g \\circ f$ is injective but $g$ is not.",
      ].join("\n"),
      scores: { strategy: 1, cases: 2, definitions: 0, conclusion: 1 },
      failsAt: 3,
      failure: "non-sequitur",
    },
    {
      label: "an example that is not one",
      answer: [
        "(i) Let $x \\in A \\cap (B \\cup C)$: $x \\in A$, and $x \\in B$ or $x \\in C$, so $x \\in A \\cap B$ or $x \\in A \\cap C$, that is $x \\in (A \\cap B) \\cup (A \\cap C)$.",
        "Let $x \\in (A \\cap B) \\cup (A \\cap C)$: in either case $x \\in A$, and $x \\in B$ or $x \\in C$, so $x \\in A \\cap (B \\cup C)$. Both inclusions hold, so the sets are equal.",
        "(ii) Let $f(x) = f(y)$. Then $(g \\circ f)(x) = g(f(x)) = g(f(y)) = (g \\circ f)(y)$, and $g \\circ f$ is injective, so $x = y$. So $f$ is injective.",
        "For $g$: take $f(x) = x$ and $g(x) = x^2$ on the integers. Then $g$ is not injective, as $g(-1) = g(1)$.",
      ].join("\n"),
      scores: { strategy: 2, cases: 1, definitions: 2, conclusion: 0 },
      failsAt: 4,
      failure: "non-sequitur",
    },
    {
      label: "brief, the cases folded together",
      answer: [
        "(i) $x \\in A \\cap (B \\cup C)$ means $x \\in A$ and ($x \\in B$ or $x \\in C$), so $x$ is in $A \\cap B$ or in $A \\cap C$.",
        "Conversely, an $x$ in $A \\cap B$ or in $A \\cap C$ is in $A$ and in $B$ or $C$. Each side is inside the other, so the sets are equal.",
        "(ii) $f(x) = f(y)$ gives $g(f(x)) = g(f(y))$, so $x = y$, as $g \\circ f$ is injective. So $f$ is injective.",
        "$g$ need not be: with $f : \\{1\\} \\to \\{1, 2\\}$, $f(1) = 1$, and $g$ sending both 1 and 2 to 1, $g \\circ f$ is injective on one element, and $g$ is not.",
      ].join("\n"),
      scores: { strategy: 2, cases: 1, definitions: 2, conclusion: 2 },
      failsAt: null,
    },
  ],
};

const INDUCTION: WrittenPart = {
  id: "induction",
  title: "Two inductions",
  prompt:
    "(i) Prove by induction that $1 \\cdot 2 + 2 \\cdot 3 + \\cdots + n(n+1) = \\frac{n(n+1)(n+2)}{3}$ for every whole number $n \\ge 1$. (ii) Prove by strong induction that every whole number $n \\ge 1$ is a sum of different powers of 2, such as $13 = 8 + 4 + 1$ or $16 = 16$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "strategy",
        guide:
          "(i) by ordinary induction: the case n = 1, and a step from n to n + 1 that uses the formula for n. (ii) by strong induction: for n, takes the largest power of 2 that is at most n, 2^k, and applies the hypothesis to n − 2^k, a smaller number. Score 1 when only one of the two is set up rightly.",
        concepts: ["dm.induction", "dm.strong-induction"],
      },
      {
        criterion: "cases",
        guide:
          "Proves the base cases: in (i), n = 1, where both sides are 2; in (ii), n = 1 = 2⁰, or more generally n itself a power of 2, which needs no hypothesis, and so never applies the hypothesis to 0.",
        concepts: ["dm.induction"],
      },
      {
        criterion: "justified",
        guide:
          "Gets the step's algebra right in (i): n(n+1)(n+2)/3 + (n+1)(n+2) = (n+1)(n+2)(n+3)/3. In (ii), says why the hypothesis applies, 1 ≤ n − 2^k < n, and why the powers stay different: n < 2^(k+1), so n − 2^k < 2^k and every power in n − 2^k is smaller than 2^k.",
        concepts: ["dm.strong-induction"],
      },
      {
        criterion: "conclusion",
        guide:
          "Concludes each part for every n ≥ 1, by induction and by strong induction, without assuming at any point what it is proving.",
        concepts: ["dm.induction"],
      },
    ],
  },
  solution: [
    "(i) Let $P(n)$ be the statement $1 \\cdot 2 + 2 \\cdot 3 + \\cdots + n(n+1) = \\frac{n(n+1)(n+2)}{3}$.",
    "Base case: for $n = 1$ the left side is $1 \\cdot 2 = 2$ and the right side is $\\frac{1 \\cdot 2 \\cdot 3}{3} = 2$.",
    "Step: suppose $P(n)$ holds for some $n \\ge 1$. Then the sum up to $(n+1)(n+2)$ is $\\frac{n(n+1)(n+2)}{3} + (n+1)(n+2) = (n+1)(n+2)\\left(\\frac{n}{3} + 1\\right) = \\frac{(n+1)(n+2)(n+3)}{3}$, which is $P(n+1)$.",
    "So by induction $P(n)$ holds for every $n \\ge 1$.",
    "(ii) Let $Q(n)$ say that $n$ is a sum of different powers of 2. Take $n \\ge 1$ and suppose $Q(m)$ holds for every $m$ with $1 \\le m < n$. Let $2^k$ be the largest power of 2 with $2^k \\le n$, so $n < 2^{k+1}$.",
    "If $n = 2^k$, then $n$ is itself a power of 2, and $Q(n)$ holds. This covers the base case $n = 1 = 2^0$.",
    "Otherwise $m = n - 2^k$ has $1 \\le m < n$, so by the hypothesis $m$ is a sum of different powers of 2. Each of them is at most $m$, and $m < 2^{k+1} - 2^k = 2^k$, so none of them is $2^k$.",
    "So $n = 2^k + m$ is a sum of different powers of 2, and $Q(n)$ holds. By strong induction, $Q(n)$ holds for every $n \\ge 1$.",
  ].join("\n"),
  alternatives: [
    "(ii) By strong induction on whether $n$ is even or odd: $n = 1 = 2^0$. If $n = 2m$ is even, then $1 \\le m < n$, and doubling each of the different powers of 2 that add to $m$ gives different powers of 2, none of them $2^0$, that add to $n$. If $n = 2m + 1 > 1$ is odd, then $1 \\le m < n$; doubling the powers that add to $m$ gives different powers of 2, none of them $2^0$, that add to $2m$, and adding $2^0$ gives $n$ with the powers still different.",
  ],
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) For $n = 1$: $1 \\cdot 2 = 2$ and $\\frac{1 \\cdot 2 \\cdot 3}{3} = 2$.",
        "Assume the formula for $n$. Adding $(n+1)(n+2)$ gives $\\frac{n(n+1)(n+2)}{3} + (n+1)(n+2) = \\frac{(n+1)(n+2)(n+3)}{3}$, the formula for $n + 1$.",
        "So by induction it holds for every $n \\ge 1$.",
        "(ii) Strong induction on $n$. Given $n \\ge 1$, assume every $m$ with $1 \\le m < n$ is a sum of different powers of 2, and let $2^k \\le n < 2^{k+1}$.",
        "If $n = 2^k$ we are done; this includes $n = 1$. Otherwise $m = n - 2^k$ satisfies $1 \\le m < n$, so it is a sum of different powers of 2.",
        "As $m < 2^k$, all those powers are below $2^k$, so adding $2^k$ gives $n$ as a sum of different powers of 2. By strong induction this holds for every $n \\ge 1$.",
      ].join("\n"),
      scores: { strategy: 2, cases: 2, justified: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the step assumes what it proves",
      answer: [
        "(i) For $n = 1$ both sides are 2.",
        "Suppose the formula holds for $n + 1$. Taking the last term, $(n+1)(n+2)$, from both sides gives the formula for $n$, which we know holds.",
        "So the formula holds for $n + 1$, and by induction for every $n \\ge 1$.",
        "(ii) Every $n$ has a largest power of 2, $2^k \\le n$. If $n = 2^k$ it is one power already; otherwise, by strong induction, $n - 2^k$, which is smaller, is a sum of different powers of 2, all below $2^k$ as $n < 2^{k+1}$.",
        "So every $n \\ge 1$ is a sum of different powers of 2.",
      ].join("\n"),
      scores: { strategy: 1, cases: 2, justified: 1, conclusion: 0 },
      failsAt: 2,
      failure: "circular-step",
    },
    {
      label: "the powers not kept different",
      answer: [
        "(i) The case $n = 1$: $2 = \\frac{6}{3}$. If it holds for $n$, the sum to $n + 1$ is $\\frac{n(n+1)(n+2)}{3} + (n+1)(n+2) = \\frac{(n+1)(n+2)(n+3)}{3}$. So it holds for all $n \\ge 1$.",
        "(ii) $1 = 2^0$. Suppose every $m < n$ is a sum of different powers of 2.",
        "If $n$ is even, $n = 2 + (n - 2)$, and $n - 2 < n$ is a sum of different powers of 2, so $n$ is too.",
        "If $n$ is odd, $n = 1 + (n - 1)$, and $n - 1$ is a sum of different powers of 2, so $n$ is too.",
        "By strong induction, every $n \\ge 1$ is a sum of different powers of 2.",
      ].join("\n"),
      scores: { strategy: 1, cases: 1, justified: 0, conclusion: 1 },
      failsAt: 3,
      failure: "unjustified-step",
    },
    {
      label: "brief, one reason left out",
      answer: [
        "(i) $n = 1$: both sides are 2. Step: $\\frac{n(n+1)(n+2)}{3} + (n+1)(n+2) = \\frac{(n+1)(n+2)(n+3)}{3}$. So it holds for all $n \\ge 1$ by induction.",
        "(ii) Strong induction. Take the largest $2^k \\le n$. If $n = 2^k$, it is one power, which covers $n = 1$. Otherwise $n - 2^k$ is at least 1 and smaller than both $n$ and $2^k$, so it is a sum of different powers of 2 below $2^k$, and adding $2^k$ finishes it.",
      ].join("\n"),
      scores: { strategy: 2, cases: 2, justified: 1, conclusion: 2 },
      failsAt: null,
    },
  ],
};

const CONGRUENCES: WrittenPart = {
  id: "congruences",
  title: "An inverse and a relation",
  prompt:
    "(i) Use the extended Euclidean algorithm to find integers $s$ and $t$ with $41s + 12t = 1$, showing each step, and so find the inverse of 12 modulo 41. (ii) Find every integer $x$ with $12x \\equiv 5 \\pmod{41}$, and prove that there are no others. (iii) On the integers, let $a \\sim b$ when $a^2 \\equiv b^2 \\pmod{5}$. Prove that $\\sim$ is an equivalence relation, and find its classes, with a reason.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "justified",
        guide:
          "Runs Euclid's algorithm and works back correctly, showing each step as asked: 41 = 3·12 + 5, 12 = 2·5 + 2, 5 = 2·2 + 1, so 1 = 5 − 2·2 = 5·5 − 2·12 = 5·41 − 17·12, giving s = 5, t = −17 and the inverse 24; and finds x ≡ 24·5 = 120 ≡ 38. Score 1 when the answers are right but the working back is not shown. A slip in the arithmetic that changes an answer scores 0.",
        concepts: ["dm.bezout", "dm.modular-inverses"],
      },
      {
        criterion: "strategy",
        guide:
          "In (ii), proves both directions: that every x ≡ 38 is a solution, since congruences multiply, and that every solution is ≡ 38, by multiplying 12x ≡ 5 by the inverse 24. Score 1 when it only checks that 38 works, or only cites that 12 has an inverse modulo 41 for the solution being unique.",
        concepts: ["dm.congruences"],
      },
      {
        criterion: "definitions",
        guide:
          "In (iii), proves the three properties, reflexive, symmetric and transitive, from the definition, a ∼ b when 5 divides a² − b², each for arbitrary integers. Score 1 when one property is missing or only asserted.",
        concepts: ["dm.relations", "dm.equivalence-classes"],
      },
      {
        criterion: "cases",
        guide:
          "Finds the classes by showing that a² modulo 5 depends only on a modulo 5, because congruences multiply, and then checks all five remainders 0 to 4, rather than a few examples.",
        concepts: ["dm.congruences", "dm.equivalence-classes"],
      },
      {
        criterion: "conclusion",
        guide:
          "States s = 5 and t = −17, or another correct pair; the inverse, 24; every solution, x = 38 + 41k for an integer k; and the three classes: the multiples of 5, the integers ≡ 1 or 4, and the integers ≡ 2 or 3 (mod 5).",
      },
    ],
  },
  solution: [
    "(i) Euclid's algorithm on 41 and 12: $41 = 3 \\cdot 12 + 5$, $12 = 2 \\cdot 5 + 2$, $5 = 2 \\cdot 2 + 1$, so $\\gcd(41, 12) = 1$.",
    "Working back: $1 = 5 - 2 \\cdot 2 = 5 - 2(12 - 2 \\cdot 5) = 5 \\cdot 5 - 2 \\cdot 12 = 5(41 - 3 \\cdot 12) - 2 \\cdot 12 = 5 \\cdot 41 - 17 \\cdot 12$.",
    "So $s = 5$ and $t = -17$. Then $12 \\cdot (-17) \\equiv 1 \\pmod{41}$, and the inverse of 12 modulo 41 is $-17 \\equiv 24$; indeed $12 \\cdot 24 = 288 = 7 \\cdot 41 + 1$.",
    "(ii) If $x \\equiv 38 \\pmod{41}$, then $12x \\equiv 12 \\cdot 38 = 456 = 11 \\cdot 41 + 5 \\equiv 5$, since congruences multiply. So every such $x$ is a solution.",
    "Conversely, if $12x \\equiv 5 \\pmod{41}$, multiplying both sides by 24 gives $288x \\equiv 120$, and as $288 \\equiv 1$ and $120 = 2 \\cdot 41 + 38$, $x \\equiv 38 \\pmod{41}$.",
    "So the solutions are exactly the integers $x = 38 + 41k$, for an integer $k$.",
    "(iii) $a \\sim b$ means $5 \\mid a^2 - b^2$. Reflexive: $a^2 - a^2 = 0$, and $5 \\mid 0$. Symmetric: if $5 \\mid a^2 - b^2$, then $5 \\mid -(a^2 - b^2) = b^2 - a^2$. Transitive: if $5 \\mid a^2 - b^2$ and $5 \\mid b^2 - c^2$, then 5 divides their sum, $a^2 - c^2$. So $\\sim$ is an equivalence relation.",
    "If $a \\equiv r \\pmod{5}$, then $a^2 \\equiv r^2$, since congruences multiply, so $a^2$ modulo 5 depends only on the remainder $r$. For $r = 0, 1, 2, 3, 4$, $r^2 = 0, 1, 4, 9, 16 \\equiv 0, 1, 4, 4, 1$.",
    "So there are three classes: the multiples of 5; the integers $\\equiv 1$ or $4 \\pmod{5}$, whose squares are $\\equiv 1$; and the integers $\\equiv 2$ or $3 \\pmod{5}$, whose squares are $\\equiv 4$.",
  ].join("\n"),
  alternatives: [
    "(i) Any pair $s = 5 + 12j$, $t = -17 - 41j$, for an integer $j$, is right as well.",
    "(iii) For the classes: $a^2 - b^2 = (a - b)(a + b)$, and 5 is prime, so by Euclid's lemma $a \\sim b$ exactly when $a \\equiv b$ or $a \\equiv -b \\pmod{5}$, which gives the same three classes.",
  ],
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) $41 = 3 \\cdot 12 + 5$, $12 = 2 \\cdot 5 + 2$, $5 = 2 \\cdot 2 + 1$.",
        "Back: $1 = 5 - 2 \\cdot 2 = 5 \\cdot 5 - 2 \\cdot 12 = 5 \\cdot 41 - 17 \\cdot 12$, so $s = 5$, $t = -17$, and $12^{-1} \\equiv -17 \\equiv 24 \\pmod{41}$.",
        "(ii) Multiplying $12x \\equiv 5$ by 24 gives $x \\equiv 120 \\equiv 38 \\pmod{41}$, so any solution is $\\equiv 38$.",
        "And any $x \\equiv 38$ works: $12 \\cdot 38 = 456 = 11 \\cdot 41 + 5$. So the solutions are $x = 38 + 41k$.",
        "(iii) $a^2 - a^2 = 0$ is divisible by 5; if 5 divides $a^2 - b^2$ it divides $b^2 - a^2$; if it divides $a^2 - b^2$ and $b^2 - c^2$ it divides their sum $a^2 - c^2$. So $\\sim$ is an equivalence relation.",
        "Squares modulo 5 depend only on $a$ modulo 5, as congruences multiply, and $0, 1, 2, 3, 4$ square to $0, 1, 4, 4, 1$. The classes are $a \\equiv 0$, $a \\equiv \\pm 1$ and $a \\equiv \\pm 2 \\pmod{5}$.",
      ].join("\n"),
      scores: { justified: 2, strategy: 2, definitions: 2, cases: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "a slip working back",
      answer: [
        "(i) $41 = 3 \\cdot 12 + 5$, $12 = 2 \\cdot 5 + 2$, $5 = 2 \\cdot 2 + 1$.",
        "So $1 = 5 - 2 \\cdot 2 = 5 - 2(12 - 2 \\cdot 5) = 3 \\cdot 5 - 2 \\cdot 12 = 3 \\cdot 41 - 11 \\cdot 12$, and the inverse of 12 is $-11 \\equiv 30$.",
        "(ii) $x \\equiv 30 \\cdot 5 = 150 \\equiv 27 \\pmod{41}$: multiplying by the inverse shows every solution is $\\equiv 27$, and every $x \\equiv 27$ works, as congruences multiply.",
        "(iii) Reflexive as $5 \\mid 0$; symmetric as $5 \\mid a^2 - b^2$ gives $5 \\mid b^2 - a^2$; transitive by adding $a^2 - b^2$ and $b^2 - c^2$.",
        "As $a \\equiv r$ gives $a^2 \\equiv r^2$, check $r = 0$ to $4$: the squares are $0, 1, 4, 4, 1$. Three classes: $r = 0$; $r = 1, 4$; $r = 2, 3$.",
      ].join("\n"),
      scores: { justified: 0, strategy: 2, definitions: 2, cases: 2, conclusion: 0 },
      failsAt: 2,
      failure: "unjustified-step",
    },
    {
      label: "the classes from a few examples",
      answer: [
        "(i) $41 = 3 \\cdot 12 + 5$, $12 = 2 \\cdot 5 + 2$, $5 = 2 \\cdot 2 + 1$, and working back $1 = 5 \\cdot 41 - 17 \\cdot 12$. The inverse of 12 is $-17 \\equiv 24$.",
        "(ii) $x \\equiv 24 \\cdot 5 = 120 \\equiv 38$; multiplying by 24 shows every solution is $\\equiv 38$, and $12 \\cdot 38 \\equiv 5$ shows each $x \\equiv 38$ works. So $x = 38 + 41k$.",
        "(iii) $5 \\mid 0$, so it is reflexive. If $5 \\mid a^2 - b^2$ then $5 \\mid b^2 - a^2$, so it is symmetric. Adding $a^2 - b^2$ and $b^2 - c^2$ shows it is transitive.",
        "Now $1^2 = 1$, $4^2 = 16$, $6^2 = 36$ and $9^2 = 81$ all leave 1 on division by 5, and $2^2 = 4$, $3^2 = 9$ and $7^2 = 49$ leave 4, so those are the classes, with the multiples of 5.",
      ].join("\n"),
      scores: { justified: 1, strategy: 2, definitions: 2, cases: 0, conclusion: 1 },
      failsAt: 4,
      failure: "quantifier-slip",
    },
    {
      label: "uniqueness cited, not shown",
      answer: [
        "(i) Euclid: $41 = 3 \\cdot 12 + 5$, $12 = 2 \\cdot 5 + 2$, $5 = 2 \\cdot 2 + 1$. Working back, $1 = 5 \\cdot 41 + (-17) \\cdot 12$, so $s = 5$, $t = -17$, and the inverse of 12 modulo 41 is $24$.",
        "(ii) $x = 24 \\cdot 5 = 120 \\equiv 38$. Since 12 has an inverse modulo 41, the solution is unique modulo 41, so the solutions are $38 + 41k$.",
        "(iii) The relation is reflexive ($5 \\mid 0$), symmetric ($5 \\mid a^2 - b^2$ gives $5 \\mid b^2 - a^2$) and transitive (5 divides $(a^2 - b^2) + (b^2 - c^2)$, a sum of multiples of 5), so it is an equivalence relation.",
        "$a \\equiv r$ gives $a^2 \\equiv r^2 \\pmod{5}$, and $r = 0, \\ldots, 4$ give $0, 1, 4, 4, 1$: the classes are the remainders $\\{0\\}$, $\\{1, 4\\}$ and $\\{2, 3\\}$.",
      ].join("\n"),
      scores: { justified: 1, strategy: 1, definitions: 2, cases: 2, conclusion: 2 },
      failsAt: null,
    },
  ],
};

const GRAPHS: WrittenPart = {
  id: "graphs",
  title: "Graphs and trees",
  prompt:
    "(i) Prove that a graph with $n$ vertices and fewer than $n - 1$ edges is not connected. (ii) Prove that in every graph with at least two vertices, two different vertices have the same degree. (iii) A tree has four vertices of degree 3, two of degree 2, and every other vertex is a leaf. Find how many leaves it has, and prove your answer.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "strategy",
        guide:
          "In (i), argues through a spanning tree, by contradiction, or by induction on the edges, that a connected graph on n vertices needs at least n − 1 edges. In (ii), sets out the n possible degrees 0 to n − 1 for n vertices and rules one of them out, so that two vertices must share a degree. Score 1 when only one of the two is set up rightly.",
        concepts: ["dm.trees", "dm.graphs", "dm.connectivity"],
      },
      {
        criterion: "justified",
        guide:
          "Gives the reasons: a connected graph has a spanning tree, and a tree on n vertices has n − 1 edges, all of them edges of the graph; a vertex of degree n − 1 is joined to every other vertex, so that then no vertex has degree 0; and in (iii), the tree's n − 1 edges and the handshake lemma, the degrees adding to twice the number of edges.",
        concepts: ["dm.spanning-trees", "dm.trees", "dm.graphs"],
      },
      {
        criterion: "cases",
        guide:
          "In (ii), treats both cases, that some vertex has degree 0 and that none does (or, the same, degree n − 1), and applies the pigeonhole principle to at most n − 1 values for n vertices.",
        concepts: ["dm.graphs", "dm.pigeonhole"],
      },
      {
        criterion: "conclusion",
        guide:
          "Concludes (i) and (ii) as stated, and in (iii) that the tree has 6 leaves, from 16 + L = 2(5 + L), so 12 vertices in all.",
      },
    ],
  },
  solution: [
    "(i) Suppose, for a contradiction, that a graph $G$ with $n$ vertices and fewer than $n - 1$ edges is connected.",
    "Every connected graph has a spanning tree: a tree whose vertices are all $n$ vertices of $G$ and whose edges are edges of $G$. A tree with $n$ vertices has exactly $n - 1$ edges.",
    "So $G$ has at least $n - 1$ edges, a contradiction. Hence $G$ is not connected.",
    "(ii) Let $G$ have $n \\ge 2$ vertices. Each vertex is joined to at most the $n - 1$ others, so each degree is one of the $n$ numbers $0, 1, \\ldots, n - 1$.",
    "Degrees $0$ and $n - 1$ cannot both occur: a vertex of degree $n - 1$ is joined to every other vertex, so then no vertex has degree 0.",
    "So the $n$ degrees take at most $n - 1$ different values: either no vertex has degree $0$, and the degrees lie in $1, \\ldots, n - 1$, or none has degree $n - 1$, and they lie in $0, \\ldots, n - 2$. By the pigeonhole principle, two different vertices have the same degree.",
    "(iii) Let the tree have $L$ leaves. Then it has $n = 4 + 2 + L = 6 + L$ vertices and, being a tree, $n - 1 = 5 + L$ edges.",
    "By the handshake lemma, the degrees add to twice the number of edges: $4 \\cdot 3 + 2 \\cdot 2 + L \\cdot 1 = 2(5 + L)$, so $16 + L = 10 + 2L$ and $L = 6$.",
    "So the tree has 6 leaves, and 12 vertices in all.",
  ].join("\n"),
  alternatives: [
    "(i) By induction on the edges: a graph with $n$ vertices and no edges has $n$ components, and adding an edge joins at most two components into one, so a graph with $m$ edges has at least $n - m$ components, which is at least 2 when $m < n - 1$.",
  ],
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) If $G$ were connected it would have a spanning tree, with all $n$ vertices and $n - 1$ edges, each an edge of $G$. Then $G$ would have at least $n - 1$ edges. So it is not connected.",
        "(ii) Degrees lie in $0, \\ldots, n - 1$: $n$ values for $n$ vertices. But if some vertex has degree $n - 1$, it is joined to all the others, so none has degree 0.",
        "So either no vertex has degree 0 or none has degree $n - 1$; either way there are at most $n - 1$ values for $n$ vertices, and by the pigeonhole principle two vertices share a degree.",
        "(iii) With $L$ leaves there are $6 + L$ vertices and $5 + L$ edges. By the handshake lemma, $12 + 4 + L = 2(5 + L)$, so $L = 6$.",
      ].join("\n"),
      scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the pigeonhole on n values",
      answer: [
        "(i) A connected graph on $n$ vertices contains a spanning tree, which has $n - 1$ edges, so with fewer edges $G$ cannot be connected.",
        "(ii) There are $n$ vertices and each has a degree from $0$ to $n - 1$, so by the pigeonhole principle two of them have the same degree.",
        "(iii) The tree has $6 + L$ vertices and so $5 + L$ edges; the degrees add to $16 + L = 10 + 2L$, so there are 6 leaves.",
      ].join("\n"),
      scores: { strategy: 1, justified: 1, cases: 0, conclusion: 1 },
      failsAt: 2,
      failure: "non-sequitur",
    },
    {
      label: "the edges of a tree miscounted",
      answer: [
        "(i) Suppose $G$ is connected. Then it has a spanning tree with $n - 1$ edges, all in $G$, which is more than $G$ has: a contradiction.",
        "(ii) Degrees are among $0, \\ldots, n - 1$, and 0 and $n - 1$ cannot both appear, since a vertex of degree $n - 1$ is next to every other. So there are at most $n - 1$ values among $n$ vertices, and two share a degree.",
        "(iii) With $L$ leaves there are $6 + L$ vertices, and as many edges, $6 + L$.",
        "The handshake lemma gives $16 + L = 2(6 + L)$, so $L = 4$.",
      ].join("\n"),
      scores: { strategy: 2, justified: 1, cases: 1, conclusion: 0 },
      failsAt: 3,
      failure: "unjustified-step",
    },
    {
      label: "brief, the cases left implicit",
      answer: [
        "(i) Connected would mean a spanning tree inside $G$, with $n - 1$ edges, more than $G$ has; so $G$ is not connected.",
        "(ii) Degrees run from 0 to $n - 1$, but 0 and $n - 1$ exclude each other, as a vertex of degree $n - 1$ meets every vertex. So only $n - 1$ values are possible for $n$ vertices, and two vertices share one.",
        "(iii) $6 + L$ vertices, $5 + L$ edges, and $3 \\cdot 4 + 2 \\cdot 2 + L = 2(5 + L)$ give $L = 6$ leaves.",
      ].join("\n"),
      scores: { strategy: 2, justified: 2, cases: 1, conclusion: 2 },
      failsAt: null,
    },
  ],
};

const INFINITE: WrittenPart = {
  id: "infinite-recurrences",
  title: "Infinite sets and recurrences",
  prompt:
    "(i) Prove that the set of all finite strings of 0s and 1s is countable, and that the set of all infinite sequences of 0s and 1s is not. (ii) Let $b_0 = 0$ and $b_n = 2b_{n-1} + 1$ for $n \\ge 1$. Unroll the recurrence to guess a closed form for $b_n$, and prove it by induction. (iii) Let $a_0 = 0$, $a_1 = 1$ and $a_n = 5a_{n-1} - 6a_{n-2}$ for $n \\ge 2$. Find a closed form for $a_n$ from the characteristic equation, and prove it by strong induction.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "strategy",
        guide:
          "In (i), lists the finite strings by length, the 2ⁿ strings of each length in turn, and for the infinite sequences supposes a list of them and builds one it misses by changing the diagonal. In (ii), unrolls bₙ = 2bₙ₋₁ + 1 back to b₀ to see 1 + 2 + ⋯ + 2ⁿ⁻¹. In (iii), solves the characteristic equation x² = 5x − 6. Score 1 when one of the three is not set up rightly.",
        concepts: ["dm.countable", "dm.diagonal", "dm.unrolling", "dm.linear-recurrences"],
      },
      {
        criterion: "definitions",
        guide:
          "Uses countable as listable as a₀, a₁, a₂, … with every member at some finite place in the list, and counts the 2ⁿ strings of length n, each of the n places being 0 or 1, so that each length holds finitely many and the list reaches every string. Score 1 when the list is given but not why it reaches every string.",
        concepts: ["dm.countable", "dm.products-power-sets"],
      },
      {
        criterion: "justified",
        guide:
          "In (i), shows that the new sequence d, whose k-th term is the opposite of the k-th term of the k-th sequence, differs from the k-th sequence at place k for every k, so is nowhere in the list. In (iii), finds the roots 2 and 3, fits A + B = 0 and 2A + 3B = 1 to aₙ = A·2ⁿ + B·3ⁿ, and in each induction step shows the formula for n from the formula for the terms the recurrence uses.",
        concepts: ["dm.diagonal", "dm.linear-recurrences", "dm.induction"],
      },
      {
        criterion: "cases",
        guide:
          "Proves the base cases the recurrences need: b₀ in (ii), and both a₀ and a₁ in (iii), since each step of (iii) goes back two terms. Score 1 when (iii) checks only one.",
        concepts: ["dm.strong-induction", "dm.recursive-definitions"],
      },
      {
        criterion: "conclusion",
        guide:
          "States that the finite strings are countable and the infinite sequences are not, that bₙ = 2ⁿ − 1, and that aₙ = 3ⁿ − 2ⁿ.",
      },
    ],
  },
  solution: [
    "(i) There are $2^n$ strings of length $n$, as each of the $n$ places is 0 or 1. List the strings by length, and those of one length in increasing order as binary numerals: the empty string, then 0 and 1, then 00, 01, 10 and 11, and so on.",
    "Every string has some length $n$, and only $1 + 2 + \\cdots + 2^{n-1}$ strings come before those of length $n$, so each string is at a finite place in the list. So the finite strings are countable.",
    "Suppose the infinite sequences could be listed as $s_0, s_1, s_2, \\ldots$. Define a sequence $d$ by $d_k = 1 - s_k(k)$, the opposite of the $k$-th term of $s_k$.",
    "For each $k$, $d$ differs from $s_k$ at place $k$, so $d$ is none of the $s_k$. So no list holds every infinite sequence, and they are not countable.",
    "(ii) Unrolling, $b_n = 2b_{n-1} + 1 = 4b_{n-2} + 2 + 1 = \\cdots = 2^n b_0 + 2^{n-1} + \\cdots + 2 + 1 = 2^n - 1$. Guess $b_n = 2^n - 1$.",
    "Induction: $b_0 = 0 = 2^0 - 1$. If $b_{n-1} = 2^{n-1} - 1$, then $b_n = 2(2^{n-1} - 1) + 1 = 2^n - 1$. So $b_n = 2^n - 1$ for every $n \\ge 0$.",
    "(iii) Putting $a_n = x^n$ and dividing by $x^{n-2}$ gives $x^2 = 5x - 6$, that is $(x - 2)(x - 3) = 0$, with roots 2 and 3. Try $a_n = A \\cdot 2^n + B \\cdot 3^n$: $a_0 = 0$ gives $A + B = 0$ and $a_1 = 1$ gives $2A + 3B = 1$, so $B = 1$ and $A = -1$, and the guess is $a_n = 3^n - 2^n$.",
    "Strong induction: $a_0 = 0 = 3^0 - 2^0$ and $a_1 = 1 = 3^1 - 2^1$. For $n \\ge 2$, if the formula holds for $n - 1$ and $n - 2$, then $a_n = 5(3^{n-1} - 2^{n-1}) - 6(3^{n-2} - 2^{n-2}) = 3^{n-2}(15 - 6) - 2^{n-2}(10 - 6) = 3^n - 2^n$.",
    "So $a_n = 3^n - 2^n$ for every $n \\ge 0$.",
  ].join("\n"),
  alternatives: [
    "(i) For the infinite sequences: a sequence of 0s and 1s is the same as a subset of $\\mathbb{N}$, the places where it has a 1, and by Cantor's theorem no list of subsets of $\\mathbb{N}$ holds them all, since the set of $k$ not in the $k$-th listed subset is in no place of the list.",
  ],
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) There are $2^n$ strings of each length $n$. List them by length, and within a length as binary numerals: empty, 0, 1, 00, 01, 10, 11, …",
        "A string of length $n$ comes after only the finitely many shorter strings and some of its own length, so it has a finite place: the finite strings are countable.",
        "If the infinite sequences were listed as $s_0, s_1, \\ldots$, let $d_k = 1 - s_k(k)$. Then $d$ differs from each $s_k$ at place $k$, so it is not in the list: they are uncountable.",
        "(ii) $b_n = 2b_{n-1} + 1 = 4b_{n-2} + 3 = 8b_{n-3} + 7 = \\cdots = 2^n b_0 + 2^n - 1$, so guess $b_n = 2^n - 1$. True for $n = 0$, and if $b_{n-1} = 2^{n-1} - 1$ then $b_n = 2^n - 2 + 1 = 2^n - 1$.",
        "(iii) $x^2 = 5x - 6$ has roots 2 and 3, so $a_n = A 2^n + B 3^n$ with $A + B = 0$ and $2A + 3B = 1$: $B = 1$, $A = -1$, $a_n = 3^n - 2^n$.",
        "Check $a_0 = 0$ and $a_1 = 1$. If it holds for $n - 1$ and $n - 2$: $5(3^{n-1} - 2^{n-1}) - 6(3^{n-2} - 2^{n-2}) = 9 \\cdot 3^{n-2} - 4 \\cdot 2^{n-2} = 3^n - 2^n$. So $a_n = 3^n - 2^n$ for all $n$.",
      ].join("\n"),
      scores: { strategy: 2, definitions: 2, justified: 2, cases: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "one base case",
      answer: [
        "(i) List the finite strings shortest first, the $2^n$ of each length in binary order; each has a finite place, so they are countable.",
        "Given any list $s_0, s_1, \\ldots$ of infinite sequences, flip the diagonal: $d_k = 1 - s_k(k)$ differs from $s_k$ at place $k$, so $d$ is missing and the infinite sequences are uncountable.",
        "(ii) Unrolling gives $b_n = 1 + 2 + \\cdots + 2^{n-1} = 2^n - 1$; $b_0 = 0$ fits, and $2(2^{n-1} - 1) + 1 = 2^n - 1$ is the step.",
        "(iii) Roots of $x^2 - 5x + 6$ are 2 and 3; fitting $a_0 = 0$ and $a_1 = 1$ gives $a_n = 3^n - 2^n$.",
        "Base case: $a_0 = 3^0 - 2^0 = 0$. Step: $5(3^{n-1} - 2^{n-1}) - 6(3^{n-2} - 2^{n-2}) = 3^n - 2^n$. So the formula holds for all $n$.",
      ].join("\n"),
      scores: { strategy: 2, definitions: 2, justified: 2, cases: 1, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "no diagonal",
      answer: [
        "(i) The finite strings can be listed by length, $2^n$ of each length, so they are countable.",
        "The infinite sequences are infinitely long, and there are infinitely many of them, so no list can hold them all: they are uncountable.",
        "(ii) $b_n = 2^n - 1$: unroll to $2^n b_0 + 2^{n-1} + \\cdots + 1$, and the induction step is $2(2^{n-1} - 1) + 1 = 2^n - 1$, with $b_0 = 0$.",
        "(iii) The characteristic roots are 2 and 3, and $a_0$, $a_1$ give $a_n = 3^n - 2^n$, which holds for $a_0$ and $a_1$ and passes from $n - 1$ and $n - 2$ to $n$ because $9 \\cdot 3^{n-2} - 4 \\cdot 2^{n-2} = 3^n - 2^n$.",
      ].join("\n"),
      scores: { strategy: 1, definitions: 1, justified: 1, cases: 2, conclusion: 2 },
      failsAt: 2,
      failure: "non-sequitur",
    },
    {
      label: "checks a few terms",
      answer: [
        "(i) Finite strings: list them by length, as there are only $2^n$ of length $n$. Infinite sequences: if $s_0, s_1, \\ldots$ listed them, $d_k = 1 - s_k(k)$ would differ from every $s_k$, so they cannot be listed.",
        "(ii) $b_1 = 1$, $b_2 = 3$, $b_3 = 7$, $b_4 = 15$, so $b_n = 2^n - 1$.",
        "(iii) $a_2 = 5$, $a_3 = 19$, $a_4 = 65$, and $3^n - 2^n$ gives 5, 19 and 65 too, so $a_n = 3^n - 2^n$.",
      ].join("\n"),
      scores: { strategy: 1, definitions: 2, justified: 1, cases: 0, conclusion: 1 },
      failsAt: 2,
      failure: "quantifier-slip",
    },
  ],
};

const PRIMES: WrittenPart = {
  id: "primes-circuits-trees",
  title: "Primes, circuits and trees",
  prompt:
    "(i) Prove that $n^7 - n$ is divisible by 42 for every integer $n$. (ii) For which $n \\ge 3$ has the complete graph $K_n$ an Euler circuit? Prove your answer, and find, with a reason, the fewest strokes that draw $K_n$, each edge once, when it has none. (iii) In a rooted tree, write $u \\preceq v$ when $u$ lies on the path from $v$ to the root, $v$ itself included. Prove that $\\preceq$ is a partial order on the nodes, and that it is a total order exactly when no node has more than one child.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "strategy",
        guide:
          "In (i), shows that 2, 3 and 7 each divide n⁷ − n, by Fermat's little theorem, then combines them. In (ii), reads Euler's theorem off the degrees, n − 1 at every vertex. In (iii), checks reflexive, antisymmetric and transitive from the definition, and for 'exactly when' finds two nodes that are not comparable when some node has two children. Score 1 when one of the three is not set up rightly.",
        concepts: ["dm.fermat", "dm.euler-paths", "dm.partial-orders"],
      },
      {
        criterion: "justified",
        guide:
          "In (i), gets n⁷ ≡ n modulo 3 from n³ ≡ n, as n⁷ = n·(n³)², and modulo 2 from n² ≡ n, and then, as 2, 3 and 7 are different primes each dividing n⁷ − n, that their product does, by unique factorisation or Euclid's lemma, not merely because 2 · 3 · 7 = 42. In (iii), proves antisymmetry through depths, and transitivity through the one path from a node to the root.",
        concepts: ["dm.fermat", "dm.euclid-lemma", "dm.rooted-trees"],
      },
      {
        criterion: "cases",
        guide:
          "In (i), covers n divisible by the prime as well as n coprime to it when using aᵖ⁻¹ ≡ 1, or uses nᵖ ≡ n, which holds for every n. In (ii), covers n odd and n even. In (iii), proves both directions of 'exactly when'.",
        concepts: ["dm.fermat", "dm.euler-paths", "dm.partial-orders"],
      },
      {
        criterion: "definitions",
        guide:
          "Uses Euler's theorem as stated, a connected graph with every degree even, and the fewest strokes as half the number of odd vertices, with the reason that every odd vertex ends a stroke; and a partial order as reflexive, antisymmetric and transitive, total when every two nodes are comparable.",
        concepts: ["dm.euler-paths", "dm.partial-orders", "dm.rooted-trees"],
      },
      {
        criterion: "conclusion",
        guide:
          "Concludes that 42 divides n⁷ − n; that Kₙ has an Euler circuit exactly when n is odd, and otherwise needs n/2 strokes; and that ⪯ is a partial order, total exactly when the tree is a single path down from the root.",
      },
    ],
  },
  solution: [
    "(i) For a prime $p$ and every integer $n$, $n^p \\equiv n \\pmod p$: if $p \\nmid n$, multiply $n^{p-1} \\equiv 1$, Fermat's little theorem, by $n$; if $p \\mid n$, both sides are $\\equiv 0$.",
    "So $n^7 \\equiv n \\pmod 7$. Modulo 3, $n^3 \\equiv n$, so $n^7 = n \\cdot (n^3)^2 \\equiv n \\cdot n^2 = n^3 \\equiv n$. Modulo 2, $n^2 \\equiv n$, so every power $n^k \\equiv n$, and $n^7 \\equiv n$.",
    "So 2, 3 and 7 each divide $n^7 - n$. If $n^7 - n = 0$, 42 divides it. Otherwise 2, 3 and 7 are different primes in its factorisation, which is unique, so $2 \\cdot 3 \\cdot 7 = 42$ divides it.",
    "(ii) $K_n$ is connected and every vertex has degree $n - 1$. By Euler's theorem it has an Euler circuit exactly when $n - 1$ is even, that is when $n$ is odd.",
    "When $n$ is even, all $n$ vertices have odd degree. A stroke uses two edges at every vertex it passes through, so each odd vertex must end some stroke, and each stroke has two ends: at least $n/2$ strokes. And $n/2$ are enough, by the fewest-strokes principle.",
    "(iii) Reflexive: $v$ is on the path from $v$ to the root. Transitive: if $u \\preceq v$ and $v \\preceq w$, the path from $w$ to the root passes through $v$ and then follows the one path from $v$ to the root, which passes through $u$, so $u \\preceq w$.",
    "Antisymmetric: if $u \\preceq v$, then $u$ is on $v$'s path to the root, so $u$ is no deeper than $v$. If also $v \\preceq u$, they have the same depth, and the only node on $v$'s path at $v$'s depth is $v$, so $u = v$. So $\\preceq$ is a partial order.",
    "If some node has two children $c_1 \\ne c_2$, they have the same depth, so neither lies on the other's path to the root: they are not comparable, and the order is not total.",
    "If no node has more than one child, the nodes form a single path down from the root, one at each depth, and the deeper of two nodes has the other on its path to the root. So every two are comparable, and the order is total.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) For prime $p$, $n^p \\equiv n \\pmod p$ for all $n$: Fermat when $p \\nmid n$, and $0 \\equiv 0$ when $p \\mid n$. So $7 \\mid n^7 - n$.",
        "Mod 3: $n^7 = n (n^3)^2 \\equiv n \\cdot n^2 \\equiv n$. Mod 2: $n^2 \\equiv n$, so $n^7 \\equiv n$. So 2, 3 and 7 all divide $n^7 - n$, and being different primes, by unique factorisation their product 42 does.",
        "(ii) Each vertex of $K_n$ has degree $n - 1$ and $K_n$ is connected, so there is an Euler circuit exactly when $n - 1$ is even, i.e. $n$ odd.",
        "For even $n$ all $n$ vertices are odd; each must end a stroke and a stroke has two ends, so it takes $n/2$ strokes, and $n/2$ suffice.",
        "(iii) $v \\preceq v$. If $u \\preceq v \\preceq w$, $w$'s path to the root runs through $v$ and on along $v$'s path, through $u$. If $u \\preceq v$ and $v \\preceq u$, each is no deeper than the other, so they are at the same depth on one path, so equal.",
        "Two children of one node are at the same depth and different, so neither is on the other's path: not total. With at most one child each, the tree is a path from the root and of two nodes the shallower is on the deeper one's path: total.",
      ].join("\n"),
      scores: { strategy: 2, justified: 2, cases: 2, definitions: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "Fermat without its case",
      answer: [
        "(i) By Fermat, $n^6 \\equiv 1 \\pmod 7$, so $n^7 \\equiv n$. Similarly $n^2 \\equiv 1 \\pmod 3$ and $n \\equiv 1 \\pmod 2$, so $n^7 \\equiv n$ modulo 3 and 2.",
        "Since $42 = 2 \\cdot 3 \\cdot 7$, 42 divides $n^7 - n$.",
        "(ii) Degrees are $n - 1$, so there is an Euler circuit when $n$ is odd, and for even $n$ there are $n$ odd vertices, so $n/2$ strokes.",
        "(iii) $\\preceq$ is reflexive and transitive since paths to the root continue along each other, and antisymmetric since $u \\preceq v \\preceq u$ forces equal depths on one path. Two children are incomparable, and a single path is totally ordered.",
      ].join("\n"),
      scores: { strategy: 2, justified: 1, cases: 0, definitions: 1, conclusion: 1 },
      failsAt: 1,
      failure: "missing-case",
    },
    {
      label: "the parity read backwards",
      answer: [
        "(i) $n^p \\equiv n \\pmod p$ for every $n$ and prime $p$, so 2, 3 and 7 divide $n^7 - n$, and as they are different primes, unique factorisation makes 42 divide it.",
        "(ii) $K_n$ has $n$ vertices, so when $n$ is even the degrees are even, and it has an Euler circuit for even $n$.",
        "For odd $n$ there is none, and it needs $(n - 1)/2$ strokes.",
        "(iii) Reflexive, as $v$ is on its own path; antisymmetric, as $u \\preceq v$ and $v \\preceq u$ mean equal depths on one path, so $u = v$; transitive, as paths to the root join up. Total exactly when there is no branching, since two children of one node are incomparable, and on a single path every two nodes are comparable.",
      ].join("\n"),
      scores: { strategy: 1, justified: 2, cases: 1, definitions: 0, conclusion: 1 },
      failsAt: 2,
      failure: "equivocation",
    },
    {
      label: "brief, antisymmetry thin",
      answer: [
        "(i) For a prime $p$, $n^p \\equiv n$ for all $n$ (Fermat, and trivially when $p \\mid n$). So $n^7 \\equiv n \\pmod 7$; $n^7 = n(n^3)^2 \\equiv n^3 \\equiv n \\pmod 3$; $n^7 \\equiv n \\pmod 2$ as $n^2 \\equiv n$.",
        "Three different primes dividing $n^7 - n$ all lie in its unique factorisation, so 42 divides it.",
        "(ii) All degrees are $n - 1$: even exactly when $n$ is odd, so then there is an Euler circuit, and for even $n$ the $n$ odd vertices each end one of the strokes, two ends a stroke: $n/2$.",
        "(iii) Reflexive and transitive as paths to the root run into each other. Antisymmetric, since two different nodes cannot each be on the other's path. Two children of one node are incomparable; a single path is totally ordered.",
      ].join("\n"),
      scores: { strategy: 2, justified: 1, cases: 2, definitions: 2, conclusion: 2 },
      failsAt: null,
    },
  ],
};

/**
 * Mini-capstone for Discrete maths and proof: six proofs that gather the
 * module's ideas, each graded against its own rubric: sets and functions,
 * two inductions, an inverse found by Euclid's algorithm with a relation
 * sorted into classes, facts about every graph and every tree, countable
 * and uncountable sets with two recurrences solved, and Fermat's little
 * theorem, Euler circuits and the order a rooted tree puts on its nodes.
 */
export const mathematics1: CapstoneSpec = {
  id: "mathematics-1",
  kind: "mini",
  title: "Sets, numbers and graphs, proved",
  module: "mathematics-1",
  closes: [
    "dm.sets",
    "dm.set-operations",
    "dm.products-power-sets",
    "dm.functions",
    "dm.injective-surjective",
    "dm.pigeonhole",
    "dm.relations",
    "dm.equivalence-classes",
    "dm.partial-orders",
    "dm.countable",
    "dm.diagonal",
    "dm.induction",
    "dm.strong-induction",
    "dm.recursive-definitions",
    "dm.unrolling",
    "dm.linear-recurrences",
    "dm.bezout",
    "dm.euclid-lemma",
    "dm.congruences",
    "dm.modular-inverses",
    "dm.fermat",
    "dm.graphs",
    "dm.connectivity",
    "dm.euler-paths",
    "dm.trees",
    "dm.spanning-trees",
    "dm.rooted-trees",
  ],
  minutes: 150,
  dek: "Sets that distribute and functions that compose, a sum of products and every number written in binary proved by induction, an inverse found by Euclid's algorithm and squares sorted into classes, graphs with too few edges to be connected, a diagonal no list can hold and two recurrences solved, and 42 dividing n⁷ − n, Euler circuits in complete graphs and the order a rooted tree puts on its nodes.",
  brief: [
    "This mini-capstone closes the Discrete maths and proof module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: prove two sets equal by double inclusion and a fact about composed functions, prove a formula by induction and a statement about every number by strong induction, run the extended Euclidean algorithm and solve a congruence with an inverse, prove a relation is an equivalence relation and find its classes, prove facts that hold in every graph and every tree, tell countable sets from uncountable ones and solve recurrences, and put Fermat's little theorem, Euler's theorem and partial orders to work.",
    "There are six parts:",
    [
      "1. **Sets and functions.** A distributive law proved from the definitions, and what an injective composition says about the functions composed.",
      "2. **Two inductions.** A sum of products proved by induction, and every whole number written as a sum of different powers of 2, by strong induction.",
      "3. **An inverse and a relation.** Bézout's identity found by Euclid's algorithm, every solution of a congruence, and an equivalence relation on squares with its classes.",
      "4. **Graphs and trees.** Too few edges to be connected, two vertices that must share a degree, and the leaves of a tree counted by the handshake lemma.",
      "5. **Infinite sets and recurrences.** The finite strings of 0s and 1s listed and the infinite ones shown impossible to list, a recurrence unrolled, and another solved from its characteristic equation, each proved by induction.",
      "6. **Primes, circuits and trees.** Why 42 divides n⁷ − n, which complete graphs have Euler circuits, and the partial order of a rooted tree.",
    ].join("\n"),
    "Set aside about two and a half hours. Your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [SETS, INDUCTION, CONGRUENCES, GRAPHS, INFINITE, PRIMES],
};

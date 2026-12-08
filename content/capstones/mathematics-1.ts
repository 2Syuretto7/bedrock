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
        concepts: ["dm.sets", "dm.functions"],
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
        concepts: ["dm.bezout"],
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
        concepts: ["dm.relations"],
      },
      {
        criterion: "cases",
        guide:
          "Finds the classes by showing that a² modulo 5 depends only on a modulo 5, because congruences multiply, and then checks all five remainders 0 to 4, rather than a few examples.",
        concepts: ["dm.congruences"],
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
        concepts: ["dm.trees", "dm.graphs"],
      },
      {
        criterion: "justified",
        guide:
          "Gives the reasons: a connected graph has a spanning tree, and a tree on n vertices has n − 1 edges, all of them edges of the graph; a vertex of degree n − 1 is joined to every other vertex, so that then no vertex has degree 0; and in (iii), the tree's n − 1 edges and the handshake lemma, the degrees adding to twice the number of edges.",
        concepts: ["dm.trees", "dm.graphs"],
      },
      {
        criterion: "cases",
        guide:
          "In (ii), treats both cases, that some vertex has degree 0 and that none does (or, the same, degree n − 1), and applies the pigeonhole principle to at most n − 1 values for n vertices.",
        concepts: ["dm.graphs", "dm.functions"],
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

/**
 * Mini-capstone for Discrete maths and proof: four proofs
 * that gather the module's ideas, each graded against its own rubric: sets
 * and functions, two inductions, an inverse found by Euclid's algorithm
 * with a relation sorted into classes, and facts about every graph and
 * every tree.
 */
export const mathematics1: CapstoneSpec = {
  id: "mathematics-1",
  kind: "mini",
  title: "Sets, numbers and graphs, proved",
  module: "mathematics-1",
  closes: [
    "dm.sets",
    "dm.set-operations",
    "dm.functions",
    "dm.relations",
    "dm.induction",
    "dm.strong-induction",
    "dm.bezout",
    "dm.congruences",
    "dm.graphs",
    "dm.trees",
  ],
  minutes: 100,
  dek: "Sets that distribute and functions that compose, a sum of products and every number written in binary proved by induction, an inverse found by Euclid's algorithm and squares sorted into classes, and graphs with too few edges to be connected and too few possible degrees for every vertex to have its own.",
  brief: [
    "This mini-capstone closes the Discrete maths and proof module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: prove two sets equal by double inclusion and a fact about composed functions, prove a formula by induction and a statement about every number by strong induction, run the extended Euclidean algorithm and solve a congruence with an inverse, prove a relation is an equivalence relation and find its classes, and prove facts that hold in every graph and every tree.",
    "There are four parts:",
    [
      "1. **Sets and functions.** A distributive law proved from the definitions, and what an injective composition says about the functions composed.",
      "2. **Two inductions.** A sum of products proved by induction, and every whole number written as a sum of different powers of 2, by strong induction.",
      "3. **An inverse and a relation.** Bézout's identity found by Euclid's algorithm, every solution of a congruence, and an equivalence relation on squares with its classes.",
      "4. **Graphs and trees.** Too few edges to be connected, two vertices that must share a degree, and the leaves of a tree counted by the handshake lemma.",
    ].join("\n"),
    "Set aside about an hour and forty minutes. It need not be one sitting: your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine.",
    "**How it is graded.** When you submit, each part is graded against the rubric shown with it. Every criterion scores 0, 1 or 2. To pass, every criterion must score at least 1, no line of reasoning may fail, and the total must reach 75 per cent. Grading takes a few minutes and runs on its own, so you can leave the page while it happens.",
    "**If it does not pass yet.** You see what fell short, part by part, and you can revise and submit again, up to two times. Criteria that scored low send their ideas back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any part for you.",
  ].join("\n\n"),
  parts: [SETS, INDUCTION, CONGRUENCES, GRAPHS],
};

import type { CapstoneSpec, WrittenPart } from "./types";

const PART2: WrittenPart = {
  id: "valid",
  title: "Valid and invalid",
  prompt:
    "(i) Prove that $P \\to Q$ and $Q \\to R$ together entail $P \\to R$, in words but step by step as a Fitch proof goes, with a subproof, naming the rule each step uses. (ii) Show that the argument “if the server is down, the build fails; the build fails; so the server is down” is invalid, by giving a row of its truth table that is a counterexample, and name the mistake it makes. (iii) Over the whole numbers $0, 1, 2, \\ldots$, one of $\\forall x\\, \\exists y\\, (y > x)$ and $\\exists y\\, \\forall x\\, (y > x)$ is true. Prove the true one, and prove the other false by proving its negation, written with the not moved all the way in.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "strategy",
        guide:
          "In (i), assumes P in a subproof, reaches R by →E twice, first on P → Q with P and then on Q → R with Q, and closes the subproof with →I to give P → R. In (iii), proves ∀x ∃y (y > x) by taking an arbitrary x and giving a y that works, such as x + 1. Score 1 when only one of the two is done.",
        concepts: ["logic.fitch-subproofs", "logic.proof-methods"],
      },
      {
        criterion: "justified",
        guide:
          "Names each rule correctly, →E and →I, with what it uses. In (ii), gives the row with “the server is down” false and “the build fails” true, and checks that both premises are true and the conclusion false in it. Score 1 when only one of the two is right.",
        concepts: ["logic.fitch-basics", "logic.validity"],
      },
      {
        criterion: "definitions",
        guide:
          "In (iii), negates ∃y ∀x (y > x) correctly, to ∀y ∃x ¬(y > x), that is ∀y ∃x (x ≥ y), swapping both quantifiers, and proves it by taking x = y for an arbitrary y.",
        concepts: ["logic.quantifiers"],
      },
      {
        criterion: "conclusion",
        guide:
          "Names the mistake in (ii) as affirming the consequent, and concludes each part: P → R follows, the argument is invalid, ∀x ∃y (y > x) is true and ∃y ∀x (y > x) is false.",
        concepts: ["logic.argument-forms"],
      },
    ],
  },
  solution: [
    "(i) Lines 1 and 2 are the premises $P \\to Q$ and $Q \\to R$. Open a subproof assuming $P$ (line 3). From lines 1 and 3, →E gives $Q$ (line 4). From lines 2 and 4, →E gives $R$ (line 5). The subproof from $P$ to $R$ closes by →I, citing lines 3 to 5, to give $P \\to R$ outside it.",
    "(ii) Let $S$ be “the server is down” and $B$ “the build fails”. The argument is $S \\to B$, $B$, so $S$. In the row with $S$ false and $B$ true, $S \\to B$ is true, as its if part is false, and $B$ is true, so both premises are true, while the conclusion $S$ is false. That row is a counterexample, so the argument is invalid. The mistake is affirming the consequent: the build can fail for other reasons.",
    "(iii) $\\forall x\\, \\exists y\\, (y > x)$ is true: take any whole number $x$; then $y = x + 1$ is a whole number with $y > x$.",
    "The negation of $\\exists y\\, \\forall x\\, (y > x)$ is $\\forall y\\, \\exists x\\, \\lnot(y > x)$, that is $\\forall y\\, \\exists x\\, (x \\ge y)$. It is true: for any $y$, take $x = y$. So $\\exists y\\, \\forall x\\, (y > x)$ is false: no number is bigger than every number, as it is not bigger than itself.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) 1. $P \\to Q$ (premise). 2. $Q \\to R$ (premise). 3. Assume $P$. 4. $Q$ by →E from 1 and 3. 5. $R$ by →E from 2 and 4. 6. $P \\to R$ by →I on the subproof 3 to 5.",
        "(ii) With $S$ for “the server is down” and $B$ for “the build fails”: $S$ false and $B$ true make $S \\to B$ true and $B$ true, but $S$ is false. So the argument is invalid; it affirms the consequent.",
        "(iii) $\\forall x\\, \\exists y\\, (y > x)$ is true: given $x$, take $y = x + 1$.",
        "$\\exists y\\, \\forall x\\, (y > x)$ is false: its negation $\\forall y\\, \\exists x\\, (x \\ge y)$ holds, taking $x = y$.",
      ].join("\n"),
      scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "a row that is not a counterexample",
      answer: [
        "(i) Assume $P$. By →E with $P \\to Q$, $Q$. By →E with $Q \\to R$, $R$. So by →I, $P \\to R$.",
        "(ii) With $S$ for the server being down and $B$ for the build failing, take $S$ true and $B$ true: both premises are true, so the argument is invalid. It affirms the consequent.",
        "(iii) Given any $x$, $y = x + 1$ is bigger, so $\\forall x\\, \\exists y\\, (y > x)$ is true.",
        "The negation of $\\exists y\\, \\forall x\\, (y > x)$ is $\\forall y\\, \\exists x\\, (x \\ge y)$, true with $x = y$, so it is false.",
      ].join("\n"),
      scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 1 },
      failsAt: 2,
      failure: "non-sequitur",
    },
    {
      label: "the quantifiers' order slips",
      answer: [
        "(i) Assume $P$; →E on $P \\to Q$ gives $Q$; →E on $Q \\to R$ gives $R$; →I closes the subproof to give $P \\to R$.",
        "(ii) With $S$ (the server is down) false and $B$ (the build fails) true, the premises are true and the conclusion false, so it is invalid: affirming the consequent.",
        "(iii) Both are true. For $\\exists y\\, \\forall x\\, (y > x)$, take $y$ very large, bigger than every $x$.",
        "Its negation would be $\\exists y\\, \\forall x\\, (y \\le x)$, which is false.",
      ].join("\n"),
      scores: { strategy: 1, justified: 2, definitions: 0, conclusion: 1 },
      failsAt: 3,
      failure: "quantifier-slip",
    },
    {
      label: "the rules left unnamed",
      answer: [
        "(i) Suppose $P$. Then $Q$, from $P \\to Q$. Then $R$, from $Q \\to R$. So, discharging the supposition, $P \\to R$.",
        "(ii) Writing $S$ for “the server is down” and $B$ for “the build fails”, $S$ false and $B$ true makes both premises true and $S$ false, so the argument is invalid: it affirms the consequent.",
        "(iii) $\\forall x\\, \\exists y\\, (y > x)$: for any $x$, $x + 1 > x$.",
        "$\\lnot \\exists y\\, \\forall x\\, (y > x)$ is $\\forall y\\, \\exists x\\, (x \\ge y)$, true with $x = y$, so $\\exists y\\, \\forall x\\, (y > x)$ is false.",
      ].join("\n"),
      scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
      failsAt: null,
    },
  ],
};

const ARGUMENT =
  "“Every function in the payments module has a test, and every one of those tests passes, so the payments module has no bugs.”";

const PART3: WrittenPart = {
  id: "passing-tests",
  title: "Passing tests",
  prompt: `Set out this argument with its premises numbered, the premise it relies on without saying brought to the surface, and its conclusion, so that the conclusion follows by a valid form, and name the form: ${ARGUMENT} Set it out as its author means it; you need not agree with it.`,
  answer: {
    kind: "written",
    genre: "argument",
    rubric: [
      {
        criterion: "premises",
        guide:
          "States the stated premises, that every function in the payments module has a test and that every one of those tests passes, and the conclusion, that the payments module has no bugs, with the premises numbered.",
      },
      {
        criterion: "hidden",
        guide:
          "Brings out the hidden premise that a function whose tests all pass has no bugs, that is, that the tests check everything the function could get wrong. Without it nothing links passing tests to having no bugs.",
        concepts: ["logic.quantifiers"],
      },
      {
        criterion: "form",
        guide:
          "Writes the hidden premise as a general conditional, for every function, if it has a test and its tests pass then it has no bugs, so that the conclusion follows by modus ponens for each function, and so for the module; and names the form, modus ponens.",
        concepts: ["logic.argument-forms", "logic.validity"],
      },
      {
        criterion: "charity",
        guide:
          "Gives the author the premise they most plausibly hold, that these tests are thorough enough to catch any bug, rather than one nobody would hold, such as that having any test at all prevents bugs, or one that simply assumes the conclusion.",
      },
    ],
  },
  solution: [
    "1. Every function in the payments module has a test.",
    "2. Every one of those tests passes.",
    "3. (Hidden) For every function, if it has a test and all its tests pass, then it has no bugs: the tests check everything the function could get wrong.",
    "4. (Hidden) The module has a bug only if one of its functions has one.",
    "5. By 1 and 2, each function of the module has a test that passes, so by 3 and modus ponens, each has no bugs.",
    "6. So, by 4, the payments module has no bugs.",
    "The form is modus ponens, applied to every function at once through the general premise 3.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "P1. Every function in the payments module has a test.",
        "P2. All of those tests pass.",
        "P3 (unstated). If a function's tests all pass, the function has no bugs.",
        "C. So no function in the module has a bug, and the module has no bugs: modus ponens on P3, for each function, with P1 and P2.",
      ].join("\n"),
      scores: { premises: 2, hidden: 2, form: 2, charity: 2 },
      failsAt: null,
    },
    {
      label: "no hidden premise",
      answer: [
        "1. Every function in the payments module has a test.",
        "2. Every test passes.",
        "3. Therefore the payments module has no bugs, by modus ponens.",
      ].join("\n"),
      scores: { premises: 2, hidden: 0, form: 0, charity: 1 },
      failsAt: 3,
      failure: "non-sequitur",
    },
    {
      label: "a premise nobody holds",
      answer: [
        "1. Every function in the payments module has a test.",
        "2. Every one of those tests passes.",
        "3. (Hidden) Any function that has a test has no bugs.",
        "4. So by modus ponens with 1 and 3, no function in the module has a bug, and the module has no bugs.",
      ].join("\n"),
      scores: { premises: 2, hidden: 1, form: 2, charity: 0 },
      failsAt: null,
    },
    {
      label: "the form left loose",
      answer: [
        "1. Every function in the payments module has a test.",
        "2. Every one of those tests passes.",
        "3. Hidden: passing tests mean no bugs.",
        "So, putting these together, the payments module has no bugs.",
      ].join("\n"),
      scores: { premises: 2, hidden: 2, form: 0, charity: 2 },
      failsAt: null,
    },
  ],
};

const PART4: WrittenPart = {
  id: "objection",
  title: "An objection",
  prompt:
    "Raise one objection to the argument of part 3, aimed at one premise or at one step, and say which. Then give the best reply its author could make, and say whether the reply succeeds.",
  answer: {
    kind: "written",
    genre: "objection",
    rubric: [
      {
        criterion: "target",
        guide:
          "Aims at one specific premise or step, most strongly the hidden premise that passing tests show there are no bugs: a test checks only the inputs it tries, so passing tests are examples, and examples never prove a for-all. Says which premise it attacks, with a concrete way a function could pass its tests and still be wrong.",
        concepts: ["logic.quantifiers", "logic.proof-methods"],
      },
      {
        criterion: "reply",
        guide:
          "Gives a reply that meets the objection rather than restating the argument, such as narrowing the conclusion to “no bugs of the kinds the tests check for”, or pointing out that tests over every possible input of a small domain do prove a for-all there; and judges honestly whether it succeeds, for instance that narrowing the conclusion saves the argument only by giving up what it set out to show.",
      },
    ],
  },
  solution: [
    "Objection, to the hidden premise that a function whose tests all pass has no bugs: a test checks only the inputs it tries. Passing tests are examples, and no number of examples proves a statement about every input. A function that rounds a payment wrongly only for amounts over a lakh passes every test that never tries such an amount.",
    "Reply: the author can narrow the conclusion to “the module has no bugs of the kinds its tests check for”, which the passing tests do support; or, for a function with only a few possible inputs, test every one of them, which does prove a for-all over that domain.",
    "Does it succeed? Only in part. The narrowed conclusion follows, but it is far weaker than “no bugs”, and payments take more inputs than any test can try, so the original conclusion still does not follow.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "I object to the hidden premise that passing tests mean no bugs. Tests try a few inputs; a function could fail on an input none of them tries, say a refund of exactly zero rupees.",
        "Reply: the author could say the conclusion is only that there are no bugs the tests look for.",
        "That reply is true but gives up the original claim, so it does not save the argument as stated.",
      ].join("\n"),
      scores: { target: 2, reply: 2 },
      failsAt: null,
    },
    {
      label: "no target",
      answer:
        "Tests are written by people and people make mistakes, so I do not trust this.\nThe author would reply that the tests pass, so the module is fine.",
      scores: { target: 0, reply: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "the reply restates the argument",
      answer: [
        "The hidden premise is false: tests check only the inputs they try, so a bug on any other input slips through.",
        "Reply: but every function has a test and every test passes, so there are no bugs.",
        "The reply succeeds.",
      ].join("\n"),
      scores: { target: 2, reply: 0 },
      failsAt: 2,
      failure: "circular-step",
    },
    {
      label: "a reply with no verdict",
      answer: [
        "Objection to premise 3, that passing tests mean no bugs: tests are examples, and examples never prove “for every input”. A function could mishandle negative amounts that no test tries.",
        "Reply: the author could test every possible input when there are few enough, which really would prove it.",
      ].join("\n"),
      scores: { target: 2, reply: 1 },
      failsAt: null,
    },
  ],
};

/**
 * Mini-capstone for Logic and first proofs: two proofs, one about
 * whole numbers and one about logic itself, then an argument set out and
 * an objection to it with a reply, each graded against its own rubric.
 */
export const maths9: CapstoneSpec = {
  id: "maths-9",
  kind: "mini",
  title: "Logic and first proofs, put to work",
  module: "maths-9",
  closes: [
    "logic.connectives",
    "logic.truth-tables",
    "logic.conditionals",
    "logic.equivalence",
    "logic.validity",
    "logic.argument-forms",
    "logic.fitch-basics",
    "logic.fitch-subproofs",
    "logic.quantifiers",
    "logic.proof-methods",
  ],
  minutes: 90,
  dek: "Odd and even numbers in two proofs and a counterexample, a chain of ifs proved with a subproof and a fallacy caught by one row, every and some put in order, and an argument that passing tests prove a program correct, set out fairly and then answered.",
  brief: [
    "This mini-capstone closes the Logic and first proofs module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: prove a statement through its contrapositive and directly, disprove one with a counterexample, prove that an argument is valid with a subproof and show that another is not with one row of its truth table, put quantifiers in the right order and negate them, and then set out an argument in words with its hidden premise brought to the surface, and object to it.",
    "There are four parts:",
    [
      "1. **Odd and even.** A proof through the contrapositive, a direct proof of its converse, and a counterexample.",
      "2. **Valid and invalid.** A chain of ifs proved with a subproof, a fallacy shown by one row, and two orders of the same quantifiers.",
      "3. **Passing tests.** An argument that a module has no bugs, set out with its premises numbered and its hidden premise found.",
      "4. **An objection.** One objection to that argument, aimed at one premise or step, and the best reply to it.",
    ].join("\n"),
    "Set aside about an hour and a half. It need not be one sitting: your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine.",
    "**How it is graded.** When you submit, each part is graded against the rubric shown with it. Every criterion scores 0, 1 or 2. To pass, every criterion must score at least 1, no line of reasoning may fail, and the total must reach 75 per cent. Grading takes a few minutes and runs on its own, so you can leave the page while it happens.",
    "**If it does not pass yet.** You see what fell short, part by part, and you can revise and submit again, up to two times. Criteria that scored low send their ideas back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any part for you.",
  ].join("\n\n"),
  parts: [
    {
      id: "odd-even",
      title: "Odd and even",
      prompt:
        "Let $a$ and $b$ be whole numbers. (i) Prove, through its contrapositive, that if $ab$ is even, then $a$ is even or $b$ is even, and say why proving the contrapositive is enough. (ii) Prove the converse directly: if $a$ is even or $b$ is even, then $ab$ is even. (iii) Disprove, with a counterexample, the claim that if $a + b$ is even, then $a$ and $b$ are both even.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "For (i), states the contrapositive correctly, if a and b are both odd then ab is odd, and says it is enough because a conditional and its contrapositive are equivalent. For (ii), starts from an even factor. For (iii), sets out to give one counterexample, not a general argument.",
            concepts: ["logic.conditionals", "logic.proof-methods"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the definitions exactly: odd means 2m + 1 and even means 2m for a whole number m, with different letters for a and b. The negation of “a is even or b is even” is “a is odd and b is odd”, not “a is odd or b is odd”.",
            concepts: ["logic.equivalence"],
          },
          {
            criterion: "justified",
            guide:
              "Gets the algebra right: (2m + 1)(2n + 1) = 2(2mn + m + n) + 1, which is odd; and with a = 2m, ab = 2(mb), which is even.",
          },
          {
            criterion: "cases",
            guide:
              "In (ii), covers both a even and b even, or says that the case b even is the same with the letters swapped.",
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes each part: (i) as stated, not only its contrapositive; (ii) as stated; and (iii) with a counterexample that really is one, such as a = b = 1, where a + b = 2 is even and neither a nor b is even.",
            concepts: ["logic.quantifiers"],
          },
        ],
      },
      solution: [
        "(i) The contrapositive of “if $ab$ is even, then $a$ is even or $b$ is even” is “if $a$ and $b$ are both odd, then $ab$ is odd”, since the negation of “$a$ is even or $b$ is even” is “$a$ is odd and $b$ is odd”. A conditional and its contrapositive are equivalent, so it is enough to prove this.",
        "Let $a$ and $b$ be odd: $a = 2m + 1$ and $b = 2n + 1$ for whole numbers $m$ and $n$.",
        "Then $ab = 4mn + 2m + 2n + 1 = 2(2mn + m + n) + 1$, and $2mn + m + n$ is a whole number, so $ab$ is odd.",
        "So if $ab$ is even, then $a$ is even or $b$ is even.",
        "(ii) Suppose $a$ is even, so $a = 2m$. Then $ab = 2(mb)$, which is even. If instead $b$ is even, the same argument with $a$ and $b$ swapped shows $ab$ is even. So if $a$ or $b$ is even, $ab$ is even.",
        "(iii) Take $a = 1$ and $b = 1$. Then $a + b = 2$ is even, but neither $a$ nor $b$ is even, so the claim is false.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "(i) Contrapositive: if $a$ and $b$ are both odd then $ab$ is odd. It is equivalent to the claim, so proving it proves the claim.",
            "Let $a = 2m + 1$, $b = 2n + 1$. Then $ab = 2(2mn + m + n) + 1$, which is odd.",
            "Hence if $ab$ is even, $a$ or $b$ is even.",
            "(ii) If $a = 2m$ then $ab = 2(mb)$ is even, and if $b = 2n$ then $ab = 2(an)$ is even.",
            "(iii) $a = 1$, $b = 3$: $a + b = 4$ is even, yet both are odd. So the claim is false.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the contrapositive negated wrongly",
          answer: [
            "(i) Contrapositive: if $a$ is odd or $b$ is odd, then $ab$ is odd.",
            "Say $a = 2m + 1$ is odd. Then $ab = 2mb + b$, which is odd.",
            "So if $ab$ is even, $a$ or $b$ is even.",
            "(ii) If $a = 2m$, $ab = 2(mb)$ is even, and the same if $b$ is even.",
            "(iii) $a = b = 1$ gives $a + b = 2$, even, with both odd.",
          ].join("\n"),
          scores: { strategy: 1, definitions: 0, justified: 0, cases: 2, conclusion: 1 },
          failsAt: 1,
          failure: "non-sequitur",
        },
        {
          label: "examples instead of a proof",
          answer: [
            "(i) $3 \\times 5 = 15$ and $7 \\times 9 = 63$ are odd, so when $ab$ is even one of them must be even.",
            "(ii) $2 \\times 3 = 6$ and $4 \\times 5 = 20$ are even, so an even factor makes the product even.",
            "(iii) $1 + 1 = 2$ is even with both numbers odd.",
          ].join("\n"),
          scores: { strategy: 0, definitions: 0, justified: 0, cases: 1, conclusion: 1 },
          failsAt: 1,
          failure: "quantifier-slip",
        },
        {
          label: "a counterexample that is not one",
          answer: [
            "(i) I prove the contrapositive, which is equivalent: if $a$ and $b$ are odd, $ab$ is odd.",
            "With $a = 2m + 1$ and $b = 2n + 1$, $ab = 2(2mn + m + n) + 1$, odd. So if $ab$ is even, $a$ or $b$ is even.",
            "(ii) If $a = 2m$, $ab = 2(mb)$; if $b = 2n$, $ab = 2(an)$. Either way $ab$ is even.",
            "(iii) $a = 2$ and $b = 4$: $a + b = 6$ is even, so the claim is false.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 2, cases: 2, conclusion: 0 },
          failsAt: 4,
          failure: "non-sequitur",
        },
        {
          label: "one case of the converse, and no reason for the contrapositive",
          answer: [
            "(i) Suppose $a$ and $b$ are both odd, $a = 2m + 1$ and $b = 2n + 1$.",
            "Then $ab = 2(2mn + m + n) + 1$ is odd. So if $ab$ is even, $a$ or $b$ is even.",
            "(ii) If $a = 2m$, then $ab = 2(mb)$, which is even.",
            "(iii) $a = b = 1$: $a + b = 2$ is even, and neither is even.",
          ].join("\n"),
          scores: { strategy: 1, definitions: 2, justified: 2, cases: 1, conclusion: 1 },
          failsAt: null,
        },
      ],
    },
    PART2,
    PART3,
    PART4,
  ],
};

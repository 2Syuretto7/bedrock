import { Answer, Check, Example, Gap, Interactive, Next, Picture, Proof, Theorem } from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { DivisionPosts } from "@/components/viz/division-posts";

/** Multiples of b as fence posts on the number line, with a falling between two of them. */
function FencePosts() {
  const posts = [0, 1, 2, 3, 4, 5];
  const x = (k: number) => 40 + k * 100;
  return (
    <svg
      viewBox="0 0 600 96"
      role="img"
      aria-label="Multiples of 5 marked on a number line, with 23 between 20 and 25: 23 is 4 fives and 3 more"
      className="w-full text-ink-faint"
    >
      <line x1="20" x2="580" y1="44" y2="44" stroke="currentColor" />
      {posts.map((k) => (
        <g key={k}>
          <line x1={x(k)} x2={x(k)} y1="32" y2="56" stroke="currentColor" />
          <text x={x(k)} y="76" textAnchor="middle" className="fill-current font-mono text-mono-label">
            {k * 5}
          </text>
        </g>
      ))}
      <g className="text-link">
        <line x1={x(4)} x2={x(4) + (3 / 5) * 100} y1="40" y2="40" stroke="currentColor" strokeWidth="2" />
        <circle cx={x(4) + (3 / 5) * 100} cy="44" r="4" fill="currentColor" />
        <text x={x(4) + (3 / 5) * 100} y="24" textAnchor="middle" className="fill-current font-mono text-mono-label">
          23
        </text>
      </g>
    </svg>
  );
}

/** Maths 1, lesson 4: the division theorem, divisibility and modular arithmetic. */
export default function Body() {
  return (
    <>
      <p>
        Two puzzles. Today is a Wednesday; what day of the week will it be in 1,000 days? And a trick from school: a
        number divides by 9 exactly when the sum of its digits does. Is that a coincidence of our number system, or can
        it be proved? Both answers come from looking hard at the remainder, the part of a division usually thrown
        away.
      </p>

      <h2 className="text-h4">Quotient and remainder</h2>
      <p>
        Share 23 sweets between 5 children and each gets 4, with 3 left over: <Tex>{"23 = 4 \\times 5 + 3"}</Tex>. The
        4 is the <em>quotient</em> and the 3 the <em>remainder</em>. The remainder is always smaller than 5, because if
        5 or more were left you could give everyone another.
      </p>
      <Picture>
        <FencePosts />
        <p>
          Mark the multiples of 5 on the number line, like fence posts: 0, 5, 10, 15, 20, 25. Every number lands either
          on a post or between two neighbouring posts. 23 lands after the post at 20, which is <Tex>{"4 \\times 5"}</Tex>
          , and the remainder is the distance past that post, 3.
        </p>
      </Picture>
      <Theorem name="The division theorem">
        <p>
          For any integer <Tex>{"a"}</Tex> and any whole number <Tex>{"b \\ge 1"}</Tex>, there is exactly one pair of
          integers <Tex>{"q"}</Tex> and <Tex>{"r"}</Tex> with
        </p>
        <TexBlock>{"a = qb + r \\quad \\text{and} \\quad 0 \\le r < b."}</TexBlock>
      </Theorem>
      <p>The picture is the proof.</p>
      <Proof>
        <p>
          The posts <Tex>{"\\ldots, -b, 0, b, 2b, \\ldots"}</Tex> are <Tex>{"b"}</Tex> apart and go on for ever in
          both directions, so <Tex>{"a"}</Tex> lies at or after exactly one post <Tex>{"qb"}</Tex> and before the next
          one, <Tex>{"(q + 1)b"}</Tex>. Then <Tex>{"r = a - qb"}</Tex> is how far past the post <Tex>{"a"}</Tex> is,
          which is at least 0 and less than the gap <Tex>{"b"}</Tex>. And there is only one such post, so only one
          pair.
        </p>
      </Proof>
      <Slot id="div-remainder" />

      <h2 className="text-h4">Negative numbers, and Python&apos;s choice</h2>
      <p>
        The theorem says <Tex>{"a"}</Tex> may be negative, and the rule <Tex>{"0 \\le r < b"}</Tex> decides what
        happens. For <Tex>{"-7"}</Tex> divided by 2, the post at or before <Tex>{"-7"}</Tex> is{" "}
        <Tex>{"-8 = (-4) \\times 2"}</Tex>, so <Tex>{"-7 = (-4) \\times 2 + 1"}</Tex>: the quotient is{" "}
        <Tex>{"-4"}</Tex> and the remainder 1. The sign rule you proved last lesson is doing quiet work here.
      </p>
      <p>
        This is exactly what Python does, and now you can see why <Code>{"//"}</Code> rounds down. Python promises that{" "}
        <Code>a % b</Code> is never negative when <Code>b</Code> is positive, matching the theorem. The quotient is then
        forced: it is the post at or below <Code>a</Code>, which means rounding down, even when that is away from zero.
        Python also has <Code>divmod(a, b)</Code>, which returns both numbers at once.
      </p>
      <Check>
        <p>
          What do <Code>-20 // 6</Code> and <Code>-20 % 6</Code> give in Python?
        </p>
        <Answer>
          <p>
            <Code>-4</Code> and <Code>4</Code>. The post at or before <Tex>{"-20"}</Tex> is{" "}
            <Tex>{"-24 = (-4) \\times 6"}</Tex>, and <Tex>{"-20"}</Tex> is 4 past it:{" "}
            <Tex>{"-20 = (-4) \\times 6 + 4"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Interactive name="Fence posts">
        <p className="text-body text-ink-secondary">
          Move a, below zero too, and change the gap b. The remainder is always the distance back to the post at or
          before a.
        </p>
        <DivisionPosts />
      </Interactive>
      <Slot id="div-negative" />
      <Gap>
        <p>
          Not every language agrees. In C, Java and JavaScript, <Code>-7 % 2</Code> is <Code>-1</Code>, because their
          division rounds towards zero instead. Code that checks whether a number is odd with{" "}
          <Code>x % 2 == 1</Code> then silently fails for negative odd numbers in those languages. Python&apos;s rule
          is the theorem&apos;s.
        </p>
      </Gap>
      <Slot id="div-identity" />

      <h2 className="text-h4">Divisibility</h2>
      <p>
        When the remainder is 0, we say <Tex>{"b"}</Tex> <em>divides</em> <Tex>{"a"}</Tex>, and write{" "}
        <Tex>{"b \\mid a"}</Tex>: then <Tex>{"a = qb"}</Tex> exactly. Even numbers are those 2 divides, and in Python{" "}
        <Code>a % b == 0</Code> is the test.
      </p>
      <p>
        Now the digit trick. Take any number, say 4,572, and write it by place value:
      </p>
      <TexBlock>{"4572 = 4 \\times 1000 + 5 \\times 100 + 7 \\times 10 + 2."}</TexBlock>
      <p>
        Each power of ten is one more than a string of nines: <Tex>{"1000 = 999 + 1"}</Tex>,{" "}
        <Tex>{"100 = 99 + 1"}</Tex>, <Tex>{"10 = 9 + 1"}</Tex>. Use the distributive law to split each term:
      </p>
      <TexBlock>{"4572 = (4 \\times 999 + 5 \\times 99 + 7 \\times 9) + (4 + 5 + 7 + 2)."}</TexBlock>
      <p>
        The first bracket is a sum of multiples of 9, so 9 divides it. So 4,572 and its digit sum, 18, differ by a
        multiple of 9, and leave the same remainder when divided by 9. The same argument works for every number.
      </p>
      <Theorem name="The digit sum and 9">
        <p>
          Every whole number leaves the same remainder on division by 9 as the sum of its digits. So 9 divides a number
          exactly when 9 divides its digit sum.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write the number by place value as <Tex>{"d_k 10^k + \\cdots + d_1 10 + d_0"}</Tex>. Each power of ten is one
          more than a string of nines, <Tex>{"10^i = (10^i - 1) + 1"}</Tex>, and 9 divides <Tex>{"10^i - 1"}</Tex>. So
          by the distributive law the number is
        </p>
        <TexBlock>{"d_k (10^k - 1) + \\cdots + d_1 (10 - 1) + (d_k + \\cdots + d_1 + d_0),"}</TexBlock>
        <p>
          a multiple of 9 plus the digit sum. If the digit sum is <Tex>{"9q + r"}</Tex> with{" "}
          <Tex>{"0 \\le r < 9"}</Tex>, the number is <Tex>{"9q' + r"}</Tex> for some whole number{" "}
          <Tex>{"q'"}</Tex>, with the same <Tex>{"r"}</Tex>. The division theorem says the remainder is unique, so{" "}
          <Tex>{"r"}</Tex> is the remainder of both.
        </p>
      </Proof>
      <p>
        Since 3 divides 9, the same holds for 3. And it is a fact about base ten: in base <Tex>{"b"}</Tex>, the same
        trick works for <Tex>{"b - 1"}</Tex>.
      </p>
      <Slot id="div-digit-sum" />

      <h2 className="text-h4">Clock arithmetic</h2>
      <p>
        A clock forgets everything except the remainder. Twelve hours after 3 o&apos;clock it is 3 o&apos;clock again,
        so on a 12-hour clock only the remainder on division by 12 matters. Working with remainders like this is called
        arithmetic <em>modulo</em> <Tex>{"n"}</Tex>, and two numbers with the same remainder are called{" "}
        <em>congruent</em>: <Tex>{"15 \\equiv 3 \\pmod{12}"}</Tex>.
      </p>
      <Example name="The day in 1,000 days">
        <p>
          The days of the week repeat every 7, so only <Tex>{"1000 \\bmod 7"}</Tex> matters. <Tex>{"1000 = 142 \\times 7 + 6"}</Tex>
          , so 1,000 days from Wednesday is the same weekday as 6 days from Wednesday: Tuesday.
        </p>
      </Example>
      <Slot id="div-clock" />
      <p>
        The powerful fact is that remainders can be added and multiplied on their own: the remainder of a sum or a
        product depends only on the remainders of the parts. To see why for a product, write{" "}
        <Tex>{"a = qn + r"}</Tex> and <Tex>{"c = pn + s"}</Tex> and expand <Tex>{"ac"}</Tex>: every term except{" "}
        <Tex>{"rs"}</Tex> has a factor of <Tex>{"n"}</Tex>. So you can reduce at every step and never handle a big
        number at all.
      </p>
      <Check>
        <p>
          What is the remainder when <Tex>{"23 \\times 37"}</Tex> is divided by 5? Work from the remainders alone.
        </p>
        <Answer>
          <p>
            1. 23 leaves 3 and 37 leaves 2, so the product leaves the same as <Tex>{"3 \\times 2 = 6"}</Tex>, which
            leaves 1. As a check, <Tex>{"23 \\times 37 = 851 = 170 \\times 5 + 1"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="div-last-digit" />

      <Next>
        <p>
          <strong className="font-medium">Reading errors.</strong> Next in Python: reading error messages properly, so
          a crash tells you exactly what to fix.
        </p>
        <p>
          <strong className="font-medium">Primes and common divisors.</strong> The division theorem is the engine of
          the next maths lesson, where it gives the fastest way ever found to compute a greatest common divisor.
        </p>
        <p>
          <strong className="font-medium">Hashing and cryptography.</strong> Modular arithmetic runs through computing:
          hash functions, which spread data evenly across machines, are built on it, and so is the cryptography that
          keeps model weights and API keys secret.
        </p>
      </Next>
    </>
  );
}

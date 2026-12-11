import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { EuclidTable } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 7: Bézout's identity, Euclid's lemma and unique factorisation. */
export default function Body() {
  return (
    <>
      <p>
        Euclid&rsquo;s algorithm finds the greatest common divisor of two numbers by taking remainders. Kept track of as
        it runs, it does more: it writes that divisor as a sum of multiples of the two numbers. From that one fact comes
        Euclid&rsquo;s lemma, that a prime dividing a product divides one of the factors, and from the lemma the proof
        of something you have used since school without a proof: that a number factorises into primes in only one way.
      </p>

      <h2 className="text-h4">Bézout&rsquo;s identity</h2>
      <Definition term="Linear combination">
        <p>
          A linear combination of integers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> is a number <Tex>{"ax + by"}</Tex> with{" "}
          <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> integers, negative ones included. The combinations of 4 and 6 are{" "}
          <Tex>{"\\dots, -4, -2, 0, 2, 4, \\dots"}</Tex>: every even number, as{" "}
          <Tex>{"2 = 4 \\cdot (-1) + 6 \\cdot 1"}</Tex>, and no odd one.
        </p>
      </Definition>
      <Theorem name="Bézout's identity">
        <p>
          For integers <Tex>{"a"}</Tex> and <Tex>{"b \\ge 0"}</Tex>, not both 0, there are integers <Tex>{"x"}</Tex> and{" "}
          <Tex>{"y"}</Tex> with <Tex>{"\\gcd(a, b) = ax + by"}</Tex>. Moreover <Tex>{"\\gcd(a, b)"}</Tex> is the
          smallest positive linear combination of <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, and every combination is a
          multiple of it.
        </p>
      </Theorem>
      <Proof>
        <p>
          By strong induction on <Tex>{"b"}</Tex>. If <Tex>{"b = 0"}</Tex>, then{" "}
          <Tex>{"\\gcd(a, 0) = |a| = a \\cdot (\\pm 1) + 0 \\cdot 0"}</Tex>. If <Tex>{"b > 0"}</Tex>, divide:{" "}
          <Tex>{"a = qb + r"}</Tex> with <Tex>{"0 \\le r < b"}</Tex>. Euclid&rsquo;s algorithm rests on{" "}
          <Tex>{"\\gcd(a, b) = \\gcd(b, r)"}</Tex>, and as <Tex>{"r < b"}</Tex> the hypothesis gives{" "}
          <Tex>{"\\gcd(b, r) = bx' + ry'"}</Tex>. Put <Tex>{"r = a - qb"}</Tex> in:{" "}
          <Tex>{"\\gcd(a, b) = bx' + (a - qb)y' = ay' + b(x' - qy')"}</Tex>, a combination of <Tex>{"a"}</Tex> and{" "}
          <Tex>{"b"}</Tex>. For the rest: <Tex>{"d = \\gcd(a, b)"}</Tex> divides <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>,
          so it divides every <Tex>{"ax + by"}</Tex>. A positive multiple of <Tex>{"d"}</Tex> is at least{" "}
          <Tex>{"d"}</Tex>, and <Tex>{"d"}</Tex> is itself a combination, so it is the smallest positive one.
        </p>
      </Proof>
      <Example name="The extended algorithm">
        <p>
          For 240 and 46, run Euclid and keep each remainder written in terms of 240 and 46:{" "}
          <Tex>{"240 = 5 \\cdot 46 + 10"}</Tex>, <Tex>{"46 = 4 \\cdot 10 + 6"}</Tex>, <Tex>{"10 = 1 \\cdot 6 + 4"}</Tex>
          , <Tex>{"6 = 1 \\cdot 4 + 2"}</Tex>, <Tex>{"4 = 2 \\cdot 2 + 0"}</Tex>. So the greatest common divisor is 2.
          Working back up, <Tex>{"2 = 6 - 4 = 6 - (10 - 6) = 2 \\cdot 6 - 10"}</Tex>, then{" "}
          <Tex>{"= 2(46 - 4 \\cdot 10) - 10 = 2 \\cdot 46 - 9 \\cdot 10"}</Tex>, then{" "}
          <Tex>{"= 2 \\cdot 46 - 9(240 - 5 \\cdot 46) = 47 \\cdot 46 - 9 \\cdot 240"}</Tex>. Check:{" "}
          <Tex>{"2162 - 2160 = 2"}</Tex>.
        </p>
      </Example>
      <Example name="How many steps">
        <p>
          Each step replaces the pair <Tex>{"(a, b)"}</Tex> by <Tex>{"(b, r)"}</Tex>, and in two steps the larger number
          at least halves, so the algorithm takes at most about <Tex>{"2\\log_2 b"}</Tex> steps: a few dozen for numbers
          with twenty digits. The slowest pairs are neighbouring Fibonacci numbers, where every quotient is 1 and each
          step goes down the Fibonacci sequence by one, so the steps grow like <Tex>{"\\log_\\varphi b"}</Tex>, the same{" "}
          <Tex>{"\\varphi"}</Tex> as in Fibonacci&rsquo;s closed form.
        </p>
      </Example>
      <Interactive name="Euclid's algorithm, extended">
        <p className="text-body text-ink-secondary">
          The same work as a table, kept as it goes rather than worked back. Each row is the row two above less{" "}
          <Tex>{"q"}</Tex> times the row above, so every row stays a combination of <Tex>{"a"}</Tex> and{" "}
          <Tex>{"b"}</Tex>. Choose <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, and read Bézout&rsquo;s identity off the last
          row before 0.
        </p>
        <EuclidTable />
      </Interactive>
      <Principle name="Coprime">
        <p>
          <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> are coprime, <Tex>{"\\gcd(a, b) = 1"}</Tex>, exactly when{" "}
          <Tex>{"ax + by = 1"}</Tex> for some integers <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>. One way is Bézout. For the
          other, a common divisor of <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> divides <Tex>{"ax + by"}</Tex>, which is 1.
        </p>
      </Principle>
      <Gap>
        <p>
          The coefficients are never unique. From one pair, <Tex>{"x + k\\frac{b}{d}"}</Tex> and{" "}
          <Tex>{"y - k\\frac{a}{d}"}</Tex> work for every integer <Tex>{"k"}</Tex>, with <Tex>{"d = \\gcd(a, b)"}</Tex>:{" "}
          <Tex>{"2 = 47 \\cdot 46 - 9 \\cdot 240 = (-73) \\cdot 46 + 14 \\cdot 240"}</Tex>. And the negative ones
          matter: with only <Tex>{"x, y \\ge 0"}</Tex>, as with stamps, 2 and 5 make every amount from 4 on but not 3,
          though <Tex>{"3 = 2 \\cdot (-1) + 5 \\cdot 1"}</Tex>.
        </p>
      </Gap>
      <Slot id="bz-combos" />
      <Check>
        <p>Which of 1, 4 and 6 are linear combinations of 12 and 18?</p>
        <Answer>
          <p>
            Only 6. <Tex>{"\\gcd(12, 18) = 6"}</Tex>, and <Tex>{"6 = 18 - 12"}</Tex>. Every combination of 12 and 18 is
            a multiple of 6, so neither 1 nor 4 is one.
          </p>
        </Answer>
      </Check>
      <h2 className="text-h4">Euclid&rsquo;s lemma and unique factorisation</h2>
      <Theorem name="Euclid's lemma">
        <p>
          If <Tex>{"n"}</Tex> divides <Tex>{"ab"}</Tex> and <Tex>{"\\gcd(n, a) = 1"}</Tex>, then <Tex>{"n"}</Tex>{" "}
          divides <Tex>{"b"}</Tex>. In particular, a prime that divides a product divides one of its factors.
        </p>
      </Theorem>
      <Proof>
        <p>
          As <Tex>{"\\gcd(n, a) = 1"}</Tex>, there are <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> with{" "}
          <Tex>{"nx + ay = 1"}</Tex>. Multiply by <Tex>{"b"}</Tex>: <Tex>{"b = nbx + (ab)y"}</Tex>. <Tex>{"n"}</Tex>{" "}
          divides <Tex>{"nbx"}</Tex>, and divides <Tex>{"ab"}</Tex> by assumption, so it divides their sum,{" "}
          <Tex>{"b"}</Tex>. For a prime <Tex>{"p"}</Tex> that does not divide <Tex>{"a"}</Tex>,{" "}
          <Tex>{"\\gcd(p, a) = 1"}</Tex>, as the only positive divisors of <Tex>{"p"}</Tex> are 1 and <Tex>{"p"}</Tex>.
        </p>
      </Proof>
      <Theorem name="Unique factorisation">
        <p>
          Every integer <Tex>{"n \\ge 2"}</Tex> is a product of primes, and in only one way, apart from the order of the
          factors.
        </p>
      </Theorem>
      <Proof>
        <p>
          That <Tex>{"n"}</Tex> is a product of primes was proved by strong induction. For uniqueness, suppose some
          number has two different factorisations, and let <Tex>{"n"}</Tex> be the smallest that does:{" "}
          <Tex>{"n = p_1 p_2 \\cdots p_k = q_1 q_2 \\cdots q_l"}</Tex>. The prime <Tex>{"p_1"}</Tex> divides{" "}
          <Tex>{"q_1 (q_2 \\cdots q_l)"}</Tex>, so by Euclid&rsquo;s lemma it divides <Tex>{"q_1"}</Tex> or the rest,
          and going on, it divides some <Tex>{"q_j"}</Tex>. A prime&rsquo;s only divisors above 1 are itself, so{" "}
          <Tex>{"p_1 = q_j"}</Tex>. Cancelling it leaves two factorisations of <Tex>{"n / p_1"}</Tex>, which are
          different, since the two of <Tex>{"n"}</Tex> were; but <Tex>{"n / p_1 < n"}</Tex>, and if it is 1 both sides
          were the single prime <Tex>{"p_1"}</Tex>. Either way <Tex>{"n"}</Tex> was not the smallest, a contradiction.
        </p>
      </Proof>
      <Principle name="Reading numbers from their primes">
        <p>
          Write <Tex>{"a = \\prod p^{e_p}"}</Tex> and <Tex>{"b = \\prod p^{f_p}"}</Tex>, over the primes. Then{" "}
          <Tex>{"d"}</Tex> divides <Tex>{"a"}</Tex> exactly when each prime&rsquo;s power in <Tex>{"d"}</Tex> is at most
          its power in <Tex>{"a"}</Tex>; so <Tex>{"a"}</Tex> has <Tex>{"\\prod (e_p + 1)"}</Tex> divisors,{" "}
          <Tex>{"\\gcd(a, b)"}</Tex> takes the smaller power of each prime and <Tex>{"\\operatorname{lcm}(a, b)"}</Tex>{" "}
          the larger. Since the smaller and the larger add to both,{" "}
          <Tex>{"\\gcd(a, b) \\cdot \\operatorname{lcm}(a, b) = ab"}</Tex>. Each of these needs the factorisation to be
          unique; with two different ones, the counts could disagree.
        </p>
      </Principle>
      <Example name="√2 is irrational">
        <p>
          Suppose <Tex>{"\\sqrt2 = p/q"}</Tex> with whole numbers <Tex>{"p"}</Tex> and <Tex>{"q"}</Tex>. Then{" "}
          <Tex>{"p^2 = 2q^2"}</Tex>. In <Tex>{"p^2"}</Tex> the prime 2 appears an even number of times, twice as often
          as in <Tex>{"p"}</Tex>, and in <Tex>{"2q^2"}</Tex> an odd number of times. One number cannot have both, by
          unique factorisation, so no such fraction exists. The same argument shows <Tex>{"\\sqrt n"}</Tex> is
          irrational whenever <Tex>{"n"}</Tex> is a whole number that is not a perfect square.
        </p>
      </Example>
      <Gap>
        <p>
          Unique factorisation is a theorem, not a fact about multiplying. In a world with only the even numbers,{" "}
          <Tex>{"2, 4, 6, \\dots"}</Tex>, call a number &ldquo;prime&rdquo; when it is not a product of two of them: 2,
          6, 10 and 18 are. Then <Tex>{"36 = 6 \\cdot 6 = 2 \\cdot 18"}</Tex>, two different factorisations.
          Euclid&rsquo;s lemma fails there, as 6 divides <Tex>{"2 \\cdot 18"}</Tex> but neither 2 nor 18, and the proof
          above fails with it.
        </p>
      </Gap>
      <Slot id="el-factor" />
      <Check>
        <p>
          Count the positive divisors of <Tex>{"2^5 \\cdot 7^2"}</Tex>, and say how many of them are perfect squares.
        </p>
        <Answer>
          <p>
            A divisor is <Tex>{"2^i 7^j"}</Tex> with <Tex>{"0 \\le i \\le 5"}</Tex> and <Tex>{"0 \\le j \\le 2"}</Tex>:{" "}
            <Tex>{"6 \\times 3 = 18"}</Tex> of them. It is a square when both powers are even:{" "}
            <Tex>{"i \\in \\{0, 2, 4\\}"}</Tex> and <Tex>{"j \\in \\{0, 2\\}"}</Tex>, so 6.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="bz-prove" />

      <Next>
        <NextLesson id="dm-congruences">
          Congruences: arithmetic with remainders made exact, the numbers that can be divided by in it, which
          Bézout&rsquo;s identity decides, and Fermat&rsquo;s little theorem on powers modulo a prime.
        </NextLesson>
        <p>
          <strong className="font-medium">Cryptography.</strong> RSA, which secures connections across the internet,
          rests on these facts: multiplying two large primes is quick, and unique factorisation says that the product
          hides exactly those two, which no one knows how to find again quickly.
        </p>
      </Next>
    </>
  );
}

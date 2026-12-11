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
import { Code } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { PowersMod } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 8: congruences, inverses and Fermat's little theorem. */
export default function Body() {
  return (
    <>
      <p>
        Arithmetic with remainders is the arithmetic of a clock, of the last digits of a number, and of a
        computer&rsquo;s fixed-width integers. Congruences make it exact. They show when a calculation may be reduced at
        every step, which numbers may be divided by, and why a power with hundreds of digits in its exponent can be
        found in a moment: the working parts of hashing, checksums and the cryptography that secures every website.
      </p>

      <h2 className="text-h4">Congruences</h2>
      <Definition term="Congruence">
        <p>
          For a whole number <Tex>{"n \\ge 1"}</Tex>, <Tex>{"a \\equiv b \\pmod{n}"}</Tex>, read &ldquo;
          <Tex>{"a"}</Tex> is congruent to <Tex>{"b"}</Tex> modulo <Tex>{"n"}</Tex>&rdquo;, when <Tex>{"n"}</Tex>{" "}
          divides <Tex>{"a - b"}</Tex>: exactly when <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> leave the same remainder on
          division by <Tex>{"n"}</Tex>. So <Tex>{"17 \\equiv 5 \\pmod{12}"}</Tex> and{" "}
          <Tex>{"-1 \\equiv 6 \\pmod{7}"}</Tex>. In Python, <Code>a % n == b % n</Code>.
        </p>
      </Definition>
      <Principle name="An equivalence relation">
        <p>
          Congruence modulo <Tex>{"n"}</Tex> is reflexive, as <Tex>{"n"}</Tex> divides 0; symmetric, as <Tex>{"n"}</Tex>{" "}
          divides <Tex>{"b - a"}</Tex> when it divides <Tex>{"a - b"}</Tex>; and transitive, as{" "}
          <Tex>{"a - c = (a - b) + (b - c)"}</Tex>. Its classes are the <Tex>{"n"}</Tex> remainders{" "}
          <Tex>{"0, 1, \\dots, n - 1"}</Tex>, each standing for every integer that leaves it.
        </p>
      </Principle>
      <Theorem name="Congruences add and multiply">
        <p>
          If <Tex>{"a \\equiv a'"}</Tex> and <Tex>{"b \\equiv b' \\pmod{n}"}</Tex>, then{" "}
          <Tex>{"a + b \\equiv a' + b'"}</Tex> and <Tex>{"ab \\equiv a'b' \\pmod{n}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"(a + b) - (a' + b') = (a - a') + (b - b')"}</Tex>, a sum of two multiples of <Tex>{"n"}</Tex>. And{" "}
          <Tex>{"ab - a'b' = a(b - b') + b'(a - a')"}</Tex>, again a sum of multiples of <Tex>{"n"}</Tex>.
        </p>
      </Proof>
      <Example name="Reduce as you go">
        <p>
          The remainder of <Tex>{"2^{100}"}</Tex> on division by 7, without the 31 digits of <Tex>{"2^{100}"}</Tex>:{" "}
          <Tex>{"2^3 = 8 \\equiv 1 \\pmod{7}"}</Tex>, so multiplying congruences gives{" "}
          <Tex>{"2^{99} = (2^3)^{33} \\equiv 1^{33} = 1"}</Tex>, and <Tex>{"2^{100} \\equiv 2 \\pmod{7}"}</Tex>.
          Python&rsquo;s <Code>pow(2, 100, 7)</Code> reduces at every step in the same way, which is how it works with
          numbers hundreds of digits long.
        </p>
      </Example>
      <Principle name="Tests for 9 and 11">
        <p>
          <Tex>{"10 \\equiv 1 \\pmod{9}"}</Tex>, so every power of 10 is congruent to 1, and a number is congruent to
          the sum of its digits modulo 9: 4572 leaves the same remainder as <Tex>{"4 + 5 + 7 + 2 = 18"}</Tex>, which is
          0. And <Tex>{"10 \\equiv -1 \\pmod{11}"}</Tex>, so a number is congruent modulo 11 to the sum of its digits
          taken with alternating signs, starting with a plus on the units digit.
        </p>
      </Principle>
      <Gap>
        <p>
          Division does not carry over. <Tex>{"2 \\cdot 3 \\equiv 2 \\cdot 8 \\pmod{10}"}</Tex>, as 6 and 16 leave the
          same remainder, but <Tex>{"3 \\not\\equiv 8 \\pmod{10}"}</Tex>. Cancelling a factor <Tex>{"c"}</Tex> from both
          sides is safe when <Tex>{"\\gcd(c, n) = 1"}</Tex>, by Euclid&rsquo;s lemma; otherwise it can fail, as it does
          here.
        </p>
      </Gap>
      <Slot id="cg-arith" />
      <h2 className="text-h4">Inverses and solving ax ≡ b</h2>
      <Definition term="Inverse modulo n">
        <p>
          An inverse of <Tex>{"a"}</Tex> modulo <Tex>{"n"}</Tex> is an <Tex>{"x"}</Tex> with{" "}
          <Tex>{"ax \\equiv 1 \\pmod{n}"}</Tex>. Multiplying by it undoes multiplying by <Tex>{"a"}</Tex>, so it is how
          to divide by <Tex>{"a"}</Tex> modulo <Tex>{"n"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Which numbers have inverses">
        <p>
          <Tex>{"a"}</Tex> has an inverse modulo <Tex>{"n"}</Tex> exactly when <Tex>{"\\gcd(a, n) = 1"}</Tex>, and then
          the inverse is unique modulo <Tex>{"n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"ax \\equiv 1 \\pmod{n}"}</Tex> means <Tex>{"ax - 1 = -ny"}</Tex> for some integer <Tex>{"y"}</Tex>,
          that is <Tex>{"ax + ny = 1"}</Tex>, and by Bézout&rsquo;s identity such <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>{" "}
          exist exactly when <Tex>{"a"}</Tex> and <Tex>{"n"}</Tex> are coprime. If <Tex>{"x"}</Tex> and{" "}
          <Tex>{"x'"}</Tex> are both inverses, then <Tex>{"x \\equiv x(ax') = (xa)x' \\equiv x' \\pmod{n}"}</Tex>.
        </p>
      </Proof>
      <Principle name="Solving ax ≡ b (mod n)">
        <p>
          Let <Tex>{"d = \\gcd(a, n)"}</Tex>. If <Tex>{"d = 1"}</Tex>, there is exactly one solution modulo{" "}
          <Tex>{"n"}</Tex>: <Tex>{"x \\equiv a^{-1}b"}</Tex>. If <Tex>{"d"}</Tex> does not divide <Tex>{"b"}</Tex>,
          there is none: if <Tex>{"ax - b = ny"}</Tex>, then <Tex>{"b = ax - ny"}</Tex> is a combination of{" "}
          <Tex>{"a"}</Tex> and <Tex>{"n"}</Tex>, so a multiple of <Tex>{"d"}</Tex>. If <Tex>{"d"}</Tex> divides{" "}
          <Tex>{"b"}</Tex>, divide all three by <Tex>{"d"}</Tex>, solve the coprime congruence modulo <Tex>{"n/d"}</Tex>
          , and there are <Tex>{"d"}</Tex> solutions modulo <Tex>{"n"}</Tex>. For <Tex>{"4x \\equiv 6 \\pmod{10}"}</Tex>
          : <Tex>{"2x \\equiv 3 \\pmod{5}"}</Tex>, the inverse of 2 modulo 5 is 3, so{" "}
          <Tex>{"x \\equiv 9 \\equiv 4 \\pmod{5}"}</Tex>, and modulo 10 the solutions are 4 and 9.
        </p>
      </Principle>
      <Principle name="Multiplying by a is a bijection">
        <p>
          On the remainders <Tex>{"\\{0, 1, \\dots, n - 1\\}"}</Tex>, the function <Tex>{"x \\mapsto ax \\bmod n"}</Tex>{" "}
          is a bijection exactly when <Tex>{"\\gcd(a, n) = 1"}</Tex>: its inverse function is multiplying by{" "}
          <Tex>{"a^{-1}"}</Tex>. When <Tex>{"\\gcd(a, n) = d > 1"}</Tex>, it is not injective, as{" "}
          <Tex>{"a \\cdot \\frac{n}{d} \\equiv 0 \\equiv a \\cdot 0"}</Tex>. In Python, <Code>pow(a, -1, n)</Code> gives
          the inverse, and stops with ValueError when there is none.
        </p>
      </Principle>
      <Slot id="cg-inverse" />
      <Check>
        <p>
          How many solutions modulo 9 has <Tex>{"6x \\equiv 4 \\pmod 9"}</Tex>?
        </p>
        <Answer>
          <p>
            None. <Tex>{"\\gcd(6, 9) = 3"}</Tex>, and 3 does not divide 4: <Tex>{"6x - 4"}</Tex> is never a multiple of
            9, as <Tex>{"6x"}</Tex> is a multiple of 3 and 4 is not.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Fermat&rsquo;s little theorem</h2>
      <Theorem name="Fermat's little theorem">
        <p>
          If <Tex>{"p"}</Tex> is prime and <Tex>{"p"}</Tex> does not divide <Tex>{"a"}</Tex>, then{" "}
          <Tex>{"a^{p-1} \\equiv 1 \\pmod{p}"}</Tex>. So <Tex>{"a^p \\equiv a \\pmod{p}"}</Tex> for every integer{" "}
          <Tex>{"a"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          As <Tex>{"\\gcd(a, p) = 1"}</Tex>, multiplying by <Tex>{"a"}</Tex> is a bijection on the remainders, and it
          sends 0 to 0, so it permutes the non-zero ones: <Tex>{"a, 2a, \\dots, (p-1)a"}</Tex> leave the remainders{" "}
          <Tex>{"1, 2, \\dots, p - 1"}</Tex> in some order. Multiplying each list together,{" "}
          <Tex>{"a^{p-1}(p-1)! \\equiv (p-1)! \\pmod{p}"}</Tex>. Each of <Tex>{"1, \\dots, p - 1"}</Tex> is coprime to
          the prime <Tex>{"p"}</Tex>, so <Tex>{"(p-1)!"}</Tex> has an inverse, and multiplying by it leaves{" "}
          <Tex>{"a^{p-1} \\equiv 1"}</Tex>. Multiplying by <Tex>{"a"}</Tex> gives <Tex>{"a^p \\equiv a"}</Tex>, which
          also holds when <Tex>{"p"}</Tex> divides <Tex>{"a"}</Tex>, as both sides are then 0.
        </p>
      </Proof>
      <Example name="Exponents modulo p − 1">
        <p>
          Modulo a prime <Tex>{"p"}</Tex> that does not divide <Tex>{"a"}</Tex>, the powers of <Tex>{"a"}</Tex> repeat
          every <Tex>{"p - 1"}</Tex> steps, so an exponent can be reduced modulo <Tex>{"p - 1"}</Tex>. For{" "}
          <Tex>{"2^{1000} \\bmod 13"}</Tex>: <Tex>{"2^{12} \\equiv 1"}</Tex> and <Tex>{"1000 = 12 \\cdot 83 + 4"}</Tex>,
          so <Tex>{"2^{1000} \\equiv 2^4 = 16 \\equiv 3 \\pmod{13}"}</Tex>. And <Tex>{"a^{p-2}"}</Tex> is an inverse of{" "}
          <Tex>{"a"}</Tex>, since <Tex>{"a \\cdot a^{p-2} = a^{p-1} \\equiv 1"}</Tex>.
        </p>
      </Example>
      <Principle name="Repeated squaring">
        <p>
          To find <Tex>{"a^e \\bmod n"}</Tex> for a large <Tex>{"e"}</Tex>, square again and again,{" "}
          <Tex>{"a, a^2, a^4, a^8, \\dots"}</Tex>, reducing modulo <Tex>{"n"}</Tex> each time, and multiply together the
          powers that the binary digits of <Tex>{"e"}</Tex> pick out. For <Tex>{"e = 13 = 1101_2"}</Tex>,{" "}
          <Tex>{"a^{13} = a^8 \\cdot a^4 \\cdot a"}</Tex>: three squarings and two more multiplications, where
          multiplying by <Tex>{"a"}</Tex> twelve times would take twelve. An exponent of <Tex>{"k"}</Tex> binary digits
          takes at most about <Tex>{"2k"}</Tex> multiplications, so even a 600-digit exponent, as in cryptography, takes
          a few thousand.
        </p>
      </Principle>
      <Interactive name="Times and powers">
        <p className="text-body text-ink-secondary">
          Choose a modulus <Tex>{"n"}</Tex> and a number <Tex>{"a"}</Tex>. The first row multiplies every remainder by{" "}
          <Tex>{"a"}</Tex>, the second raises <Tex>{"a"}</Tex> to the powers 1 to <Tex>{"n - 1"}</Tex>. Compare a prime
          modulus with 15, and then look at <Tex>{"a = 4"}</Tex> on 15.
        </p>
        <PowersMod />
      </Interactive>
      <Gap>
        <p>
          The converse is false. If <Tex>{"a^{n-1} \\not\\equiv 1 \\pmod{n}"}</Tex>, then <Tex>{"n"}</Tex> is certainly
          not prime, which is a quick test that never needs a factor. But <Tex>{"a^{n-1} \\equiv 1"}</Tex> does not
          prove <Tex>{"n"}</Tex> prime: <Tex>{"4^{14} \\equiv 1 \\pmod{15}"}</Tex>, and there are composite numbers that
          pass the test for every <Tex>{"a"}</Tex> coprime to them, the smallest{" "}
          <Tex>{"561 = 3 \\cdot 11 \\cdot 17"}</Tex>.
        </p>
      </Gap>
      <Slot id="fe-powers" />
      <Check>
        <p>
          What is <Tex>{"10^{100} \\bmod 11"}</Tex>, and why is it the same as <Tex>{"(-1)^{100}"}</Tex>?
        </p>
        <Answer>
          <p>
            1. By Fermat, <Tex>{"10^{10} \\equiv 1 \\pmod{11}"}</Tex>, and 100 is a multiple of 10. Or directly:{" "}
            <Tex>{"10 \\equiv -1 \\pmod{11}"}</Tex>, so <Tex>{"10^{100} \\equiv (-1)^{100} = 1"}</Tex>, since
            congruences multiply.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cg-prove" />

      <Next>
        <NextLesson id="dm-graphs">
          Points joined by lines: networks, maps and dependencies, how to count and search them, and the trees that
          connect them with as few lines as possible.
        </NextLesson>
        <p>
          <strong className="font-medium">Hashing and cryptography.</strong> A hash table puts a key in the slot its
          hash leaves modulo the table&rsquo;s size, and RSA, which secures connections across the internet, encrypts by
          raising to a power modulo a large number and decrypts with an inverse found by the extended algorithm.
        </p>
      </Next>
    </>
  );
}

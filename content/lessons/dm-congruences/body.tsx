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
import { Code } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { EuclidTable } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 4: Bézout's identity, and congruences. */
export default function Body() {
  return (
    <>
      <p>
        Euclid&rsquo;s algorithm finds the greatest common divisor of two numbers by taking remainders. Kept track of as
        it runs, it does more: it writes that divisor as a sum of multiples of the two numbers. That one fact decides
        which numbers can be divided by when arithmetic is done with remainders, and congruences, the exact form of that
        arithmetic, are the language of hashing, checksums and the cryptography that secures every website.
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
      <Slot id="bz-combos" />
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
      <Gap>
        <p>
          The coefficients are never unique. From one pair, <Tex>{"x + k\\frac{b}{d}"}</Tex> and{" "}
          <Tex>{"y - k\\frac{a}{d}"}</Tex> work for every integer <Tex>{"k"}</Tex>, with <Tex>{"d = \\gcd(a, b)"}</Tex>:{" "}
          <Tex>{"2 = 47 \\cdot 46 - 9 \\cdot 240 = (-73) \\cdot 46 + 14 \\cdot 240"}</Tex>. And the negative ones
          matter: with only <Tex>{"x, y \\ge 0"}</Tex>, as with stamps, 2 and 5 make every amount from 4 on but not 3,
          though <Tex>{"3 = 2 \\cdot (-1) + 5 \\cdot 1"}</Tex>.
        </p>
      </Gap>
      <Slot id="bz-lemma" />
      <Check>
        <p>Which of 1, 4 and 6 are linear combinations of 12 and 18?</p>
        <Answer>
          <p>
            Only 6. <Tex>{"\\gcd(12, 18) = 6"}</Tex>, and <Tex>{"6 = 18 - 12"}</Tex>. Every combination of 12 and 18 is
            a multiple of 6, so neither 1 nor 4 is one.
          </p>
        </Answer>
      </Check>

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
      <Gap>
        <p>
          Division does not carry over. <Tex>{"2 \\cdot 3 \\equiv 2 \\cdot 8 \\pmod{10}"}</Tex>, as 6 and 16 leave the
          same remainder, but <Tex>{"3 \\not\\equiv 8 \\pmod{10}"}</Tex>. Cancelling a factor <Tex>{"c"}</Tex> from both
          sides is safe when <Tex>{"\\gcd(c, n) = 1"}</Tex>, by Euclid&rsquo;s lemma; otherwise it can fail, as it does
          here.
        </p>
      </Gap>
      <Slot id="cg-arith" />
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
          that is <Tex>{"ax + ny = 1"}</Tex>, and by the principle above such <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>{" "}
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

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cg-prove" />

      <Next>
        <p>
          <strong className="font-medium">Iterators and generators.</strong> Next in Python, what a <Code>for</Code>{" "}
          loop asks of the thing it loops over, and functions that hand out their values one at a time, only as they are
          wanted.
        </p>
        <p>
          <strong className="font-medium">Graphs and trees.</strong> Next in maths, points joined by lines: networks,
          maps and dependencies, how to count and search them, and the trees that connect them with as few lines as
          possible.
        </p>
        <p>
          <strong className="font-medium">Hashing and cryptography.</strong> A hash table puts a key in the slot its
          hash leaves modulo the table&rsquo;s size, and RSA, which secures connections across the internet, encrypts by
          raising to a power modulo a large number and decrypts with an inverse found by the extended algorithm.
        </p>
      </Next>
    </>
  );
}

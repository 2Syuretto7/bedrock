import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { PrimeSieve } from "@/components/viz/lazy";

type TreeNode = { value: number; x: number; y: number; prime?: boolean };

/** Two levels of splitting 360, ending in its primes. */
function FactorTree() {
  const nodes: TreeNode[] = [
    { value: 360, x: 180, y: 22 },
    { value: 36, x: 100, y: 78 },
    { value: 10, x: 260, y: 78 },
    { value: 6, x: 60, y: 134 },
    { value: 6, x: 140, y: 134 },
    { value: 2, x: 230, y: 134, prime: true },
    { value: 5, x: 290, y: 134, prime: true },
    { value: 2, x: 40, y: 190, prime: true },
    { value: 3, x: 80, y: 190, prime: true },
    { value: 2, x: 120, y: 190, prime: true },
    { value: 3, x: 160, y: 190, prime: true },
  ];
  const edges: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
    [3, 7],
    [3, 8],
    [4, 9],
    [4, 10],
  ];
  return (
    <svg
      viewBox="0 0 360 206"
      role="img"
      aria-label="A factor tree: 360 splits into 36 and 10, 36 into 6 and 6, each 6 into 2 and 3, and 10 into 2 and 5. The primes at the ends are 2, 3, 2, 3, 2 and 5."
      className="w-full max-w-[420px] text-ink-faint"
    >
      {edges.map(([from, to]) => (
        <line
          key={`${from}-${to}`}
          x1={nodes[from].x}
          y1={nodes[from].y + 8}
          x2={nodes[to].x}
          y2={nodes[to].y - 16}
          stroke="currentColor"
        />
      ))}
      {nodes.map((node, index) => (
        <text
          key={index}
          x={node.x}
          y={node.y}
          textAnchor="middle"
          className={`fill-current font-mono text-small ${node.prime ? "text-link" : "text-ink"}`}
        >
          {node.value}
        </text>
      ))}
    </svg>
  );
}

/** Arithmetic and number sense, lesson 5: primes, prime factorisation and the greatest common divisor. */
export default function Body() {
  return (
    <>
      <p>
        A laptop screen is 1,920 pixels wide and 1,080 high, and the box it came in calls that 16:9. Where does 16:9
        come from, and how would you find it for any screen? The answer runs through the most important numbers in
        arithmetic, the primes, and an algorithm written down by Euclid more than 2,000 years ago.
      </p>

      <h2 className="text-h4">Primes</h2>
      <Definition term="Prime number">
        <p>
          A <em>prime</em> is a whole number greater than 1 whose only positive divisors are 1 and itself. A whole
          number greater than 1 that is not prime is <em>composite</em>: it can be written as a product of two smaller
          whole numbers.
        </p>
      </Definition>
      <p>
        The primes begin 2, 3, 5, 7, 11, 13, 17, 19, 23, 29. Two is the only even one, since every other even number has
        2 as a divisor. And 1 is not prime, by choice and for a good reason: multiplying by 1 changes nothing, so if 1
        counted, 6 could be written as <Tex>{"2 \\times 3"}</Tex>, <Tex>{"1 \\times 2 \\times 3"}</Tex>,{" "}
        <Tex>{"1 \\times 1 \\times 2 \\times 3"}</Tex> and so on for ever. Leaving it out is what makes the theorem
        below true.
      </p>
      <Slot id="pr-which-prime" />
      <p>
        To test whether a number <Tex>{"n"}</Tex> is prime, you do not need to try every number below it. If{" "}
        <Tex>{"n = a \\times b"}</Tex>, then <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> cannot both be bigger than{" "}
        <Tex>{"\\sqrt{n}"}</Tex>, since then their product would be bigger than <Tex>{"n"}</Tex>.
      </p>
      <Theorem name="Testing for primes">
        <p>
          If a whole number <Tex>{"n"}</Tex> is composite, its smallest divisor greater than 1 is a prime no bigger than{" "}
          <Tex>{"\\sqrt{n}"}</Tex>. So to test <Tex>{"n"}</Tex>, it is enough to try the primes up to{" "}
          <Tex>{"\\sqrt{n}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"d"}</Tex> be the smallest divisor of <Tex>{"n"}</Tex> greater than 1. Any divisor of{" "}
          <Tex>{"d"}</Tex> greater than 1 also divides <Tex>{"n"}</Tex>, so it cannot be smaller than <Tex>{"d"}</Tex>:
          the only one is <Tex>{"d"}</Tex> itself, and <Tex>{"d"}</Tex> is prime.
        </p>
        <p>
          Since <Tex>{"n"}</Tex> is composite, <Tex>{"d"}</Tex> is smaller than <Tex>{"n"}</Tex>, so{" "}
          <Tex>{"n = d \\times e"}</Tex> for a whole number <Tex>{"e"}</Tex> greater than 1. That <Tex>{"e"}</Tex>{" "}
          divides <Tex>{"n"}</Tex> too, so <Tex>{"e \\ge d"}</Tex>. Then <Tex>{"d \\times d \\le d \\times e = n"}</Tex>
          , so <Tex>{"d \\le \\sqrt{n}"}</Tex>.
        </p>
      </Proof>
      <Example name="Is 97 prime?">
        <p>
          <Tex>{"10 \\times 10 = 100"}</Tex> is past 97, so try the primes below 10: 2, 3, 5 and 7. None of them divides
          97, so 97 is prime. Four divisions instead of ninety-five.
        </p>
      </Example>
      <Interactive name="Sieve">
        <p className="text-body text-ink-secondary">
          The sieve of Eratosthenes finds every prime up to 100 without a single division. Run it a round at a time, and
          notice when it can stop.
        </p>
        <PrimeSieve />
      </Interactive>
      <Slot id="pr-test-limit" />

      <h2 className="text-h4">The building blocks</h2>
      <p>
        Take any composite number and split it into two smaller factors. Split those that are still composite, and keep
        going. The numbers get smaller at every split, so the splitting must stop, and when it does, every piece is
        prime.
      </p>
      <Picture>
        <FactorTree />
        <p>
          360 split as <Tex>{"36 \\times 10"}</Tex>, and on until only primes are left:{" "}
          <Tex>{"360 = 2^3 \\times 3^2 \\times 5"}</Tex>. Start instead with <Tex>{"360 = 8 \\times 45"}</Tex> or{" "}
          <Tex>{"2 \\times 180"}</Tex>, and the tree looks different, but the primes at its ends are always the same
          three 2s, two 3s and one 5.
        </p>
      </Picture>
      <Theorem name="The fundamental theorem of arithmetic">
        <p>
          Every whole number greater than 1 is a product of primes, and in only one way, apart from the order of the
          factors.
        </p>
      </Theorem>
      <p>
        The splitting argument above proves the first half. The second half, that there is only one way, is harder and
        is proved in the number theory module. It is what makes the primes the atoms of arithmetic: a number&apos;s
        prime factorisation is like a fingerprint, and it tells you everything about which numbers divide it.
      </p>
      <Check>
        <p>Write 84 as a product of primes.</p>
        <Answer>
          <p>
            <Tex>{"84 = 2^2 \\times 3 \\times 7"}</Tex>. One tree: <Tex>{"84 = 4 \\times 21"}</Tex>, then{" "}
            <Tex>{"4 = 2 \\times 2"}</Tex> and <Tex>{"21 = 3 \\times 7"}</Tex>. Any other first split ends in the same
            primes.
          </p>
        </Answer>
      </Check>
      <Slot id="pr-largest-factor" />
      <p>
        Here is the fingerprint at work. Every divisor of <Tex>{"72 = 2^3 \\times 3^2"}</Tex> is built from the same
        primes, using some of them, so every divisor is <Tex>{"2^i \\times 3^j"}</Tex> with <Tex>{"i"}</Tex> from 0 to 3
        and <Tex>{"j"}</Tex> from 0 to 2. By uniqueness, different choices give different divisors.
      </p>
      <Slot id="pr-divisors" />

      <h2 className="text-h4">The primes never run out</h2>
      <p>
        Primes thin out as numbers grow: a quarter of the numbers up to 100 are prime, but only about one in 20 of those
        near a billion. Do they stop altogether? Euclid proved that they do not, with an argument that is still one of
        the most admired in mathematics.
      </p>
      <Theorem name="Euclid">
        <p>There are infinitely many primes.</p>
      </Theorem>
      <Proof>
        <p>
          Suppose the primes were a finite list <Tex>{"p_1, p_2, \\ldots, p_k"}</Tex>. Make the number
        </p>
        <TexBlock>{"N = p_1 \\times p_2 \\times \\cdots \\times p_k + 1."}</TexBlock>
        <p>
          Divide <Tex>{"N"}</Tex> by any prime on the list and the remainder is 1, because the product is a multiple of
          it. So no prime on the list divides <Tex>{"N"}</Tex>. But <Tex>{"N"}</Tex> is greater than 1, so it has at
          least one prime factor, and that prime is not on the list. So the list was not all the primes, whatever list
          we started with.
        </p>
      </Proof>
      <Slot id="pr-euclid-number" />
      <Gap>
        <p>
          The proof does not say that <Tex>{"N"}</Tex> itself is prime, only that its prime factors are new. Often it is
          prime, as here, but not always:{" "}
          <Tex>{"2 \\times 3 \\times 5 \\times 7 \\times 11 \\times 13 + 1 = 30031"}</Tex>, which is{" "}
          <Tex>{"59 \\times 509"}</Tex>. Both 59 and 509 are new primes, just as the proof promises.
        </p>
      </Gap>

      <h2 className="text-h4">The greatest common divisor</h2>
      <p>
        The <em>greatest common divisor</em> of two whole numbers, written <Tex>{"\\gcd(a, b)"}</Tex>, is the largest
        number that divides both. Dividing both numbers by it puts a ratio in its simplest form, which is where 16:9
        comes from. From the factorisations,
      </p>
      <TexBlock>{"1920 = 2^7 \\times 3 \\times 5, \\qquad 1080 = 2^3 \\times 3^3 \\times 5,"}</TexBlock>
      <p>
        so the largest number dividing both takes the smaller power of each prime:{" "}
        <Tex>{"2^3 \\times 3 \\times 5 = 120"}</Tex>. And <Tex>{"1920 \\div 120 = 16"}</Tex>,{" "}
        <Tex>{"1080 \\div 120 = 9"}</Tex>.
      </p>
      <p>
        That works, but only because these numbers are easy to factorise. For numbers with hundreds of digits, nobody
        knows a fast way to factorise at all. Euclid found a way to get the gcd without factorising anything, using only
        remainders.
      </p>
      <Definition term="Euclid's algorithm">
        <p>
          To find <Tex>{"\\gcd(a, b)"}</Tex>, divide <Tex>{"a"}</Tex> by <Tex>{"b"}</Tex> and take the remainder{" "}
          <Tex>{"r"}</Tex>. Then <Tex>{"\\gcd(a, b) = \\gcd(b, r)"}</Tex>. Repeat with the new pair until the remainder
          is 0. The last remainder that was not 0 is the gcd.
        </p>
      </Definition>
      <Example name="The screen, by Euclid">
        <TexBlock>
          {
            "\\begin{aligned} 1920 &= 1 \\times 1080 + 840 \\\\ 1080 &= 1 \\times 840 + 240 \\\\ 840 &= 3 \\times 240 + 120 \\\\ 240 &= 2 \\times 120 + 0 \\end{aligned}"
          }
        </TexBlock>
        <p>The last remainder before 0 is 120, as before, in four divisions and with no factorising.</p>
      </Example>
      <Check>
        <p>
          Find <Tex>{"\\gcd(84, 36)"}</Tex> with Euclid&apos;s algorithm.
        </p>
        <Answer>
          <p>
            12. <Tex>{"84 = 2 \\times 36 + 12"}</Tex>, then <Tex>{"36 = 3 \\times 12 + 0"}</Tex>. The last remainder
            before 0 is 12.
          </p>
        </Answer>
      </Check>
      <Slot id="pr-gcd" />
      <p>
        Why does it work? The division theorem gives <Tex>{"a = qb + r"}</Tex>. The whole algorithm rests on one step:
        the pair <Tex>{"(a, b)"}</Tex> and the pair <Tex>{"(b, r)"}</Tex> have the same gcd. The remainders get smaller
        every time, so the algorithm must reach 0.
      </p>
      <Slot id="pr-why-euclid" />
      <p>
        In Python, each step of Euclid is a single <Code>%</Code>.
      </p>
      <Slot id="pr-python" />

      <Next>
        <NextLesson id="num-estimation">
          How to tell in seconds whether a number is about right, with powers of ten for the very large and the very
          small.
        </NextLesson>
        <p>
          <strong className="font-medium">Cryptography.</strong> The gap you met here, that multiplying two primes is
          easy while splitting the product back into them is very hard, is the lock on most of the internet. RSA
          encryption builds its keys from two primes hundreds of digits long, and Euclid&apos;s algorithm, extended a
          little, finds the keys.
        </p>
        <p>
          <strong className="font-medium">Number theory.</strong> The number theory module proves the second half of the
          fundamental theorem: that a number splits into primes in only one way.
        </p>
      </Next>
    </>
  );
}

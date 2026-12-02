import { Definition, Example, Gap, Picture } from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { Question } from "@/components/lesson/question";
import { Tex, TexBlock } from "@/components/maths/tex";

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

/** Maths 1, lesson 5: primes, prime factorisation and the greatest common divisor. */
export default function Body() {
  return (
    <>
      <p>Last time, the digit sum gave the remainder on division by 9. Use it once more:</p>
      <Question id="pr-recall" hints={["Add the digits of 2,024.", "The remainder on division by 9 is the same for a number and its digit sum."]}>
        <p>What is the remainder when 2,024 is divided by 9?</p>
      </Question>
      <p>
        A laptop screen is 1,920 pixels wide and 1,080 high, and the box it came in calls that 16:9. Where does 16:9
        come from, and how would you find it for any screen? The answer runs through the most important numbers in
        arithmetic, the primes, and an algorithm written down by Euclid more than 2,000 years ago.
      </p>

      <h2 className="text-h4">Primes</h2>
      <Definition term="Prime number">
        <p>
          A <em>prime</em> is a whole number greater than 1 whose only positive divisors are 1 and itself. A whole number
          greater than 1 that is not prime is <em>composite</em>: it can be written as a product of two smaller whole
          numbers.
        </p>
      </Definition>
      <p>
        The primes begin 2, 3, 5, 7, 11, 13, 17, 19, 23, 29. Two is the only even one, since every other even number
        has 2 as a divisor. And 1 is not prime, by choice and for a good reason: multiplying by 1 changes nothing, so if
        1 counted, 6 could be written as <Tex>{"2 \\times 3"}</Tex>, <Tex>{"1 \\times 2 \\times 3"}</Tex>,{" "}
        <Tex>{"1 \\times 1 \\times 2 \\times 3"}</Tex> and so on for ever. Leaving it out is what makes the theorem
        below true.
      </p>
      <Question id="pr-which-prime" hints={["Try dividing each by 3, then by 7.", "Only one has no divisor between 2 and itself."]}>
        <p>Which of these is prime?</p>
      </Question>
      <p>
        To test whether a number <Tex>{"n"}</Tex> is prime, you do not need to try every number below it. If{" "}
        <Tex>{"n = a \\times b"}</Tex>, then <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> cannot both be bigger than{" "}
        <Tex>{"\\sqrt{n}"}</Tex>, since then their product would be bigger than <Tex>{"n"}</Tex>. So if{" "}
        <Tex>{"n"}</Tex> has any divisor, it has one no bigger than <Tex>{"\\sqrt{n}"}</Tex>, and it is enough to try
        the primes up to there.
      </p>
      <Example name="Is 97 prime?">
        <p>
          <Tex>{"10 \\times 10 = 100"}</Tex> is past 97, so try the primes below 10: 2, 3, 5 and 7. None of them divides
          97, so 97 is prime. Four divisions instead of ninety-five.
        </p>
      </Example>
      <Question id="pr-test-limit" hints={["Between which two whole numbers is the square root of 211?", "Which is the largest prime up to there?"]}>
        <p>To test whether 211 is prime, what is the largest prime you need to try as a divisor?</p>
      </Question>

      <h2 className="text-h4">The building blocks</h2>
      <p>
        Take any composite number and split it into two smaller factors. Split those that are still composite, and
        keep going. The numbers get smaller at every split, so the splitting must stop, and when it does, every piece
        is prime.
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
      <Definition term="The fundamental theorem of arithmetic">
        <p>
          Every whole number greater than 1 is a product of primes, and in only one way, apart from the order of the
          factors.
        </p>
      </Definition>
      <p>
        The splitting argument above proves the first half. The second half, that there is only one way, is harder and
        is proved in the number theory module. It is what makes the primes the atoms of arithmetic: a number&apos;s
        prime factorisation is like a fingerprint, and it tells you everything about which numbers divide it.
      </p>
      <Question id="pr-largest-factor" hints={["Try 7 first.", "Then split what is left."]}>
        <p>What is the largest prime factor of 1,001?</p>
      </Question>
      <p>
        Here is the fingerprint at work. Every divisor of <Tex>{"72 = 2^3 \\times 3^2"}</Tex> is built from the same
        primes, using some of them, so every divisor is <Tex>{"2^i \\times 3^j"}</Tex> with <Tex>{"i"}</Tex> from 0 to 3
        and <Tex>{"j"}</Tex> from 0 to 2. By uniqueness, different choices give different divisors.
      </p>
      <Question id="pr-divisors" hints={["How many choices are there for the power of 2? For the power of 3?", "Each pair of choices gives one divisor."]}>
        <p>How many positive divisors does 72 have, counting 1 and 72?</p>
      </Question>

      <h2 className="text-h4">The primes never run out</h2>
      <p>
        Primes thin out as numbers grow: a quarter of the numbers up to 100 are prime, but only about one in 20 of those
        near a billion. Do they stop altogether? Euclid proved that they do not, with an argument that is still one of
        the most admired in mathematics.
      </p>
      <Definition term="Proof that there are infinitely many primes">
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
      </Definition>
      <Question id="pr-euclid-number" hints={["Multiply first, then add.", "2 × 3 × 5 × 7 = 210."]}>
        <p>
          Run the argument with the list 2, 3, 5 and 7. What is <Tex>{"N"}</Tex>?
        </p>
      </Question>
      <Gap>
        <p>
          The proof does not say that <Tex>{"N"}</Tex> itself is prime, only that its prime factors are new. Often it is
          prime, as here, but not always: <Tex>{"2 \\times 3 \\times 5 \\times 7 \\times 11 \\times 13 + 1 = 30031"}</Tex>
          , which is <Tex>{"59 \\times 509"}</Tex>. Both 59 and 509 are new primes, just as the proof promises.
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
        knows a fast way to factorise at all. Euclid found a way to get the gcd without factorising anything, using
        only remainders.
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
      <Question id="pr-gcd" hints={["Start with 252 mod 198.", "Keep replacing the pair by the smaller number and the remainder."]}>
        <p>
          Use Euclid&apos;s algorithm to find <Tex>{"\\gcd(252, 198)"}</Tex>.
        </p>
      </Question>
      <p>
        Why does it work? The division theorem gives <Tex>{"a = qb + r"}</Tex>. The whole algorithm rests on one step:
        the pair <Tex>{"(a, b)"}</Tex> and the pair <Tex>{"(b, r)"}</Tex> have the same gcd. The remainders get smaller
        every time, so the algorithm must reach 0.
      </p>
      <Question id="pr-why-euclid" hints={["Write r in terms of a, b and q.", "What does a number dividing a and b do to a − qb?"]}>
        <p>
          Why do <Tex>{"(a, b)"}</Tex> and <Tex>{"(b, r)"}</Tex> have the same greatest common divisor?
        </p>
      </Question>
      <Question id="pr-ratio" hints={["Find the gcd of 4,032 and 3,024 with Euclid.", "Divide both by it."]}>
        <p>
          A phone photo is 4,032 by 3,024 pixels. Written in simplest form as <Tex>{"a : b"}</Tex>, what is{" "}
          <Tex>{"a"}</Tex>?
        </p>
      </Question>
      <p>
        In Python, each step of Euclid is a single <Code>%</Code>.
      </p>
      <Question id="pr-python" hints={["Work out each remainder in turn.", "Each line uses the numbers from the line before."]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">What this opens</h2>
      <p>
        The gap you met here, that multiplying two primes is easy while splitting the product back into them is very
        hard, is the lock on most of the internet. RSA encryption builds its keys from two primes hundreds of digits
        long, and its safety rests on nobody being able to factorise their product. Euclid&apos;s algorithm, extended a
        little, finds the keys. Next in Python: whole programs, built with Python&apos;s library of ready-made tools,
        where <Code>math.gcd</Code> finds 16:9 for you.
      </p>
    </>
  );
}

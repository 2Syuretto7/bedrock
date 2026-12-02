import { Definition, Example, Gap, Picture } from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { Question } from "@/components/lesson/question";
import { Tex, TexBlock } from "@/components/maths/tex";

const BAR = { x: 64, width: 280, height: 28, gap: 16 };

/** Three bars of the same length, cut into 2, 4 and 8 equal parts, with half of each shaded. */
function FractionBars() {
  const rows = [
    { parts: 2, shaded: 1, label: "1/2" },
    { parts: 4, shaded: 2, label: "2/4" },
    { parts: 8, shaded: 4, label: "4/8" },
  ];
  const height = rows.length * (BAR.height + BAR.gap) - BAR.gap + 2;
  return (
    <svg
      viewBox={`0 0 ${BAR.x + BAR.width + 2} ${height}`}
      role="img"
      aria-label="Three bars of the same length. The first is cut into 2 equal parts with 1 shaded, the second into 4 with 2 shaded, and the third into 8 with 4 shaded. The shaded part is the same length in all three."
      className="w-full max-w-[420px] text-ink-faint"
    >
      {rows.map((row, r) => {
        const y = 1 + r * (BAR.height + BAR.gap);
        const step = BAR.width / row.parts;
        return (
          <g key={row.label}>
            <text x={0} y={y + BAR.height / 2 + 5} className="fill-current font-mono text-small text-ink">
              {row.label}
            </text>
            <rect x={BAR.x} y={y} width={row.shaded * step} height={BAR.height} className="fill-current text-link" />
            {Array.from({ length: row.parts }, (_, i) => (
              <rect key={i} x={BAR.x + i * step} y={y} width={step} height={BAR.height} stroke="currentColor" fill="none" />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** Maths 2, lesson 1: fractions as division, equivalent fractions, simplest form and the lcm. */
export default function Body() {
  return (
    <>
      <p>Last time, you estimated with powers of ten. Once more, in your head:</p>
      <Question id="fr-recall" hints={["Multiply 3.2 by 2.5.", "Add the powers of ten: 10⁶ × 10³."]}>
        <p>
          A dataset has <Tex>{"3.2 \\times 10^{6}"}</Tex> rows, and each row takes <Tex>{"2.5 \\times 10^{3}"}</Tex>{" "}
          bytes. How many billion bytes is that?
        </p>
      </Question>
      <p>
        Whole numbers count things. Most quantities in the world are not whole, though: half a litre, a quarter of an
        hour, a 0.1 chance of rain. Every probability you will meet in machine learning is a fraction of certainty,
        and every rate, from a learning rate to a dropout rate, is a fraction of something. This module is about the
        numbers in between the whole ones, and it starts with the oldest way of writing them.
      </p>

      <h2 className="text-h4">A fraction is a division</h2>
      <Definition term="Fraction">
        <p>
          The fraction <Tex>{"\\tfrac{a}{b}"}</Tex> means <Tex>{"a \\div b"}</Tex>: a shared equally into b parts. The
          number on top, a, is the <em>numerator</em>, and the number below, b, is the <em>denominator</em>. The
          denominator can never be 0, because nothing can be shared among nobody.
        </p>
      </Definition>
      <p>
        Read <Tex>{"\\tfrac{3}{4}"}</Tex> two ways and you get the same amount. Cut one thing into 4 equal parts and
        take 3 of them, or share 3 things equally among 4. On the number line it sits three quarters of the way from 0
        to 1.
      </p>
      <Question id="fr-share" hints={["Sharing is dividing.", "Write the division as a fraction: what is shared over how many share it."]}>
        <p>Three pizzas are shared equally among 4 friends. What fraction of a pizza does each friend get?</p>
      </Question>
      <p>
        When the numerator is bigger than the denominator, the fraction is more than 1, and division with remainder
        splits it into a whole part and a fraction left over. <Tex>{"\\tfrac{7}{2}"}</Tex> is 3 wholes and{" "}
        <Tex>{"\\tfrac{1}{2}"}</Tex>, because <Tex>{"7 = 3 \\times 2 + 1"}</Tex>. Written together, as 3 and a half, it is
        called a <em>mixed number</em>.
      </p>
      <Question id="fr-improper" hints={["Divide 17 by 5 with remainder.", "The quotient is the whole part; the remainder goes over 5."]}>
        <p>
          Which mixed number is <Tex>{"\\tfrac{17}{5}"}</Tex>?
        </p>
      </Question>

      <h2 className="text-h4">Many names for one amount</h2>
      <Picture>
        <FractionBars />
        <p>
          Cut a bar into 2 and shade 1 part, or into 4 and shade 2, or into 8 and shade 4. The pieces get smaller and
          there are more of them, but the shaded length never changes.
        </p>
      </Picture>
      <Definition term="Equivalent fractions">
        <p>
          Multiplying or dividing the numerator and the denominator by the same number, not 0, gives a fraction of the
          same value: <Tex>{"\\tfrac{a}{b} = \\tfrac{a \\times k}{b \\times k}"}</Tex>. Fractions that name the same
          amount are <em>equivalent</em>.
        </p>
      </Definition>
      <Question id="fr-missing" hints={["What do you multiply 5 by to get 40?", "Do the same to the numerator."]}>
        <p>
          Fill the gap: <Tex>{"\\tfrac{3}{5} = \\tfrac{?}{40}"}</Tex>.
        </p>
      </Question>
      <p>
        Of all the names for an amount, one is simplest: the one with the smallest numbers. To find it, divide the top
        and the bottom by the largest number that divides both, which is exactly what the greatest common divisor is.
      </p>
      <Example name="Simplest form">
        <TexBlock>{"\\frac{48}{180} = \\frac{48 \\div 12}{180 \\div 12} = \\frac{4}{15}, \\quad \\text{because } \\gcd(48, 180) = 12."}</TexBlock>
        <p>
          You could also simplify in small steps, halving and halving again, then dividing by 3. You arrive at the
          same place; the gcd just gets there in one step.
        </p>
      </Example>
      <Question id="fr-simplify" hints={["Factorise 84 and 126 into primes.", "Their gcd is the product of the primes they share."]}>
        <p>
          Write <Tex>{"\\tfrac{84}{126}"}</Tex> in its simplest form.
        </p>
      </Question>
      <Question id="fr-coprime" hints={["Which prime factors did dividing by the gcd remove?", "Are any shared factors left?"]}>
        <p>
          After you divide a numerator and a denominator by their gcd, what is the gcd of the two new numbers? (This is
          why the gcd always lands on the simplest form in one step.)
        </p>
      </Question>

      <h2 className="text-h4">Comparing fractions</h2>
      <p>
        Which is bigger, <Tex>{"\\tfrac{5}{8}"}</Tex> or <Tex>{"\\tfrac{7}{12}"}</Tex>? With the same denominator it
        would be easy: the pieces are the same size, so compare how many. With different denominators, rename both
        over a <em>common denominator</em>, a number both denominators divide. The smallest such number keeps the
        arithmetic small.
      </p>
      <Definition term="Lowest common multiple">
        <p>
          The <em>lowest common multiple</em> of a and b, written <Tex>{"\\operatorname{lcm}(a, b)"}</Tex>, is the
          smallest positive whole number that both a and b divide. In prime factors, it takes every prime at the
          highest power it has in either number, while the gcd takes the lowest. So{" "}
          <Tex>{"\\gcd(a, b) \\times \\operatorname{lcm}(a, b) = a \\times b"}</Tex>.
        </p>
      </Definition>
      <Question id="fr-lcm" hints={["List the multiples of 18.", "Which is the first one that 12 also divides?"]}>
        <p>
          Two training jobs start together. One saves a checkpoint every 12 minutes and the other every 18 minutes.
          After how many minutes do they next save at the same moment?
        </p>
      </Question>
      <Question id="fr-lcm-primes" hints={["84 = 2² × 3 × 7. Factorise 120.", "Take each prime at its highest power in either number."]}>
        <p>
          What is <Tex>{"\\operatorname{lcm}(84, 120)"}</Tex>?
        </p>
      </Question>
      <Question id="fr-compare" hints={["The lcm of 8 and 12 is 24.", "Rename both fractions over 24."]}>
        <p>
          Which is larger, <Tex>{"\\tfrac{5}{8}"}</Tex> or <Tex>{"\\tfrac{7}{12}"}</Tex>?
        </p>
      </Question>
      <Gap>
        <p>
          A bigger denominator means smaller pieces. <Tex>{"\\tfrac{1}{8}"}</Tex> is less than{" "}
          <Tex>{"\\tfrac{1}{5}"}</Tex>, even though 8 is more than 5. Compare fractions only once they share a
          denominator, or by size against a landmark such as <Tex>{"\\tfrac{1}{2}"}</Tex>.
        </p>
      </Gap>
      <Question id="fr-order" hints={["The lcm of 3, 8 and 10 is 120.", "Rename all three over 120, then compare numerators."]}>
        <p>
          Put <Tex>{"\\tfrac{2}{3}"}</Tex>, <Tex>{"\\tfrac{5}{8}"}</Tex> and <Tex>{"\\tfrac{7}{10}"}</Tex> in order, from
          smallest to largest.
        </p>
      </Question>
      <p>
        For just two fractions there is a shortcut. Over the common denominator <Tex>{"b \\times d"}</Tex>, the
        numerators of <Tex>{"\\tfrac{a}{b}"}</Tex> and <Tex>{"\\tfrac{c}{d}"}</Tex> are <Tex>{"a \\times d"}</Tex> and{" "}
        <Tex>{"c \\times b"}</Tex>, so compare those two products. This is called cross-multiplying, and it needs only
        whole numbers, which suits a computer perfectly.
      </p>
      <Question id="fr-python" hints={["Work out each product.", "Which fraction does each product stand for?"]}>
        <p>
          This line compares <Tex>{"\\tfrac{11}{15}"}</Tex> with <Tex>{"\\tfrac{8}{11}"}</Tex> by cross-multiplying.
          What does it print?
        </p>
      </Question>

      <h2 className="text-h4">What this opens</h2>
      <p>
        You can now name a fraction in its simplest form and line fractions up by size. Next comes arithmetic with
        them, where the lcm does the work of adding. In Python, fractions are a puzzle: <Code>1 / 3</Code> gives a
        float, and a float cannot hold a third exactly. Next in Python you will see why, and meet a type that can.
      </p>
    </>
  );
}

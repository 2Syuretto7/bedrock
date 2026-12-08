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
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { EquivalentFractions } from "@/components/viz/lazy";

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
              <rect
                key={i}
                x={BAR.x + i * step}
                y={y}
                width={step}
                height={BAR.height}
                stroke="currentColor"
                fill="none"
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** Fractions, ratios and percentages, lesson 1: fractions as division, equivalent fractions, simplest form and the lcm. */
export default function Body() {
  return (
    <>
      <p>
        Whole numbers count things. Most quantities in the world are not whole, though: half a litre, a quarter of an
        hour, a 0.1 chance of rain. Every probability you will meet in machine learning is a fraction of certainty, and
        every rate, from a learning rate to a dropout rate, is a fraction of something. This module is about the numbers
        in between the whole ones, and it starts with the oldest way of writing them.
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
      <Slot id="fr-share" />
      <p>
        When the numerator is bigger than the denominator, the fraction is more than 1, and division with remainder
        splits it into a whole part and a fraction left over. <Tex>{"\\tfrac{7}{2}"}</Tex> is 3 wholes and{" "}
        <Tex>{"\\tfrac{1}{2}"}</Tex>, because <Tex>{"7 = 3 \\times 2 + 1"}</Tex>. Written together, as 3 and a half, it
        is called a <em>mixed number</em>.
      </p>
      <Slot id="fr-improper" />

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
      <Interactive name="Equivalent fractions">
        <p className="text-body text-ink-secondary">
          Choose a fraction, then cut every part again. The filled length stays the same; only its name changes.
        </p>
        <EquivalentFractions />
      </Interactive>
      <Slot id="fr-missing" />
      <p>
        Of all the names for an amount, one is simplest: the one with the smallest numbers. To find it, divide the top
        and the bottom by the largest number that divides both, which is exactly what the greatest common divisor is.
      </p>
      <Example name="Simplest form">
        <TexBlock>
          {
            "\\frac{48}{180} = \\frac{48 \\div 12}{180 \\div 12} = \\frac{4}{15}, \\quad \\text{because } \\gcd(48, 180) = 12."
          }
        </TexBlock>
        <p>
          You could also simplify in small steps, halving and halving again, then dividing by 3. You arrive at the same
          place; the gcd just gets there in one step.
        </p>
      </Example>
      <Check>
        <p>
          Write <Tex>{"\\tfrac{45}{60}"}</Tex> in its simplest form.
        </p>
        <Answer>
          <p>
            <Tex>{"\\tfrac{3}{4}"}</Tex>. The gcd of 45 and 60 is 15, and <Tex>{"45 \\div 15 = 3"}</Tex>,{" "}
            <Tex>{"60 \\div 15 = 4"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="fr-simplify" />

      <h2 className="text-h4">Comparing fractions</h2>
      <p>
        Which is bigger, <Tex>{"\\tfrac{5}{8}"}</Tex> or <Tex>{"\\tfrac{7}{12}"}</Tex>? With the same denominator it
        would be easy: the pieces are the same size, so compare how many. With different denominators, rename both over
        a <em>common denominator</em>, a number both denominators divide. The smallest such number keeps the arithmetic
        small.
      </p>
      <Definition term="Lowest common multiple">
        <p>
          The <em>lowest common multiple</em> of a and b, written <Tex>{"\\operatorname{lcm}(a, b)"}</Tex>, is the
          smallest positive whole number that both a and b divide. In prime factors, it takes every prime at the highest
          power it has in either number, while the gcd takes the lowest.
        </p>
      </Definition>
      <Theorem name="The gcd and the lcm">
        <p>
          For whole numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> greater than 0,{" "}
          <Tex>{"\\gcd(a, b) \\times \\operatorname{lcm}(a, b) = a \\times b"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take any prime <Tex>{"p"}</Tex>, and say it appears <Tex>{"i"}</Tex> times in <Tex>{"a"}</Tex> and{" "}
          <Tex>{"j"}</Tex> times in <Tex>{"b"}</Tex>. The gcd takes the smaller of <Tex>{"i"}</Tex> and <Tex>{"j"}</Tex>
          , the lcm the larger, and the smaller plus the larger is <Tex>{"i + j"}</Tex>. So <Tex>{"p"}</Tex> appears{" "}
          <Tex>{"i + j"}</Tex> times in <Tex>{"\\gcd(a, b) \\times \\operatorname{lcm}(a, b)"}</Tex>, exactly as in{" "}
          <Tex>{"a \\times b"}</Tex>. Every prime appears the same number of times in the two products, and a number has
          only one prime factorisation, so they are the same number.
        </p>
      </Proof>
      <Slot id="fr-lcm" />
      <Gap>
        <p>
          A bigger denominator means smaller pieces. <Tex>{"\\tfrac{1}{8}"}</Tex> is less than{" "}
          <Tex>{"\\tfrac{1}{5}"}</Tex>, even though 8 is more than 5. Compare fractions only once they share a
          denominator, or by size against a landmark such as <Tex>{"\\tfrac{1}{2}"}</Tex>.
        </p>
      </Gap>
      <Slot id="fr-order" />
      <p>
        For just two fractions there is a shortcut. Over the common denominator <Tex>{"b \\times d"}</Tex>, the
        numerators of <Tex>{"\\tfrac{a}{b}"}</Tex> and <Tex>{"\\tfrac{c}{d}"}</Tex> are <Tex>{"a \\times d"}</Tex> and{" "}
        <Tex>{"c \\times b"}</Tex>, so compare those two products. This is called cross-multiplying, and it needs only
        whole numbers, which suits a computer perfectly.
      </p>
      <Check>
        <p>
          Which is bigger, <Tex>{"\\tfrac{4}{7}"}</Tex> or <Tex>{"\\tfrac{5}{9}"}</Tex>? Cross-multiply.
        </p>
        <Answer>
          <p>
            <Tex>{"\\tfrac{4}{7}"}</Tex>, just. <Tex>{"4 \\times 9 = 36"}</Tex> and <Tex>{"5 \\times 7 = 35"}</Tex>, so
            over the common denominator 63 the two are <Tex>{"\\tfrac{36}{63}"}</Tex> and <Tex>{"\\tfrac{35}{63}"}</Tex>
            .
          </p>
        </Answer>
      </Check>
      <Slot id="fr-python" />

      <Next>
        <p>
          <strong className="font-medium">Floats.</strong> In Python, fractions are a puzzle: <Code>1 / 3</Code> gives a
          float, and a float cannot hold a third exactly. Next in Python you will see why, and meet a type that can.
        </p>
        <p>
          <strong className="font-medium">Arithmetic with fractions.</strong> You can now name a fraction in its
          simplest form and line fractions up by size. Next in maths comes arithmetic with them, where the lcm does the
          work of adding.
        </p>
      </Next>
    </>
  );
}

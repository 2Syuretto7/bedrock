import { Definition, Example, Gap, Interactive, Picture, Table } from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { CompoundGrowth } from "@/components/viz/compound-growth";

/** Maths 2, lesson 5: percentages, percentage change, multipliers and compound growth. */
export default function Body() {
  return (
    <>
      <p>
        Accuracy is up 3 per cent. Prices rose 6 per cent. The model was trained on 2 per cent of the data. Percentages
        are the most common way numbers reach people, and also the most commonly misread. They are nothing new: a
        percentage is a fraction with a fixed denominator, chosen so that different amounts are easy to compare.
      </p>

      <h2 className="text-h4">A hundredth at a time</h2>
      <Definition term="Percentage">
        <p>
          <em>Per cent</em> means per hundred, and <Tex>{"p\\%"}</Tex> means <Tex>{"\\tfrac{p}{100}"}</Tex>. So 35% is{" "}
          <Tex>{"\\tfrac{35}{100}"}</Tex>, which is 0.35. To turn a fraction or decimal into a percentage, multiply it by
          100.
        </p>
      </Definition>
      <Table
        label="Percentages worth knowing by heart"
        columns={["Percentage", "Fraction", "Decimal"]}
        rows={[
          ["50%", <Tex key="f">{"\\tfrac{1}{2}"}</Tex>, "0.5"],
          ["25%", <Tex key="f">{"\\tfrac{1}{4}"}</Tex>, "0.25"],
          ["20%", <Tex key="f">{"\\tfrac{1}{5}"}</Tex>, "0.2"],
          ["12.5%", <Tex key="f">{"\\tfrac{1}{8}"}</Tex>, "0.125"],
          ["10%", <Tex key="f">{"\\tfrac{1}{10}"}</Tex>, "0.1"],
          [<Tex key="p">{"33.\\overline{3}\\%"}</Tex>, <Tex key="f">{"\\tfrac{1}{3}"}</Tex>, <Tex key="d">{"0.\\overline{3}"}</Tex>],
        ]}
      />
      <Slot id="pc-to-fraction" />
      <p>
        A percentage <em>of</em> an amount is the fraction times the amount. In your head, build it from 10% (divide by
        10) and 1% (divide by 100).
      </p>
      <Slot id="pc-of" />

      <h2 className="text-h4">Percentage change</h2>
      <p>
        How big is a change? The same rise of 10 means a lot on 20 and little on 2,000. A percentage change measures the
        change against where it started.
      </p>
      <Definition term="Percentage change">
        <TexBlock>{"\\text{percentage change} = \\frac{\\text{new} - \\text{old}}{\\text{old}} \\times 100"}</TexBlock>
        <p>A positive answer is an increase and a negative one a decrease. Always divide by the old value.</p>
      </Definition>
      <Slot id="pc-change" />
      <Gap>
        <p>
          When the quantity is itself a percentage, &ldquo;up 12%&rdquo; is ambiguous. The plain difference between two
          percentages is measured in <em>percentage points</em>; the change relative to the start is in per cent. Say
          which you mean, and be suspicious of anyone who does not.
        </p>
      </Gap>
      <Slot id="pc-points" />

      <h2 className="text-h4">Multipliers</h2>
      <p>
        Increasing by 8% leaves the original and adds 8% of it: <Tex>{"x + 0.08x = 1.08x"}</Tex>. So every percentage
        change is one multiplication.
      </p>
      <Definition term="Multiplier">
        <p>
          A rise of p% multiplies by <Tex>{"1 + \\tfrac{p}{100}"}</Tex>, and a fall of p% multiplies by{" "}
          <Tex>{"1 - \\tfrac{p}{100}"}</Tex>. A 20% discount multiplies by 0.8; a 5% rise by 1.05.
        </p>
      </Definition>
      <Slot id="pc-multiplier" />
      <p>
        Multipliers make it easy to go backwards. If the original times 0.8 gave the new price, the original is the new
        price divided by 0.8. This is a reverse percentage, and the usual mistake is to add the percentage back on.
      </p>
      <Slot id="pc-reverse" />

      <h2 className="text-h4">Compound growth</h2>
      <p>
        When a change repeats, each one acts on the result of the last. That is compounding, and with multipliers it
        is just a power.
      </p>
      <Example name="Interest on interest">
        <p>
          ₹10,000 earns 10% a year, added each year. After one year it is <Tex>{"10{,}000 \\times 1.1 = 11{,}000"}</Tex>.
          The second year&apos;s 10% is of ₹11,000, so it adds ₹1,100, not ₹1,000. After n years:
        </p>
        <TexBlock>{"10{,}000 \\times 1.1^{n}"}</TexBlock>
      </Example>
      <Definition term="Compound growth">
        <p>
          Growth of p% each period for n periods multiplies the starting amount by <Tex>{"\\left(1 + \\tfrac{p}{100}\\right)^{n}"}</Tex>.
        </p>
      </Definition>
      <Interactive name="Compound growth">
        <p className="text-body text-ink-secondary">
          Choose a yearly change and a number of years, and compare compounding with the same amount added each year.
        </p>
        <CompoundGrowth />
      </Interactive>
      <Slot id="pc-compound" />
      <Picture>
        <p>
          Compounding is why small rates matter so much. 4 times a year for 5 years is <Tex>{"4^{5} = 1024"}</Tex>,
          three orders of magnitude, and a 1% gain each day becomes <Tex>{"1.01^{365} \\approx 38"}</Tex> times in a
          year. Repeated multiplication is the subject of exponents and logarithms in Maths 5, which make questions such
          as &ldquo;how long until it doubles?&rdquo; easy to answer.
        </p>
      </Picture>
      <p>
        Python computes all of this directly, and has a format for showing percentages. In an f-string,{" "}
        <Code>.1%</Code> multiplies by 100, adds a per cent sign and keeps 1 decimal place.
      </p>
      <Slot id="pc-python" />

      <h2 className="text-h4">What this opens</h2>
      <p>
        That completes Maths 2. You can now move between fractions, decimals, ratios and percentages, and reason about
        change and growth. Fractions turn into algebra in Maths 3, where the same rules work on letters, and
        percentages and ratios return in probability, which is fractions of certainty.
      </p>
    </>
  );
}

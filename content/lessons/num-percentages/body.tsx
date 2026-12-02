import { Definition, Example, Gap, Picture, Table } from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { Question } from "@/components/lesson/question";
import { Tex, TexBlock } from "@/components/maths/tex";

/** Maths 2, lesson 5: percentages, percentage change, multipliers and compound growth. */
export default function Body() {
  return (
    <>
      <p>Last time, you shared amounts in a ratio. Once more:</p>
      <Question id="pc-recall" hints={["How many parts are there?", "Find one part, then the smaller share."]}>
        <p>
          ₹2,400 is shared in the ratio <Tex>{"3 : 5"}</Tex>. How many rupees is the smaller share?
        </p>
      </Question>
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
      <Question id="pc-to-fraction" hints={["35% is 35 over 100.", "Simplify by the gcd."]}>
        <p>Write 35% as a fraction in simplest form.</p>
      </Question>
      <Question id="pc-left" hints={["Add 3/8 and 1/4 to find what is spent.", "Take it from 1, then multiply by 100."]}>
        <p>
          A team spends <Tex>{"\\tfrac{3}{8}"}</Tex> of its compute budget on training and <Tex>{"\\tfrac{1}{4}"}</Tex>{" "}
          on evaluation. What percentage of the budget is left?
        </p>
      </Question>
      <Question id="pc-sixth" hints={["Work out 100 ÷ 6.", "Does it stop or recur? Round to 1 decimal place."]}>
        <p>
          Write <Tex>{"\\tfrac{1}{6}"}</Tex> as a percentage, to 1 decimal place.
        </p>
      </Question>
      <p>
        A percentage <em>of</em> an amount is the fraction times the amount. In your head, build it from 10% (divide by
        10) and 1% (divide by 100).
      </p>
      <Question id="pc-of" hints={["10% of 2,450 is 245.", "18% is 10% plus 8%."]}>
        <p>What is 18% of 2,450?</p>
      </Question>

      <h2 className="text-h4">Percentage change</h2>
      <p>
        How big is a change? The same rise of 10 means a lot on 20 and little on 2,000. A percentage change measures the
        change against where it started.
      </p>
      <Definition term="Percentage change">
        <TexBlock>{"\\text{percentage change} = \\frac{\\text{new} - \\text{old}}{\\text{old}} \\times 100"}</TexBlock>
        <p>A positive answer is an increase and a negative one a decrease. Always divide by the old value.</p>
      </Definition>
      <Question id="pc-change" hints={["Find the fall first.", "Divide by the starting loss."]}>
        <p>A model&apos;s loss falls from 2.5 to 2.1. What is the percentage decrease?</p>
      </Question>
      <Gap>
        <p>
          When the quantity is itself a percentage, &ldquo;up 12%&rdquo; is ambiguous. The plain difference between two
          percentages is measured in <em>percentage points</em>; the change relative to the start is in per cent. Say
          which you mean, and be suspicious of anyone who does not.
        </p>
      </Gap>
      <Question id="pc-points" hints={["Subtract for percentage points.", "Divide that by the starting value for per cent."]}>
        <p>A model&apos;s accuracy rises from 80% to 92%. Which statement is right?</p>
      </Question>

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
      <Question id="pc-multiplier" hints={["The multiplier for an 8% rise is 1.08."]}>
        <p>A cloud plan costs ₹1,250 a month and the price rises by 8%. What is the new price, in rupees?</p>
      </Question>
      <p>
        Multipliers make it easy to go backwards. If the original times 0.8 gave the new price, the original is the new
        price divided by 0.8. This is a reverse percentage, and the usual mistake is to add the percentage back on.
      </p>
      <Question id="pc-reverse" hints={["What is the multiplier for a 20% discount?", "Divide by it to undo it."]}>
        <p>After a 20% discount, a laptop costs ₹56,000. What was its price before the discount, in rupees?</p>
      </Question>
      <Question id="pc-up-down" hints={["Write each change as a multiplier.", "Multiply the two multipliers."]}>
        <p>A share price rises by 10% one day and falls by 10% the next. Where does it end?</p>
      </Question>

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
      <Question id="pc-compound" hints={["The multiplier for one year is 1.08.", "Use it three times: 1.08³."]}>
        <p>
          ₹10,000 is put in a deposit paying 8% a year, compounded each year. What is it worth after 3 years, to the
          nearest rupee?
        </p>
      </Question>
      <Question id="pc-times-four" hints={["Multiplying by 4 is multiplying by 1 + something.", "What percentage is that something?"]}>
        <p>
          The compute used to train frontier models has grown about 4 times each year. What percentage increase per
          year is that?
        </p>
      </Question>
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
      <Question id="pc-python" hints={["10,000 × 1.08³ is the compound total.", "0.375 × 100 is 37.5."]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">What this opens</h2>
      <p>
        That completes Maths 2. You can now move between fractions, decimals, ratios and percentages, and reason about
        change and growth. Fractions turn into algebra in Maths 3, where the same rules work on letters, and
        percentages and ratios return in probability, which is fractions of certainty.
      </p>
    </>
  );
}

import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { SimpsonsParadox } from "@/components/viz/lazy";

/** Statistics, lesson 9: randomised experiments and A/B tests, and confounding. */
export default function Body() {
  return (
    <>
      <p>
        Every method so far analysed data as they came. Data that are only observed show which things go together:
        people who take a vitamin are healthier, users who open the new menu buy more. Whether the vitamin or the menu{" "}
        <em>causes</em> anything is a different question, and the surest way to answer it is to make the change
        yourself, at random.
      </p>

      <h2 className="text-h4">Randomised experiments</h2>
      <Definition term="Potential outcomes">
        <p>
          Each unit <Tex>{"i"}</Tex>, a patient or a user, has two <em>potential outcomes</em>: <Tex>{"Y_i(1)"}</Tex> if
          treated and <Tex>{"Y_i(0)"}</Tex> if not. The effect on that unit is <Tex>{"Y_i(1) - Y_i(0)"}</Tex>, and the{" "}
          <em>average treatment effect</em> over <Tex>{"N"}</Tex> units is
        </p>
        <TexBlock>{"\\tau = \\frac{1}{N}\\sum_{i=1}^{N}\\big(Y_i(1) - Y_i(0)\\big)."}</TexBlock>
        <p>
          Only one of the two outcomes is ever seen for each unit, the one for the arm it was in, so no unit&apos;s
          effect can be observed. An average effect can still be estimated.
        </p>
      </Definition>
      <Principle name="Randomisation">
        <p>
          Choose which units are treated at random, say <Tex>{"m"}</Tex> of the <Tex>{"N"}</Tex> with every choice
          equally likely. Then the treated units are a random sample of all of them, and so are the rest, so the treated
          group&apos;s mean outcome estimates the average of <Tex>{"Y_i(1)"}</Tex> over everyone without bias, and the
          control group&apos;s the average of <Tex>{"Y_i(0)"}</Tex>. The difference in means is unbiased for{" "}
          <Tex>{"\\tau"}</Tex>. A coin decides who is treated, so nothing about the units, measured or not, can be
          behind the choice; the proof is the question at the end of the lesson.
        </p>
      </Principle>
      <Definition term="A/B test">
        <p>
          An <em>A/B test</em> is a randomised experiment on users: each is sent at random to version A or version B of
          a product, and a metric chosen in advance, such as the share who buy, is compared with a two-sample test. For
          conversion rates <Tex>{"\\hat p_A"}</Tex> and <Tex>{"\\hat p_B"}</Tex> from groups of <Tex>{"n_A"}</Tex> and{" "}
          <Tex>{"n_B"}</Tex> users, the difference has standard error
        </p>
        <TexBlock>{"\\sqrt{\\frac{\\hat p_A(1 - \\hat p_A)}{n_A} + \\frac{\\hat p_B(1 - \\hat p_B)}{n_B}}."}</TexBlock>
      </Definition>
      <Example name="A new checkout page">
        <p>
          Of 1000 users sent to the old page, 100 buy; of 1000 sent to the new one, 130 do. The difference is 0.03, with
          standard error <Tex>{"\\sqrt{0.1 \\times 0.9/1000 + 0.13 \\times 0.87/1000} \\approx 0.0143"}</Tex>, so{" "}
          <Tex>{"z \\approx 2.11"}</Tex> and the two-sided p-value is about 0.035. Because the users were split at
          random, the new page caused the rise, up to that chance of a fluke.
        </p>
      </Example>
      <Principle name="Sample size">
        <p>
          To find a difference <Tex>{"\\delta"}</Tex> in means with a two-sided test at level <Tex>{"\\alpha"}</Tex> and
          power <Tex>{"1 - \\beta"}</Tex>, each of two equal groups needs about
        </p>
        <TexBlock>{"n = \\frac{(z_{1-\\alpha/2} + z_{1-\\beta})^2\\,(\\sigma_A^2 + \\sigma_B^2)}{\\delta^2}"}</TexBlock>
        <p>
          units, with <Tex>{"\\sigma^2 = p(1 - p)"}</Tex> for a rate. At the 5 per cent level and 80 per cent power,{" "}
          <Tex>{"(1.96 + 0.842)^2 \\approx 7.85"}</Tex>. Lifting a 10 per cent rate to 11 per cent needs about{" "}
          <Tex>{"7.85 \\times (0.09 + 0.0979)/0.01^2 \\approx 14{,}800"}</Tex> users in each group, and half the lift
          needs four times as many: small effects are expensive.
        </p>
      </Principle>
      <Principle name="Fix the stopping rule">
        <p>
          A test&apos;s level holds for one look at a sample size fixed in advance. Look at a running test after every
          batch and stop at the first p-value below 0.05, and each look is another chance of a false positive: with five
          equally spaced looks at two identical versions, about 14 per cent of tests declare a winner, not 5. Fix the
          sample size and the analysis before starting, or plan the looks and give each a stricter level: by the union
          bound, testing each of <Tex>{"k"}</Tex> looks at <Tex>{"\\alpha/k"}</Tex> keeps the chance of any false
          positive at most <Tex>{"\\alpha"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          One test, many metrics, many slices of users: every extra comparison is another chance of a fluke. Name the
          one metric that decides the test before it starts, and treat a win found by searching through devices,
          countries or days as a lead for the next experiment, not a result.
        </p>
      </Gap>
      <Check>
        <p>
          A test sends 400 users to each version, and 20 per cent buy on one against 25 per cent on the other. Is the
          difference significant at the 5 per cent level?
        </p>
        <Answer>
          <p>
            The standard error is <Tex>{"\\sqrt{0.2 \\times 0.8/400 + 0.25 \\times 0.75/400} \\approx 0.0295"}</Tex>, so{" "}
            <Tex>{"z \\approx 0.05/0.0295 \\approx 1.70"}</Tex>, short of 1.96: not significant. Finding a lift that
            size with 80 per cent power would need about 1100 users in each group.
          </p>
        </Answer>
      </Check>
      <Slot id="ex-ab" />

      <h2 className="text-h4">Confounding</h2>
      <Definition term="Confounder">
        <p>
          A <em>confounder</em> is a variable that affects both who gets the treatment and the outcome. It makes the two
          go together even when the treatment does nothing, or hides an effect that is there. Hot weather sells ice
          cream and sends people swimming, so ice cream sales and drownings rise together, and neither causes the other.
        </p>
      </Definition>
      <Principle name="Correlation is not causation">
        <p>
          When <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are associated in observed data, <Tex>{"X"}</Tex> may cause{" "}
          <Tex>{"Y"}</Tex>; or <Tex>{"Y"}</Tex> may cause <Tex>{"X"}</Tex>; or a confounder may drive both; or the data
          may have been selected on something both affect; or, among many associations searched, it may be chance.
          Randomising <Tex>{"X"}</Tex> rules out all but the first and the last, and the test controls the last.
        </p>
      </Principle>
      <Example name="Kidney stones">
        <p>A study of two treatments for kidney stones found these recoveries:</p>
        <Table
          label="Recoveries by treatment and stone size"
          columns={["Treatment", "Small stones", "Large stones", "All"]}
          rows={[
            ["A", "81 of 87 (93%)", "192 of 263 (73%)", "273 of 350 (78%)"],
            ["B", "234 of 270 (87%)", "55 of 80 (69%)", "289 of 350 (83%)"],
          ]}
        />
        <p>
          A does better on small stones and on large ones, yet worse overall. This is <em>Simpson&apos;s paradox</em>,
          and stone size is the confounder: doctors gave A, open surgery, mostly to large stones, which recover less
          often whatever is done. Each overall rate averages the two groups&apos; rates, weighted by how many of that
          treatment&apos;s patients were in each, and A&apos;s weights lean on the hard group.
        </p>
      </Example>
      <Principle name="Adjusting for a confounder">
        <p>
          Compare within each level <Tex>{"z"}</Tex> of the confounder, then average with the same weights for both
          treatments, the shares of the whole population:
        </p>
        <TexBlock>
          {"\\sum_z P(z)\\,\\big(P(\\text{recover} \\mid A, z) - P(\\text{recover} \\mid B, z)\\big)."}
        </TexBlock>
        <p>
          With the 357 small and 343 large stones of all 700 patients as weights, A recovers about 83 per cent and B
          about 78. A regression of the outcome on the treatment and the confounder does the same job under a linear
          model. But adjustment can only use confounders that were measured; randomisation balances every one, measured
          or not, which is why an experiment is worth more than any amount of adjusted observation.
        </p>
      </Principle>
      <Gap>
        <p>
          Do not adjust for everything in sight. Comparing within levels of something the treatment itself changes, or
          of something both the treatment and the outcome affect, can create a difference where there was none: among
          patients in hospital, two unrelated illnesses look linked, because having either one is a reason to be there.
        </p>
      </Gap>
      <Interactive name="Simpson's paradox">
        <p className="text-body text-ink-secondary">
          Slide how many of one arm&apos;s units fall in the harder group. The rates within each group never move, and
          neither does the comparison standardised to an even mix of the groups, but the overall rates swing, and turn
          round once the better arm takes enough of the hard cases.
        </p>
        <SimpsonsParadox />
      </Interactive>
      <Check>
        <p>
          Of the 200 mild cases at the first hospital, 190 survive, and of its 300 severe ones, 180. The second hospital
          sees 450 mild cases, with 405 surviving, and 50 severe, with 25. Which hospital has the higher survival rate
          overall, and which does better with each kind of case?
        </p>
        <Answer>
          <p>
            Overall the second, 430 of 500 (86 per cent) against 370 of 500 (74 per cent). But the first does better
            with mild cases, 95 per cent against 90, and with severe ones, 60 per cent against 50: it simply sees far
            more severe cases.
          </p>
        </Answer>
      </Check>
      <Slot id="ex-confounding" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ex-prove" />

      <Next>
        <NextLesson id="opt-convexity">
          Maximum likelihood and least squares both choose the point that makes a function largest or smallest.
          Optimisation studies such problems in their own right, beginning with convexity, which says when a local
          minimum can be trusted to be the global one.
        </NextLesson>
        <p>
          <strong className="font-medium">Experiments at scale.</strong> Products are built by running thousands of A/B
          tests a year, with sequential designs that allow planned looks, and with methods that use data from before the
          test to cut its variance and its sample size.
        </p>
        <p>
          <strong className="font-medium">Evaluating models.</strong> Comparing two language models on a benchmark is an
          experiment: the same questions to each, a paired test, an interval for the difference, and care not to tune on
          the test set until a fluke looks like progress.
        </p>
        <p>
          <strong className="font-medium">Causal inference.</strong> When an experiment is impossible, causal graphs say
          which variables to adjust for and which to leave alone, and natural experiments find randomness that the world
          supplied.
        </p>
      </Next>
    </>
  );
}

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
import { Tex, TexBlock } from "@/components/maths/tex";
import { MixtureSplit } from "@/components/viz/lazy";

/** Probability, lesson 6: E[X | Y] as a random variable, the tower property, random sums and the law of total variance. */
export default function Body() {
  return (
    <>
      <p>
        Knowing <Tex>{"Y"}</Tex> changes the law of <Tex>{"X"}</Tex>, and so changes the best guess for <Tex>{"X"}</Tex>
        . That guess, the mean of the conditional law, depends on the value <Tex>{"Y"}</Tex> takes, so it is itself a
        random variable. Averaging it over <Tex>{"Y"}</Tex> gives back the plain mean, which lets a hard expectation be
        found in two easy stages.
      </p>

      <h2 className="text-h4">Conditional expectation</h2>
      <Definition term="Conditional expectation given a value">
        <p>
          <Tex>{"E[X \\mid Y = y]"}</Tex> is the mean of the conditional law of <Tex>{"X"}</Tex> given{" "}
          <Tex>{"Y = y"}</Tex>: <Tex>{"\\sum_x x\\, p_{X \\mid Y}(x \\mid y)"}</Tex>, or{" "}
          <Tex>{"\\int x\\, f_{X \\mid Y}(x \\mid y)\\, dx"}</Tex> with densities.
        </p>
      </Definition>
      <Definition term="Conditional expectation as a random variable">
        <p>
          Write <Tex>{"g(y) = E[X \\mid Y = y]"}</Tex>. Then <Tex>{"E[X \\mid Y]"}</Tex> is the random variable{" "}
          <Tex>{"g(Y)"}</Tex>: once the value of <Tex>{"Y"}</Tex> is known, it is the mean of <Tex>{"X"}</Tex> given
          that value. It is a function of <Tex>{"Y"}</Tex>, not of <Tex>{"X"}</Tex>.
        </p>
      </Definition>
      <Example name="The first die given the total">
        <p>
          Two dice show <Tex>{"D_1"}</Tex> and <Tex>{"D_2"}</Tex>, with total <Tex>{"S"}</Tex>. Given{" "}
          <Tex>{"S = s"}</Tex>, the two dice are interchangeable, so they have the same conditional mean, and the two
          means add up to <Tex>{"E[S \\mid S = s] = s"}</Tex>. So <Tex>{"E[D_1 \\mid S = s] = s/2"}</Tex>, and{" "}
          <Tex>{"E[D_1 \\mid S] = S/2"}</Tex>: a random variable, from 1 to 6 in steps of a half.
        </p>
      </Example>
      <Principle name="Rules for conditional expectation">
        <p>
          It is linear, <Tex>{"E[aX + bZ \\mid Y] = aE[X \\mid Y] + bE[Z \\mid Y]"}</Tex>. What is known can be taken
          out: <Tex>{"E[h(Y)\\, X \\mid Y] = h(Y)\\, E[X \\mid Y]"}</Tex>, since given <Tex>{"Y = y"}</Tex> the factor{" "}
          <Tex>{"h(y)"}</Tex> is a constant. And if <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are independent,{" "}
          <Tex>{"E[X \\mid Y] = E[X]"}</Tex>, as the conditional law is the marginal.
        </p>
      </Principle>
      <Gap>
        <p>
          <Tex>{"E[X \\mid Y]"}</Tex> is not a number but a function of <Tex>{"Y"}</Tex>. An answer such as{" "}
          <Tex>{"E[D_1 \\mid S] = 3.5"}</Tex> has averaged over <Tex>{"S"}</Tex> too soon.
        </p>
      </Gap>
      <Check>
        <p>
          A fair die shows <Tex>{"X"}</Tex>, and <Tex>{"Y"}</Tex> is 1 if <Tex>{"X"}</Tex> is even and 0 if it is odd.
          Write <Tex>{"E[X \\mid Y]"}</Tex> as a formula in <Tex>{"Y"}</Tex>.
        </p>
        <Answer>
          <p>
            Given <Tex>{"Y = 1"}</Tex>, <Tex>{"X"}</Tex> is 2, 4 or 6, with mean 4; given <Tex>{"Y = 0"}</Tex>, it is 1,
            3 or 5, with mean 3. So <Tex>{"E[X \\mid Y] = 3 + Y"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pce-conditional" />

      <h2 className="text-h4">The tower property</h2>
      <Theorem name="The tower property">
        <p>
          <Tex>{"E\\big[E[X \\mid Y]\\big] = E[X]"}</Tex>: averaging the conditional means over <Tex>{"Y"}</Tex> gives
          the plain mean.
        </p>
      </Theorem>
      <Proof>
        <p>
          For mass functions,{" "}
          <Tex>
            {
              "E[g(Y)] = \\sum_y \\Big(\\sum_x x\\, \\frac{p(x, y)}{p_Y(y)}\\Big) p_Y(y) = \\sum_y \\sum_x x\\, p(x, y) = E[X]"
            }
          </Tex>
          , where <Tex>{"g(y) = E[X \\mid Y = y]"}</Tex>; with densities the same lines hold with integrals.
        </p>
      </Proof>
      <Example name="Hatching eggs">
        <p>
          A hen lays <Tex>{"N \\sim \\text{Poisson}(\\lambda)"}</Tex> eggs, and each hatches with chance{" "}
          <Tex>{"p"}</Tex>, independently. Given <Tex>{"N = n"}</Tex>, the chicks are{" "}
          <Tex>{"\\text{Binomial}(n, p)"}</Tex>, with mean <Tex>{"np"}</Tex>. So{" "}
          <Tex>{"E[\\text{chicks} \\mid N] = Np"}</Tex>, and the tower gives{" "}
          <Tex>{"E[\\text{chicks}] = E[Np] = \\lambda p"}</Tex>, with no need for the law of the chicks.
        </p>
      </Example>
      <Theorem name="Sums of a random number of terms">
        <p>
          Let <Tex>{"X_1, X_2, \\dots"}</Tex> each have mean <Tex>{"\\mu"}</Tex>, and let <Tex>{"N"}</Tex>, a whole
          number, be independent of them. Then <Tex>{"S = X_1 + \\dots + X_N"}</Tex> has{" "}
          <Tex>{"E[S] = E[N]\\, \\mu"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Given <Tex>{"N = n"}</Tex>, <Tex>{"S"}</Tex> is the sum of <Tex>{"n"}</Tex> terms whose law is unchanged, as
          they are independent of <Tex>{"N"}</Tex>, so <Tex>{"E[S \\mid N = n] = n\\mu"}</Tex> by linearity. So{" "}
          <Tex>{"E[S \\mid N] = N\\mu"}</Tex>, and by the tower property <Tex>{"E[S] = E[N\\mu] = E[N]\\mu"}</Tex>.
        </p>
      </Proof>
      <Theorem name="The best predictor">
        <p>
          Among all functions <Tex>{"h"}</Tex>, the mean squared error <Tex>{"E[(X - h(Y))^2]"}</Tex> is smallest for{" "}
          <Tex>{"h(Y) = E[X \\mid Y]"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"g(Y) = E[X \\mid Y]"}</Tex> and <Tex>{"X - h(Y) = (X - g(Y)) + (g(Y) - h(Y))"}</Tex>. Squaring
          and taking expectations,
        </p>
        <TexBlock>{"E[(X - h(Y))^2] = E[(X - g(Y))^2] + 2E[(X - g(Y))(g(Y) - h(Y))] + E[(g(Y) - h(Y))^2]."}</TexBlock>
        <p>
          Given <Tex>{"Y"}</Tex>, the factor <Tex>{"g(Y) - h(Y)"}</Tex> is known and comes out, leaving{" "}
          <Tex>{"E[X - g(Y) \\mid Y] = 0"}</Tex>, so by the tower property the middle term is 0. The last term is at
          least 0, and is 0 when <Tex>{"h = g"}</Tex>.
        </p>
      </Proof>
      <Check>
        <p>
          A fair die is thrown, and a fair coin is then tossed as many times as the die shows. What is the expected
          number of heads?
        </p>
        <Answer>
          <p>
            Given the die shows <Tex>{"k"}</Tex>, the heads have mean <Tex>{"k/2"}</Tex>. By the tower property the
            expected number is <Tex>{"E[K/2] = 3.5/2 = 1.75"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pce-tower" />

      <h2 className="text-h4">The law of total variance</h2>
      <Principle name="The law of total variance">
        <p>
          <Tex>
            {
              "\\operatorname{Var} X = E\\big[\\operatorname{Var}(X \\mid Y)\\big] + \\operatorname{Var}\\big(E[X \\mid Y]\\big)"
            }
          </Tex>
          , where <Tex>{"\\operatorname{Var}(X \\mid Y)"}</Tex> is the variance of the conditional law, a function of{" "}
          <Tex>{"Y"}</Tex> like <Tex>{"E[X \\mid Y]"}</Tex>. The first term is the average spread within each group of
          equal <Tex>{"Y"}</Tex>, the second the spread of the group means between them. You will prove it below.
        </p>
      </Principle>
      <Example name="Two machines">
        <p>
          Bolts come from machine A with chance <Tex>{"\\tfrac12"}</Tex>, with mean length 10 mm and standard deviation
          0.1 mm, and otherwise from B, with mean 10.4 mm and the same spread. Within a machine the variance is 0.01;
          the machine means 10 and 10.4 sit 0.2 either side of 10.2, so between them the variance is 0.04. The total,
          0.05, is mostly the machines&apos; disagreement, which no tuning of the spread will fix.
        </p>
      </Example>
      <Principle name="The variance of a random sum">
        <p>
          With <Tex>{"S = X_1 + \\dots + X_N"}</Tex> as before and each <Tex>{"X_i"}</Tex> independent with variance{" "}
          <Tex>{"\\sigma^2"}</Tex>, <Tex>{"\\operatorname{Var}(S \\mid N) = N\\sigma^2"}</Tex> and{" "}
          <Tex>{"E[S \\mid N] = N\\mu"}</Tex>, so the law of total variance gives{" "}
          <Tex>{"\\operatorname{Var} S = E[N]\\sigma^2 + \\mu^2 \\operatorname{Var} N"}</Tex>.
        </p>
      </Principle>
      <Interactive name="Mixture split">
        <p className="text-body text-ink-secondary">
          A bag holds two dice, and one is picked at random and thrown. Change the dice and the chance of picking the
          first, and watch the variance of the throw split into the spread within each die and the spread between their
          means.
        </p>
        <MixtureSplit />
      </Interactive>
      <Check>
        <p>
          With chance <Tex>{"\\tfrac12"}</Tex>, <Tex>{"W \\sim N(0, 1)"}</Tex>, and otherwise{" "}
          <Tex>{"W \\sim N(4, 1)"}</Tex>. What is <Tex>{"\\operatorname{Var} W"}</Tex>?
        </p>
        <Answer>
          <p>
            Within either group the variance is 1. The group means 0 and 4 sit 2 either side of 2, so between them the
            variance is 4. The total is <Tex>{"1 + 4 = 5"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pce-variance" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="pce-prove" />

      <Next>
        <NextLesson id="prob-transformations">
          The law of a function of a random variable, by its CDF or by a change of variables; the law of a sum of
          independent variables by convolution; and moment generating functions, which turn sums into products.
        </NextLesson>
        <p>
          <strong className="font-medium">Gaussian conditioning.</strong> For jointly normal variables,{" "}
          <Tex>{"E[X \\mid Y]"}</Tex> is a straight line in <Tex>{"Y"}</Tex>, the regression line, and{" "}
          <Tex>{"\\operatorname{Var}(X \\mid Y)"}</Tex> does not depend on <Tex>{"Y"}</Tex> at all.
        </p>
        <p>
          <strong className="font-medium">Machine learning.</strong> A model trained on squared error learns an estimate
          of <Tex>{"E[\\text{label} \\mid \\text{input}]"}</Tex>, the best predictor, and the law of total variance
          splits its error into noise no model can remove and the part a better model could.
        </p>
      </Next>
    </>
  );
}

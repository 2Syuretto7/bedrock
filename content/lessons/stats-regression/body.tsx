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
import { RegressionFit } from "@/components/viz/lazy";

/** Statistics, lesson 7: linear regression as a statistical model, and inference for its slope. */
export default function Body() {
  return (
    <>
      <p>
        Least squares, met in linear algebra, fits a line through points without asking where the points came from.
        Statistics asks: suppose the points scatter at random about a true line. Then the fitted line is an estimate,
        with a sampling distribution, a standard error and tests, like every estimate so far.
      </p>

      <h2 className="text-h4">The model and its fit</h2>
      <Definition term="Simple linear regression">
        <p>
          The model says that at fixed inputs <Tex>{"x_1, \\dots, x_n"}</Tex>,
        </p>
        <TexBlock>{"Y_i = a + b x_i + \\varepsilon_i,"}</TexBlock>
        <p>
          where the errors <Tex>{"\\varepsilon_i"}</Tex> are independent with mean 0 and variance{" "}
          <Tex>{"\\sigma^2"}</Tex>, and often normal. The intercept <Tex>{"a"}</Tex>, slope <Tex>{"b"}</Tex> and{" "}
          <Tex>{"\\sigma"}</Tex> are unknown.
        </p>
      </Definition>
      <p>
        Write <Tex>{"S_{xx} = \\sum_i (x_i - \\bar x)^2"}</Tex> and{" "}
        <Tex>{"S_{xy} = \\sum_i (x_i - \\bar x)(y_i - \\bar y)"}</Tex>, and suppose the <Tex>{"x_i"}</Tex> are not all
        equal, so <Tex>{"S_{xx} > 0"}</Tex>.
      </p>
      <Theorem name="The least-squares line">
        <p>
          The sum of squared residuals <Tex>{"S(a, b) = \\sum_i (y_i - a - bx_i)^2"}</Tex> is smallest at
        </p>
        <TexBlock>{"\\hat b = \\frac{S_{xy}}{S_{xx}}, \\qquad \\hat a = \\bar y - \\hat b\\,\\bar x."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          For a fixed <Tex>{"b"}</Tex>, <Tex>{"S"}</Tex> is the sum of squared distances of the numbers{" "}
          <Tex>{"y_i - bx_i"}</Tex> from <Tex>{"a"}</Tex>, which is least when <Tex>{"a"}</Tex> is their mean,{" "}
          <Tex>{"\\bar y - b\\bar x"}</Tex>. Putting that in,{" "}
          <Tex>{"S = \\sum_i \\big((y_i - \\bar y) - b(x_i - \\bar x)\\big)^2 = S_{yy} - 2bS_{xy} + b^2 S_{xx}"}</Tex>,
          a quadratic in <Tex>{"b"}</Tex> with positive leading coefficient, least at <Tex>{"b = S_{xy}/S_{xx}"}</Tex>.
        </p>
      </Proof>
      <Principle name="Least squares is maximum likelihood">
        <p>
          With normal errors, the log-likelihood of <Tex>{"(a, b)"}</Tex> is{" "}
          <Tex>{"-\\frac n2\\log(2\\pi\\sigma^2) - S(a, b)/(2\\sigma^2)"}</Tex>, so for every <Tex>{"\\sigma"}</Tex> the
          likelihood is largest where <Tex>{"S"}</Tex> is smallest. The least-squares line is the maximum likelihood
          line.
        </p>
      </Principle>
      <Definition term="Fitted values, residuals and R²">
        <p>
          The fitted values are <Tex>{"\\hat y_i = \\hat a + \\hat b x_i"}</Tex> and the residuals{" "}
          <Tex>{"e_i = y_i - \\hat y_i"}</Tex>. With <Tex>{"\\text{SSE} = \\sum e_i^2"}</Tex> and{" "}
          <Tex>{"\\text{SST} = \\sum (y_i - \\bar y)^2"}</Tex>,
        </p>
        <TexBlock>{"R^2 = 1 - \\frac{\\text{SSE}}{\\text{SST}},"}</TexBlock>
        <p>
          the share of the variation in <Tex>{"y"}</Tex> that the line accounts for. In simple regression it is the
          squared correlation of <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>.
        </p>
      </Definition>
      <p>
        The two conditions that fixed the line, setting the derivatives in <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> to 0,
        say that the residuals add up to 0 and are uncorrelated with <Tex>{"x"}</Tex>: whatever straight-line pattern
        the data had, the line has taken.
      </p>
      <Example name="Five points">
        <p>
          For <Tex>{"x = 1, \\dots, 5"}</Tex> and <Tex>{"y = 2, 4, 5, 4, 5"}</Tex>: <Tex>{"\\bar x = 3"}</Tex>,{" "}
          <Tex>{"\\bar y = 4"}</Tex>, <Tex>{"S_{xx} = 10"}</Tex> and <Tex>{"S_{xy} = 6"}</Tex>, so{" "}
          <Tex>{"\\hat b = 0.6"}</Tex> and <Tex>{"\\hat a = 2.2"}</Tex>. The residuals are{" "}
          <Tex>{"-0.8, 0.6, 1, -0.6, -0.2"}</Tex>, with <Tex>{"\\text{SSE} = 2.4"}</Tex> against{" "}
          <Tex>{"\\text{SST} = 6"}</Tex>, so <Tex>{"R^2 = 0.6"}</Tex>.
        </p>
      </Example>
      <Principle name="Regression to the mean">
        <p>
          In standard units the fitted line says <Tex>{"(\\hat y - \\bar y)/s_y = r\\,(x - \\bar x)/s_x"}</Tex>, where{" "}
          <Tex>{"r"}</Tex> is the correlation. Unless <Tex>{"|r| = 1"}</Tex>, the prediction is fewer standard
          deviations from its mean than the input is from its own: tall parents have tall children, but less tall on
          average; the top scorers on one test score lower on the next. That is arithmetic, not a force.
        </p>
      </Principle>
      <Interactive name="A line and its residuals">
        <p className="text-body text-ink-secondary">
          Each dashed segment is a residual. Move the last point and watch the line swing towards it, and how R², the
          residual spread and the slope&apos;s standard error answer.
        </p>
        <RegressionFit />
      </Interactive>
      <Check>
        <p>Fit the least-squares line through the points (0, 1), (1, 3) and (2, 8).</p>
        <Answer>
          <p>
            <Tex>{"\\bar x = 1"}</Tex>, <Tex>{"\\bar y = 4"}</Tex>, <Tex>{"S_{xx} = 2"}</Tex> and{" "}
            <Tex>{"S_{xy} = (-1)(-3) + 0 + (1)(4) = 7"}</Tex>, so <Tex>{"\\hat b = 3.5"}</Tex> and{" "}
            <Tex>{"\\hat a = 4 - 3.5 = 0.5"}</Tex>: <Tex>{"\\hat y = 0.5 + 3.5x"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="rg-fit" />

      <h2 className="text-h4">Inference for the slope</h2>
      <Principle name="The slope's sampling distribution">
        <p>
          Under the model, <Tex>{"\\hat b"}</Tex> is unbiased with variance <Tex>{"\\sigma^2/S_{xx}"}</Tex>, and normal
          if the errors are. The proof is the question at the end of the lesson. Spreading the inputs out, which raises{" "}
          <Tex>{"S_{xx}"}</Tex>, pins the slope down as surely as collecting more points.
        </p>
      </Principle>
      <Definition term="Residual variance and the slope's standard error">
        <p>
          <Tex>{"\\sigma^2"}</Tex> is estimated by <Tex>{"s^2 = \\text{SSE}/(n - 2)"}</Tex>, dividing by{" "}
          <Tex>{"n - 2"}</Tex> because two parameters were fitted, just as the sample variance divides by{" "}
          <Tex>{"n - 1"}</Tex> after fitting one mean. Then{" "}
          <Tex>{"\\operatorname{SE}(\\hat b) = s/\\sqrt{S_{xx}}"}</Tex>.
        </p>
      </Definition>
      <Principle name="The t-test and interval for a slope">
        <p>
          With normal errors, <Tex>{"(\\hat b - b)/\\operatorname{SE}(\\hat b)"}</Tex> has a t law with{" "}
          <Tex>{"n - 2"}</Tex> degrees of freedom. So <Tex>{"T = \\hat b/\\operatorname{SE}(\\hat b)"}</Tex> tests{" "}
          <Tex>{"H_0: b = 0"}</Tex>, no linear relation, and{" "}
          <Tex>{"\\hat b \\pm t_{n-2,\\,0.975}\\operatorname{SE}(\\hat b)"}</Tex> is a 95 per cent interval for{" "}
          <Tex>{"b"}</Tex>.
        </p>
      </Principle>
      <Example name="Five points again">
        <p>
          <Tex>{"s^2 = 2.4/3 = 0.8"}</Tex>, so{" "}
          <Tex>{"\\operatorname{SE}(\\hat b) = \\sqrt{0.8/10} \\approx 0.283"}</Tex> and <Tex>{"T \\approx 2.12"}</Tex>.
          With 3 degrees of freedom the 5 per cent two-sided cut-off is 3.182, so five points cannot rule out a flat
          line; the 95 per cent interval is <Tex>{"0.6 \\pm 0.90"}</Tex>.
        </p>
      </Example>
      <Principle name="Assumptions to check">
        <p>
          Every one of these numbers leans on the model. Plot the residuals against the fitted values: a curve means the
          relation is not linear, and a funnel means the variance is not constant. Residuals that drift with time or
          order are not independent. Normality matters mostly for small samples. A point far from the others in{" "}
          <Tex>{"x"}</Tex> has leverage and can swing the line alone, as the slider shows.
        </p>
      </Principle>
      <Gap>
        <p>
          A slope fitted to observational data measures association, not effect: students who study more may differ in
          other ways that also raise their marks. And the line describes the range of <Tex>{"x"}</Tex> it was fitted on;
          predicting far outside it trusts linearity where no data tested it.
        </p>
      </Gap>
      <Check>
        <p>
          A slope estimate of 2.4 has standard error 0.8, from 12 points. Is it significant at the 5 per cent level,
          given <Tex>{"t_{10,\\,0.975} \\approx 2.228"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"T = 2.4/0.8 = 3"}</Tex> with <Tex>{"12 - 2 = 10"}</Tex> degrees of freedom, beyond 2.228, so yes.
          </p>
        </Answer>
      </Check>
      <Slot id="rg-inference" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="rg-prove" />

      <Next>
        <NextLesson id="stats-bayesian">
          Every method so far treated the parameter as fixed and the data as random. Bayesian inference treats the
          parameter as uncertain too, puts a prior on it, and updates it with the likelihood into a posterior.
        </NextLesson>
        <p>
          <strong className="font-medium">Linear models everywhere.</strong> A neural network&apos;s last layer is a
          regression on learnt features, and many regressions at once, with many inputs, are the matrix least squares of
          linear algebra with the same residual checks.
        </p>
        <p>
          <strong className="font-medium">Scaling laws.</strong> Fitting loss against the logarithm of model size is a
          regression, and its slope&apos;s interval says how far to trust an extrapolation to a model not yet trained.
        </p>
      </Next>
    </>
  );
}

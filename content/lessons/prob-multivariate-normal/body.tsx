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
import { GaussianEllipse } from "@/components/viz/lazy";

/** Probability, lesson 10: the multivariate normal, and its marginals and conditionals. */
export default function Body() {
  return (
    <>
      <p>
        Measurements rarely come alone: a height and a weight, the pixels of an image, the activations of a layer. The
        multivariate normal is the law that describes several such quantities at once, and it is the one law whose whole
        story is told by a mean and a covariance matrix. Linear algebra does the rest.
      </p>

      <h2 className="text-h4">The multivariate normal</h2>
      <Definition term="Multivariate normal">
        <p>
          Let <Tex>{"Z = (Z_1, \\dots, Z_k)"}</Tex> be independent standard normals, <Tex>{"A"}</Tex> a{" "}
          <Tex>{"d \\times k"}</Tex> matrix and <Tex>{"\\mu"}</Tex> a vector in <Tex>{"\\mathbb{R}^d"}</Tex>. Then{" "}
          <Tex>{"X = \\mu + AZ"}</Tex> is multivariate normal, or its coordinates are jointly normal. Its mean is{" "}
          <Tex>{"\\mu"}</Tex> and its covariance matrix, with entries{" "}
          <Tex>{"\\Sigma_{ij} = \\operatorname{Cov}(X_i, X_j)"}</Tex>, is <Tex>{"\\Sigma = AA^\\top"}</Tex>. Write{" "}
          <Tex>{"X \\sim N(\\mu, \\Sigma)"}</Tex>.
        </p>
      </Definition>
      <p>
        The covariance is <Tex>{"AA^\\top"}</Tex> because <Tex>{"E[(AZ)(AZ)^\\top] = A\\, E[ZZ^\\top]\\, A^\\top"}</Tex>{" "}
        and <Tex>{"E[ZZ^\\top] = I"}</Tex>, the standard normals being uncorrelated with variance 1. In two dimensions,
        with standard deviations <Tex>{"\\sigma_X, \\sigma_Y"}</Tex> and correlation <Tex>{"\\rho"}</Tex>,
      </p>
      <TexBlock>
        {
          "\\Sigma = \\begin{pmatrix} \\sigma_X^2 & \\rho\\sigma_X\\sigma_Y \\\\ \\rho\\sigma_X\\sigma_Y & \\sigma_Y^2 \\end{pmatrix}."
        }
      </TexBlock>
      <Theorem name="The density">
        <p>
          If <Tex>{"\\Sigma"}</Tex> is positive definite, <Tex>{"X \\sim N(\\mu, \\Sigma)"}</Tex> in{" "}
          <Tex>{"\\mathbb{R}^d"}</Tex> has density
        </p>
        <TexBlock>
          {
            "f(x) = \\frac{1}{(2\\pi)^{d/2} \\sqrt{\\det \\Sigma}} \\exp\\!\\Big(-\\tfrac12 (x - \\mu)^\\top \\Sigma^{-1} (x - \\mu)\\Big)."
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          Take <Tex>{"A"}</Tex> square and invertible with <Tex>{"AA^\\top = \\Sigma"}</Tex>, which a positive definite{" "}
          <Tex>{"\\Sigma"}</Tex> allows. <Tex>{"Z"}</Tex> has density <Tex>{"(2\\pi)^{-d/2} e^{-z^\\top z/2}"}</Tex>,
          the product of <Tex>{"d"}</Tex> standard normal densities. The map <Tex>{"z \\mapsto \\mu + Az"}</Tex> has
          inverse <Tex>{"z = A^{-1}(x - \\mu)"}</Tex>, whose Jacobian determinant is <Tex>{"1/\\det A"}</Tex>, so by the
          change of variables <Tex>{"f(x) = (2\\pi)^{-d/2} e^{-z^\\top z/2}/|\\det A|"}</Tex>. Here{" "}
          <Tex>
            {"z^\\top z = (x - \\mu)^\\top A^{-\\top} A^{-1} (x - \\mu) = (x - \\mu)^\\top \\Sigma^{-1} (x - \\mu)"}
          </Tex>{" "}
          and <Tex>{"|\\det A| = \\sqrt{\\det(AA^\\top)} = \\sqrt{\\det \\Sigma}"}</Tex>.
        </p>
      </Proof>
      <Theorem name="Linear maps keep it normal">
        <p>
          If <Tex>{"X \\sim N(\\mu, \\Sigma)"}</Tex>, <Tex>{"B"}</Tex> is a matrix and <Tex>{"c"}</Tex> a vector, then{" "}
          <Tex>{"BX + c \\sim N(B\\mu + c,\\ B\\Sigma B^\\top)"}</Tex>. In particular every combination{" "}
          <Tex>{"a^\\top X"}</Tex> is normal, with variance <Tex>{"a^\\top \\Sigma a"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"BX + c = (B\\mu + c) + (BA)Z"}</Tex>, which is again a vector plus a matrix times independent standard
          normals, and its covariance is <Tex>{"(BA)(BA)^\\top = B\\Sigma B^\\top"}</Tex>.
        </p>
      </Proof>
      <Theorem name="Uncorrelated means independent, for jointly normal variables">
        <p>
          If <Tex>{"(X, Y)"}</Tex> is bivariate normal and <Tex>{"\\operatorname{Cov}(X, Y) = 0"}</Tex>, then{" "}
          <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are independent.
        </p>
      </Theorem>
      <Proof>
        <p>
          With <Tex>{"\\rho = 0"}</Tex>, <Tex>{"\\Sigma"}</Tex> is diagonal, so <Tex>{"\\Sigma^{-1}"}</Tex> is too and
          the quadratic form is <Tex>{"(x - \\mu_X)^2/\\sigma_X^2 + (y - \\mu_Y)^2/\\sigma_Y^2"}</Tex>. The exponential
          of a sum is a product, and <Tex>{"\\sqrt{\\det \\Sigma} = \\sigma_X\\sigma_Y"}</Tex>, so the joint density is
          the product of the two normal densities: the definition of independence.
        </p>
      </Proof>
      <Principle name="The ellipses">
        <p>
          The density is constant where <Tex>{"(x - \\mu)^\\top \\Sigma^{-1} (x - \\mu) = k^2"}</Tex>. By the spectral
          theorem <Tex>{"\\Sigma = Q\\Lambda Q^\\top"}</Tex>, and in the coordinates of the orthonormal eigenvectors
          this is <Tex>{"\\sum_i u_i^2/\\lambda_i = k^2"}</Tex>: an ellipse, or an ellipsoid, whose axes point along the
          eigenvectors with half-lengths <Tex>{"k\\sqrt{\\lambda_i}"}</Tex>. The longest axis is the first principal
          component. In two dimensions the quadratic form is a sum of two squared standard normals, so the ellipse at{" "}
          <Tex>{"k"}</Tex> holds chance <Tex>{"1 - e^{-k^2/2}"}</Tex>: 0.39 at one, 0.86 at two.
        </p>
      </Principle>
      <Gap>
        <p>
          Two normal variables need not be jointly normal. Let <Tex>{"X"}</Tex> be standard normal and{" "}
          <Tex>{"Y = SX"}</Tex>, with <Tex>{"S = \\pm 1"}</Tex> a fair sign independent of <Tex>{"X"}</Tex>.{" "}
          <Tex>{"Y"}</Tex> is standard normal and <Tex>{"\\operatorname{Cov}(X, Y) = 0"}</Tex>, yet{" "}
          <Tex>{"|Y| = |X|"}</Tex>, so they are far from independent, and <Tex>{"X + Y"}</Tex> is not normal. The
          theorem above needs the pair to be jointly normal.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"(U, V)"}</Tex> is bivariate normal with both variances 1 and covariance 0.5. What is the variance of{" "}
          <Tex>{"U - V"}</Tex>, and why is <Tex>{"U - V"}</Tex> normal?
        </p>
        <Answer>
          <p>
            With <Tex>{"a = (1, -1)"}</Tex>, <Tex>{"a^\\top \\Sigma a = 1 + 1 - 2 \\cdot 0.5 = 1"}</Tex>. It is normal
            because it is a linear map of a multivariate normal.
          </p>
        </Answer>
      </Check>
      <Slot id="mn-normal" />

      <h2 className="text-h4">Marginals and conditionals</h2>
      <Principle name="Marginals">
        <p>
          Any group of coordinates of a multivariate normal is multivariate normal, with the matching part of{" "}
          <Tex>{"\\mu"}</Tex> and the matching block of <Tex>{"\\Sigma"}</Tex>: picking coordinates is a linear map. So
          each <Tex>{"X_i"}</Tex> is <Tex>{"N(\\mu_i, \\Sigma_{ii})"}</Tex>.
        </p>
      </Principle>
      <Theorem name="Conditioning in two dimensions">
        <p>
          If <Tex>{"(X, Y)"}</Tex> is bivariate normal, then given <Tex>{"Y = y"}</Tex>, <Tex>{"X"}</Tex> is normal with
        </p>
        <TexBlock>
          {
            "E[X \\mid Y = y] = \\mu_X + \\rho\\frac{\\sigma_X}{\\sigma_Y}(y - \\mu_Y), \\qquad \\operatorname{Var}(X \\mid Y = y) = \\sigma_X^2(1 - \\rho^2)."
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          Put <Tex>{"\\beta = \\rho\\sigma_X/\\sigma_Y"}</Tex> and <Tex>{"W = X - \\beta Y"}</Tex>. The pair{" "}
          <Tex>{"(W, Y)"}</Tex> is a linear map of <Tex>{"(X, Y)"}</Tex>, so it is jointly normal, and{" "}
          <Tex>{"\\operatorname{Cov}(W, Y) = \\rho\\sigma_X\\sigma_Y - \\beta\\sigma_Y^2 = 0"}</Tex>, so{" "}
          <Tex>{"W"}</Tex> is independent of <Tex>{"Y"}</Tex>. Given <Tex>{"Y = y"}</Tex>, then,{" "}
          <Tex>{"X = W + \\beta y"}</Tex> where <Tex>{"W"}</Tex> keeps its own law: normal, with mean{" "}
          <Tex>{"\\mu_X - \\beta\\mu_Y"}</Tex> and variance{" "}
          <Tex>{"\\sigma_X^2 - 2\\beta\\rho\\sigma_X\\sigma_Y + \\beta^2\\sigma_Y^2 = \\sigma_X^2(1 - \\rho^2)"}</Tex>.
          Adding <Tex>{"\\beta y"}</Tex> to the mean gives the result.
        </p>
      </Proof>
      <Principle name="The general formula">
        <p>
          Split <Tex>{"X"}</Tex> into blocks <Tex>{"X_A"}</Tex> and <Tex>{"X_B"}</Tex>, with <Tex>{"\\mu"}</Tex> and{" "}
          <Tex>{"\\Sigma"}</Tex> split to match. Given <Tex>{"X_B = b"}</Tex>, <Tex>{"X_A"}</Tex> is normal with mean{" "}
          <Tex>{"\\mu_A + \\Sigma_{AB}\\Sigma_{BB}^{-1}(b - \\mu_B)"}</Tex> and covariance{" "}
          <Tex>{"\\Sigma_{AA} - \\Sigma_{AB}\\Sigma_{BB}^{-1}\\Sigma_{BA}"}</Tex>. The two-dimensional theorem is the
          case where each block is one coordinate; the proof is the same, with{" "}
          <Tex>{"W = X_A - \\Sigma_{AB}\\Sigma_{BB}^{-1}X_B"}</Tex>.
        </p>
      </Principle>
      <Example name="Regression to the mean">
        <p>
          Fathers&apos; and sons&apos; heights are bivariate normal, each with mean 175 cm and standard deviation 7 cm,
          and <Tex>{"\\rho = 0.5"}</Tex>. A father of 189 cm is two standard deviations tall; his son&apos;s expected
          height is <Tex>{"175 + 0.5 \\cdot 14 = 182"}</Tex> cm, only one standard deviation up, with standard deviation{" "}
          <Tex>{"7\\sqrt{0.75} \\approx 6.1"}</Tex> cm. Nothing pulls the sons back; the father&apos;s height simply
          carries only part of the information.
        </p>
      </Example>
      <Principle name="The best predictor is a straight line">
        <p>
          <Tex>{"E[X \\mid Y] = \\mu_X + \\beta(Y - \\mu_Y)"}</Tex> is linear in <Tex>{"Y"}</Tex>: the regression line.
          So for jointly normal variables the best predictor of any shape is the best straight-line predictor, and its
          mean squared error is <Tex>{"E[\\operatorname{Var}(X \\mid Y)] = \\sigma_X^2(1 - \\rho^2)"}</Tex>: a share{" "}
          <Tex>{"\\rho^2"}</Tex> of the variance is explained by <Tex>{"Y"}</Tex>, the rest is not.
        </p>
      </Principle>
      <Interactive name="Gaussian ellipse">
        <p className="text-body text-ink-secondary">
          Set the two standard deviations and the correlation, then slide the level of <Tex>{"Y"}</Tex>. The square
          marks the conditional mean of <Tex>{"X"}</Tex>, on the dashed regression line, and the bar its conditional
          spread, which does not change as <Tex>{"y"}</Tex> moves.
        </p>
        <GaussianEllipse />
      </Interactive>
      <Gap>
        <p>
          The regression of <Tex>{"Y"}</Tex> on <Tex>{"X"}</Tex> has slope <Tex>{"\\rho\\sigma_Y/\\sigma_X"}</Tex>, not
          the reciprocal of <Tex>{"\\rho\\sigma_X/\\sigma_Y"}</Tex>: the two lines differ unless{" "}
          <Tex>{"|\\rho| = 1"}</Tex>. And the conditional variance is the same for every <Tex>{"y"}</Tex>, an unusual
          gift of the normal; for most laws it changes with what is seen.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"(U, V)"}</Tex> is bivariate normal with means 0, standard deviations 1 and correlation 0.8. Given{" "}
          <Tex>{"V = 1"}</Tex>, what are the mean and the standard deviation of <Tex>{"U"}</Tex>?
        </p>
        <Answer>
          <p>
            The mean is <Tex>{"0.8 \\cdot 1 = 0.8"}</Tex>, and the variance <Tex>{"1 - 0.64 = 0.36"}</Tex>, so the
            standard deviation is 0.6: knowing <Tex>{"V"}</Tex> narrows <Tex>{"U"}</Tex> from 1 to 0.6.
          </p>
        </Answer>
      </Check>
      <Slot id="mn-conditioning" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mn-prove" />

      <Next>
        <NextLesson id="prob-markov-chains">
          Markov chains, sequences that remember only their present state, stepped forward by a matrix of transition
          chances, and the stationary distributions they settle into.
        </NextLesson>
        <p>
          <strong className="font-medium">Gaussian processes.</strong> A Gaussian process is a multivariate normal on
          infinitely many coordinates, one for each input; prediction at a new input is exactly the block conditioning
          formula, with <Tex>{"\\Sigma_{AB}\\Sigma_{BB}^{-1}"}</Tex> weighting what was seen.
        </p>
        <p>
          <strong className="font-medium">Generative models.</strong> A diffusion model adds Gaussian noise to data step
          by step and learns to remove it, and a variational autoencoder draws its codes as{" "}
          <Tex>{"\\mu + \\sigma Z"}</Tex>; both lean on the linear-map rule for Gaussians at every step.
        </p>
      </Next>
    </>
  );
}

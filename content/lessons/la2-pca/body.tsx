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
import { PcaDirections } from "@/components/viz/lazy";

/** Linear algebra II, lesson 14: the covariance matrix and principal component analysis. */
export default function Body() {
  return (
    <>
      <p>
        Data usually comes as a table: <Tex>{"n"}</Tex> rows, one for each person, image or day, and <Tex>{"d"}</Tex>{" "}
        columns, one for each thing measured. Seen as <Tex>{"n"}</Tex> points in <Tex>{"\\mathbb{R}^d"}</Tex>, the table
        is a cloud, and the first question to ask of a cloud is which way it spreads. Principal component analysis
        answers with the tools of this whole module: symmetric matrices, quadratic forms, the SVD and the best
        approximation of low rank.
      </p>

      <h2 className="text-h4">The covariance matrix</h2>
      <Definition term="Centred data">
        <p>
          To <em>centre</em> the data, subtract from each column its mean. Row <Tex>{"i"}</Tex> of the centred{" "}
          <Tex>{"n \\times d"}</Tex> matrix <Tex>{"A"}</Tex> is then <Tex>{"x_i - \\bar{x}"}</Tex>, the point less the
          mean point, and every column of <Tex>{"A"}</Tex> adds to 0.
        </p>
      </Definition>
      <Definition term="The covariance matrix">
        <p>
          The covariance matrix of the data is the <Tex>{"d \\times d"}</Tex> matrix
        </p>
        <TexBlock>{"C = \\frac{A^\\mathsf{T}A}{n - 1}."}</TexBlock>
        <p>
          Its diagonal entry <Tex>{"C_{jj}"}</Tex> is the variance of measurement <Tex>{"j"}</Tex>: the squares of its
          centred values, added and divided by <Tex>{"n - 1"}</Tex>. Its entry <Tex>{"C_{jk}"}</Tex> is the covariance
          of measurements <Tex>{"j"}</Tex> and <Tex>{"k"}</Tex>, positive when they tend to rise together and negative
          when one tends to fall as the other rises. Dividing by <Tex>{"n - 1"}</Tex> rather than <Tex>{"n"}</Tex> is
          the usual choice for a sample; the directions found below are the same either way.
        </p>
      </Definition>
      <Theorem name="Variance along a direction">
        <p>
          For a unit vector <Tex>{"u"}</Tex>, the projections of the centred points onto <Tex>{"u"}</Tex> are the
          entries of <Tex>{"Au"}</Tex>. Their mean is 0 and their variance is <Tex>{"u^\\mathsf{T}Cu"}</Tex>. So{" "}
          <Tex>{"C"}</Tex> is symmetric and positive semidefinite.
        </p>
      </Theorem>
      <Proof>
        <p>
          Entry <Tex>{"i"}</Tex> of <Tex>{"Au"}</Tex> is <Tex>{"(x_i - \\bar{x}) \\cdot u"}</Tex>, the coordinate of the
          centred point along <Tex>{"u"}</Tex>. These add to the sum of the rows of <Tex>{"A"}</Tex>, dotted with{" "}
          <Tex>{"u"}</Tex>, which is 0 since every column adds to 0; so their mean is 0. Their variance is the sum of
          their squares over <Tex>{"n - 1"}</Tex>:
        </p>
        <TexBlock>
          {"\\frac{\\|Au\\|^2}{n - 1} = \\frac{u^\\mathsf{T}A^\\mathsf{T}Au}{n - 1} = u^\\mathsf{T}Cu."}
        </TexBlock>
        <p>
          <Tex>{"C^\\mathsf{T} = (A^\\mathsf{T}A)^\\mathsf{T}/(n - 1) = C"}</Tex>, and <Tex>{"u^\\mathsf{T}Cu"}</Tex> is
          a sum of squares over a positive number, never negative.
        </p>
      </Proof>
      <Example name="Three points">
        <p>
          The points <Tex>{"(1, 2), (3, 3), (5, 7)"}</Tex> have mean <Tex>{"(3, 4)"}</Tex>. Centred, they are{" "}
          <Tex>{"(-2, -2), (0, -1), (2, 3)"}</Tex>, and with <Tex>{"n - 1 = 2"}</Tex>,
        </p>
        <TexBlock>
          {
            "C = \\frac{1}{2}\\begin{pmatrix} 4 + 0 + 4 & 4 + 0 + 6 \\\\ 4 + 0 + 6 & 4 + 1 + 9 \\end{pmatrix} = \\begin{pmatrix} 4 & 5 \\\\ 5 & 7 \\end{pmatrix}."
          }
        </TexBlock>
        <p>
          The covariance 5 is positive: the second measurement rises with the first. Along{" "}
          <Tex>{"u = \\tfrac{1}{\\sqrt{2}}(1, 1)"}</Tex> the variance is{" "}
          <Tex>{"u^\\mathsf{T}Cu = \\tfrac{1}{2}(4 + 10 + 7) = 10.5"}</Tex>, against 4 and 7 along the axes.
        </p>
      </Example>
      <Gap>
        <p>
          Centre first. <Tex>{"A^\\mathsf{T}A"}</Tex> of data that is not centred mixes in the mean, and its top
          eigenvector points roughly at the mean point, not along the spread. And variances depend on units: measuring a
          length in centimetres rather than metres multiplies its variance by 10,000, so data whose columns are in
          different units is usually standardised first, each centred column divided by its standard deviation.
        </p>
      </Gap>
      <Check>
        <p>
          Find the covariance matrix of the points <Tex>{"(2, 0),\\ (0, 2),\\ (4, 4)"}</Tex>, and the variance of their
          projections onto the line through their mean along <Tex>{"(1, 1)"}</Tex>.
        </p>
        <Answer>
          <p>
            The mean is <Tex>{"(2, 2)"}</Tex>, the centred points are <Tex>{"(0, -2), (-2, 0), (2, 2)"}</Tex>, and{" "}
            <Tex>
              {
                "C = \\tfrac{1}{2}\\begin{pmatrix} 8 & 4 \\\\ 4 & 8 \\end{pmatrix} = \\begin{pmatrix} 4 & 2 \\\\ 2 & 4 \\end{pmatrix}"
              }
            </Tex>
            . With the unit vector <Tex>{"\\tfrac{1}{\\sqrt{2}}(1, 1)"}</Tex>, the variance is{" "}
            <Tex>{"\\tfrac{1}{2}(4 + 4 + 4) = 6"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pc-covariance" />

      <h2 className="text-h4">Principal components</h2>
      <Theorem name="Principal components">
        <p>
          The unit vector <Tex>{"u"}</Tex> along which the variance <Tex>{"u^\\mathsf{T}Cu"}</Tex> is greatest is an
          eigenvector <Tex>{"q_1"}</Tex> of <Tex>{"C"}</Tex> for its largest eigenvalue <Tex>{"\\lambda_1"}</Tex>, and
          the variance along it is <Tex>{"\\lambda_1"}</Tex>. Among unit vectors perpendicular to <Tex>{"q_1"}</Tex>,
          the greatest is along <Tex>{"q_2"}</Tex>, with variance <Tex>{"\\lambda_2"}</Tex>, and so on. These
          orthonormal eigenvectors are the <em>principal components</em>. They are the right singular vectors{" "}
          <Tex>{"v_i"}</Tex> of <Tex>{"A"}</Tex>, and <Tex>{"\\lambda_i = \\sigma_i^2/(n - 1)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"C"}</Tex> is symmetric, so by the spectral theorem it has orthonormal eigenvectors{" "}
          <Tex>{"q_1, \\dots, q_d"}</Tex> with <Tex>{"\\lambda_1 \\ge \\dots \\ge \\lambda_d \\ge 0"}</Tex>. Writing{" "}
          <Tex>{"u = c_1q_1 + \\dots + c_dq_d"}</Tex> with <Tex>{"c_1^2 + \\dots + c_d^2 = 1"}</Tex>,
        </p>
        <TexBlock>{"u^\\mathsf{T}Cu = \\lambda_1c_1^2 + \\dots + \\lambda_dc_d^2 \\le \\lambda_1,"}</TexBlock>
        <p>
          with equality at <Tex>{"u = q_1"}</Tex>. Perpendicular to <Tex>{"q_1"}</Tex> means <Tex>{"c_1 = 0"}</Tex>, and
          then the largest value is <Tex>{"\\lambda_2"}</Tex>, at <Tex>{"q_2"}</Tex>. Finally, with{" "}
          <Tex>{"A = U\\Sigma V^\\mathsf{T}"}</Tex>,{" "}
          <Tex>{"C = V(\\Sigma^\\mathsf{T}\\Sigma)V^\\mathsf{T}/(n - 1)"}</Tex>: its eigenvectors are the columns of{" "}
          <Tex>{"V"}</Tex>, with eigenvalues <Tex>{"\\sigma_i^2/(n - 1)"}</Tex>.
        </p>
      </Proof>
      <Definition term="Explained variance">
        <p>
          The <em>total variance</em> is the trace of <Tex>{"C"}</Tex>, the sum of the variances of the measurements,
          which is also <Tex>{"\\lambda_1 + \\dots + \\lambda_d"}</Tex>. Component <Tex>{"k"}</Tex> <em>explains</em>{" "}
          the share <Tex>{"\\lambda_k/(\\lambda_1 + \\dots + \\lambda_d)"}</Tex> of it, and the first <Tex>{"k"}</Tex>{" "}
          together explain <Tex>{"(\\lambda_1 + \\dots + \\lambda_k)/(\\lambda_1 + \\dots + \\lambda_d)"}</Tex>: the
          same share of <Tex>{"\\|A\\|_F^2"}</Tex> that <Tex>{"A_k"}</Tex> keeps.
        </p>
      </Definition>
      <Principle name="Fewer dimensions">
        <p>
          Keep the first <Tex>{"k"}</Tex> components, the columns of <Tex>{"V_k"}</Tex>. Each centred point{" "}
          <Tex>{"x"}</Tex> is described by its <Tex>{"k"}</Tex> <em>scores</em>{" "}
          <Tex>{"x \\cdot v_1, \\dots, x \\cdot v_k"}</Tex>, the rows of <Tex>{"AV_k"}</Tex>, instead of its{" "}
          <Tex>{"d"}</Tex> coordinates. Projected back, the points become <Tex>{"AV_kV_k^\\mathsf{T} = A_k"}</Tex>, so
          by Eckart–Young the first <Tex>{"k"}</Tex> components span the <Tex>{"k"}</Tex>-dimensional subspace that fits
          the centred points best, with the least sum of squared perpendicular distances.
        </p>
      </Principle>
      <Example name="Four points along a slope">
        <p>
          The points <Tex>{"(0, 0), (0, 3), (3, 3), (5, 6)"}</Tex> have mean <Tex>{"(2, 3)"}</Tex> and, centred,{" "}
          <Tex>{"(-2, -3), (-2, 0), (1, 0), (3, 3)"}</Tex>, so{" "}
          <Tex>
            {
              "C = \\tfrac{1}{3}\\begin{pmatrix} 18 & 15 \\\\ 15 & 18 \\end{pmatrix} = \\begin{pmatrix} 6 & 5 \\\\ 5 & 6 \\end{pmatrix}"
            }
          </Tex>
          , with eigenvalues 11 along <Tex>{"(1, 1)"}</Tex> and 1 along <Tex>{"(1, -1)"}</Tex>. The first component
          explains <Tex>{"\\tfrac{11}{12}"}</Tex> of the variance, about 92 per cent: the points lie close to the line
          through <Tex>{"(2, 3)"}</Tex> along <Tex>{"(1, 1)"}</Tex>, and one score each,{" "}
          <Tex>{"\\tfrac{1}{\\sqrt{2}}(-5, -2, 1, 6)"}</Tex>, says most of what there is to say about them.
        </p>
      </Example>
      <Principle name="The power method">
        <p>
          With thousands of measurements, nobody finds every eigenvector. Multiply a starting vector by <Tex>{"C"}</Tex>{" "}
          again and again: if <Tex>{"x = c_1q_1 + \\dots + c_dq_d"}</Tex>, then{" "}
          <Tex>{"C^kx = \\lambda_1^kc_1q_1 + \\dots + \\lambda_d^kc_dq_d"}</Tex>, and when{" "}
          <Tex>{"\\lambda_1 > \\lambda_2"}</Tex> the first term swamps the rest, so <Tex>{"C^kx"}</Tex> turns towards{" "}
          <Tex>{"q_1"}</Tex>, as the powers of a Markov matrix turn towards its steady state.
        </p>
      </Principle>
      <Principle name="Regression on the components">
        <p>
          When measurements repeat one another, <Tex>{"A"}</Tex> has tiny singular values, and the least-squares answer{" "}
          <Tex>{"A^+b"}</Tex> divides by them, so noise along those directions is magnified. Regression on the first{" "}
          <Tex>{"k"}</Tex> components solves with <Tex>{"A_k^+b"}</Tex> instead, ignoring the directions in which the
          data hardly varies.
        </p>
      </Principle>
      <Interactive name="PCA directions">
        <p className="text-body text-ink-secondary">
          Choose a cloud of points and turn the line through its mean: each point&apos;s projection is marked, with the
          variance of the projections beside it. It is greatest along the first principal component, the arrow.
        </p>
        <PcaDirections />
      </Interactive>
      <Gap>
        <p>
          The first principal component is not the least-squares line. Least squares measures vertical distances, errors
          in the last variable alone; PCA measures perpendicular distances and treats every variable alike, so the two
          lines differ unless the points lie on one line exactly. And a component has no preferred sign:{" "}
          <Tex>{"-v_1"}</Tex> serves as well as <Tex>{"v_1"}</Tex>, so two programs may report opposite signs.
        </p>
      </Gap>
      <Check>
        <p>
          The variances along the three principal components of some data are 8, 3 and 1. How many components does it
          take to explain at least nine tenths of the variance?
        </p>
        <Answer>
          <p>
            The total is 12. One component explains <Tex>{"\\tfrac{8}{12}"}</Tex>, two explain{" "}
            <Tex>{"\\tfrac{11}{12}"}</Tex>, which is more than <Tex>{"\\tfrac{9}{10}"}</Tex>. So two.
          </p>
        </Answer>
      </Check>
      <Slot id="pc-components" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="pc-prove" />

      <Next>
        <NextLesson id="test-doubles">
          Testing, profiling and debugging begins: tests at the level of one function, of parts together and of the
          whole program, with stand-ins for the network, the clock and anything else a test should not touch.
        </NextLesson>
        <p>
          <strong className="font-medium">Machine learning.</strong> PCA compresses features before a model sees them,
          draws high-dimensional data in two dimensions, and is the linear case of an autoencoder, a network trained to
          squeeze its input through a narrow layer and back.
        </p>
        <p>
          <strong className="font-medium">Inside language models.</strong> The vectors a language model computes for
          words and sentences are studied by their principal components, and the directions of greatest variance often
          carry meaning, such as tense or sentiment.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Linear algebra II ends in written work across the
          module: subspaces and bases, the four subspaces, least squares and Gram–Schmidt, eigenvalues and
          diagonalisation, symmetric matrices, the SVD, low-rank approximation and PCA.
        </p>
      </Next>
    </>
  );
}

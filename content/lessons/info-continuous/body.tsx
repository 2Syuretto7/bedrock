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
import { CellEntropy } from "@/components/viz/lazy";

/** Information theory, lesson 4: differential entropy, the normal's place at the top, and the divergence between two normals. */
export default function Body() {
  return (
    <>
      <p>
        So far every variable has had a list of values. A temperature, or a weight in a network, has a density instead.
        Any exact value has chance 0, so its surprise would be infinite. Something useful is left once the infinite part
        is taken away.
      </p>

      <h2 className="text-h4">Cut it into cells</h2>
      <p>
        Suppose <Tex>{"X"}</Tex> has density <Tex>{"f"}</Tex>, and you record only which cell of width{" "}
        <Tex>{"\\Delta"}</Tex> it falls in. The cell around <Tex>{"x"}</Tex> has a chance of about{" "}
        <Tex>{"f(x)\\Delta"}</Tex>, and a surprise of about <Tex>{"\\log\\frac{1}{f(x)} + \\log\\frac1\\Delta"}</Tex>.
        Averaged over the cells, the entropy of the record is about
      </p>
      <TexBlock>{"\\int f(x)\\log\\frac{1}{f(x)}\\,dx + \\log\\frac1\\Delta."}</TexBlock>
      <p>
        The second part is the price of precision. It is the same for every density, and grows by one bit each time the
        cells are halved. The first part belongs to <Tex>{"X"}</Tex>.
      </p>
      <Definition term="Differential entropy">
        <p>
          The <em>differential entropy</em> of <Tex>{"X"}</Tex> with density <Tex>{"f"}</Tex> is{" "}
          <Tex>{"h(X) = \\int f(x)\\log\\frac{1}{f(x)}\\,dx"}</Tex>, taken where <Tex>{"f(x) > 0"}</Tex>.
        </p>
      </Definition>
      <Interactive name="Halving the cells">
        <p className="text-body text-ink-secondary">
          Each step halves the cells and adds about one bit. Take those bits away and watch what is left settle. Then
          try the narrow uniform, where what is left is below 0.
        </p>
        <CellEntropy />
      </Interactive>
      <p>
        From here on this lesson uses <Tex>{"\\ln"}</Tex> and nats, which keep the calculus clean. The letter{" "}
        <Tex>{"h"}</Tex> also stands for the binary entropy <Tex>{"h(p)"}</Tex>; a number inside means that, and a
        variable means this.
      </p>
      <Example name="Uniform and exponential">
        <p>
          On <Tex>{"[0, a]"}</Tex> the uniform density is <Tex>{"\\frac1a"}</Tex>, so <Tex>{"h(X) = \\ln a"}</Tex>. For{" "}
          <Tex>{"a = \\frac12"}</Tex> that is <Tex>{"-0.693"}</Tex>: negative, as the interval is narrower than 1.
        </p>
        <p>
          The exponential with rate <Tex>{"\\lambda"}</Tex> has{" "}
          <Tex>{"\\ln\\frac{1}{f(x)} = \\lambda x - \\ln\\lambda"}</Tex>. Its mean is <Tex>{"\\frac1\\lambda"}</Tex>, so{" "}
          <Tex>{"h(X) = 1 - \\ln\\lambda"}</Tex>.
        </p>
      </Example>
      <Theorem name="Shifting and scaling">
        <p>
          For <Tex>{"a \\ne 0"}</Tex>, <Tex>{"h(aX + b) = h(X) + \\ln|a|"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"Y = aX + b"}</Tex> has density <Tex>{"g(y) = \\frac{1}{|a|}f\\left(\\frac{y - b}{a}\\right)"}</Tex>. So
          at <Tex>{"y = ax + b"}</Tex> its surprise is{" "}
          <Tex>{"\\ln\\frac{1}{g(y)} = \\ln\\frac{1}{f(x)} + \\ln|a|"}</Tex>. Take the expectation over <Tex>{"X"}</Tex>
          .
        </p>
      </Proof>
      <Gap>
        <p>
          So <Tex>{"h(X)"}</Tex> depends on the unit: a length in centimetres has <Tex>{"\\ln 100 \\approx 4.6"}</Tex>{" "}
          nats more than the same length in metres. On its own the number means little. A difference between two of them
          in the same unit does mean something.
        </p>
      </Gap>
      <p>
        The divergence has no such trouble. For densities it is{" "}
        <Tex>{"D(f \\| g) = \\int f(x)\\ln\\frac{f(x)}{g(x)}\\,dx"}</Tex>. The width <Tex>{"\\Delta"}</Tex> cancels in
        the ratio, so it does not depend on the unit. Gibbs&apos; inequality holds with the same proof: it is at least
        0, and 0 only when the two are the same distribution.
      </p>
      <Check>
        <p>
          <Tex>{"X"}</Tex> is uniform on an interval 3 units wide, and <Tex>{"Y"}</Tex> on one 12 units wide. Which has
          the larger differential entropy, and by how many bits?
        </p>
        <Answer>
          <p>
            <Tex>{"Y"}</Tex>, by <Tex>{"\\log_2 12 - \\log_2 3 = 2"}</Tex> bits. It is four times as wide, so it takes
            two more yes-or-no questions to place it as precisely.
          </p>
        </Answer>
      </Check>
      <Slot id="ct-differential" />

      <h2 className="text-h4">The normal has the most</h2>
      <p>
        Fix only the variance. Which density leaves you least sure where <Tex>{"X"}</Tex> will fall? Spreading it over a
        wide range is not allowed, since the variance would grow.
      </p>
      <Theorem name="The normal has the greatest entropy">
        <p>
          The normal with variance <Tex>{"\\sigma^2"}</Tex> has differential entropy{" "}
          <Tex>{"\\frac12\\ln(2\\pi e\\sigma^2)"}</Tex>. A density with that variance that is not normal has less.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"X"}</Tex> have density <Tex>{"f"}</Tex>, mean <Tex>{"\\mu"}</Tex> and variance{" "}
          <Tex>{"\\sigma^2"}</Tex>, and let <Tex>{"g"}</Tex> be the normal density with the same mean and variance. Then{" "}
          <Tex>{"\\ln\\frac{1}{g(x)} = \\frac12\\ln(2\\pi\\sigma^2) + \\frac{(x - \\mu)^2}{2\\sigma^2}"}</Tex>. Its
          average over <Tex>{"f"}</Tex> uses only the variance:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} \\int f(x)\\ln\\frac{1}{g(x)}\\,dx &= \\tfrac12\\ln(2\\pi\\sigma^2) + \\tfrac12 \\\\ &= \\tfrac12\\ln(2\\pi e\\sigma^2). \\end{aligned}"
          }
        </TexBlock>
        <p>
          Taking <Tex>{"f = g"}</Tex> gives the entropy of the normal. If <Tex>{"f"}</Tex> is not normal, subtract{" "}
          <Tex>{"h(X)"}</Tex> from both sides. The left becomes <Tex>{"D(f \\| g)"}</Tex>, which is above 0.
        </p>
      </Proof>
      <p>
        For <Tex>{"\\sigma = 1"}</Tex> the value is about 1.419 nats, or 2.05 bits. A uniform with variance 1 is{" "}
        <Tex>{"\\sqrt{12}"}</Tex> wide and has <Tex>{"\\ln\\sqrt{12} \\approx 1.242"}</Tex>.
      </p>
      <Principle name="Assume no more than you know">
        <p>
          If all you know of a quantity is its mean and variance, the normal is the model that adds the least. Other
          facts give other shapes. On an interval, with nothing else known, it is the uniform. On{" "}
          <Tex>{"x \\ge 0"}</Tex> with a known mean, it is the exponential.
        </p>
      </Principle>
      <p>
        It also gives a reason for the central limit theorem. Add independent copies and scale the sum back to variance
        1: the entropy never falls, and it climbs towards the largest value there is, which belongs to the normal alone.
      </p>
      <Check>
        <p>
          The exponential with rate 1 has variance 1 as well. How far is it, in nats, from the normal with its mean and
          variance?
        </p>
        <Answer>
          <p>
            <Tex>{"D(f \\| g) = 1.419 - 1 = 0.419"}</Tex>, the gap between their entropies. That works only because{" "}
            <Tex>{"g"}</Tex> has the same mean and variance as <Tex>{"f"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ct-normal" />

      <h2 className="text-h4">Between two normals</h2>
      <Theorem name="The divergence between two normals">
        <p>
          For <Tex>{"f"}</Tex> normal with mean <Tex>{"\\mu_1"}</Tex> and variance <Tex>{"\\sigma_1^2"}</Tex>, and{" "}
          <Tex>{"g"}</Tex> with <Tex>{"\\mu_2"}</Tex> and <Tex>{"\\sigma_2^2"}</Tex>,
        </p>
        <TexBlock>
          {
            "\\begin{aligned} D(f \\| g) = {}& \\ln\\frac{\\sigma_2}{\\sigma_1} - \\frac12 \\\\ &+ \\frac{\\sigma_1^2 + (\\mu_1 - \\mu_2)^2}{2\\sigma_2^2}. \\end{aligned}"
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"D(f \\| g)"}</Tex> is the average of <Tex>{"\\ln\\frac{1}{g(X)}"}</Tex> less <Tex>{"h(X)"}</Tex>. The
          first is <Tex>{"\\frac12\\ln(2\\pi\\sigma_2^2) + \\frac{E[(X - \\mu_2)^2]}{2\\sigma_2^2}"}</Tex>, and{" "}
          <Tex>{"E[(X - \\mu_2)^2] = \\sigma_1^2 + (\\mu_1 - \\mu_2)^2"}</Tex>, the variance plus the square of the
          bias. Take away <Tex>{"\\frac12\\ln(2\\pi\\sigma_1^2) + \\frac12"}</Tex>.
        </p>
      </Proof>
      <Principle name="Two cases to know by heart">
        <p>
          With equal variances only the means matter: <Tex>{"\\frac{(\\mu_1 - \\mu_2)^2}{2\\sigma^2}"}</Tex>. So a model
          that predicts the mean of a normal with a fixed variance, trained by likelihood, is trained by squared error.
        </p>
        <p>
          Against the standard normal: <Tex>{"\\frac12\\left(\\mu^2 + \\sigma^2 - 1 - \\ln\\sigma^2\\right)"}</Tex>.
        </p>
      </Principle>
      <p>
        If the coordinates of a vector are independent under both, the logs of the ratios add, and so do the
        divergences: one term for each coordinate.
      </p>
      <Example name="Too wide or too narrow">
        <p>
          The truth has standard deviation 1, the model 2, and the means agree:{" "}
          <Tex>{"\\ln 2 + \\frac18 - \\frac12 \\approx 0.318"}</Tex>. Now let the truth have 2 and the model 1:{" "}
          <Tex>{"-\\ln 2 + 2 - \\frac12 \\approx 0.807"}</Tex>. Being too sure costs more than being too careful, as the
          forward divergence punishes a model that leaves out what happens.
        </p>
      </Example>
      <Check>
        <p>
          Two normals have variance 1 and means 0.1 apart. About how many independent draws does it take to tell them
          apart with 10 nats of evidence?
        </p>
        <Answer>
          <p>
            Each draw is worth <Tex>{"\\frac{0.1^2}{2} = 0.005"}</Tex> nats on average, so about 2000.
          </p>
        </Answer>
      </Check>
      <Slot id="ct-kl" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ct-prove" />

      <Next>
        <NextLesson id="info-mutual">
          Send a bit down a noisy line. How much does what arrives say about what was sent, and how fast can you talk
          without mistakes? One more divergence answers both.
        </NextLesson>
        <p>
          <strong className="font-medium">Variational autoencoders.</strong> The encoder turns each input into a normal,
          and the loss charges its divergence from the standard normal, coordinate by coordinate: the second case above.
        </p>
        <p>
          <strong className="font-medium">Diffusion models.</strong> Each step of the loss is a divergence between two
          normals with the same variance, so it comes down to the squared error of a predicted mean: the first case.
        </p>
      </Next>
    </>
  );
}

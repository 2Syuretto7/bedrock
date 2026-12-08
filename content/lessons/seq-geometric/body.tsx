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
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { GeometricTerms } from "@/components/viz/lazy";

/** Sequences and series, lesson 4: geometric sequences and their sums. */
export default function Body() {
  return (
    <>
      <p>
        Where an arithmetic sequence adds the same amount each time, a geometric one multiplies by the same amount: 3,
        6, 12, 24, doubling, or 800, 400, 200, halving. Money at compound interest, a population that grows by a fixed
        share, a signal that loses half its strength at each relay: all are geometric. They grow, or shrink, far faster
        than any arithmetic sequence, and their sums still come from one short formula.
      </p>

      <h2 className="text-h4">Multiplying each time</h2>
      <Definition term="Geometric sequence">
        <p>
          A sequence in which each term is the one before times a fixed number <Tex>{"r"}</Tex>, the common ratio:{" "}
          <Tex>{"u_{n+1} = r\\,u_n"}</Tex>, with first term <Tex>{"a \\neq 0"}</Tex>. The ratio is any term divided by
          the one before it, and it is never 0, so no term is 0.
        </p>
      </Definition>
      <Principle name="The nth term">
        <p>
          The nth term has been multiplied by <Tex>{"r"}</Tex> on each of <Tex>{"n - 1"}</Tex> steps, so{" "}
          <Tex>{"u_n = a\\,r^{\\,n-1}"}</Tex>. A ratio above 1 makes the terms grow, a ratio between 0 and 1 makes them
          shrink towards 0, and a negative ratio flips the sign at every step.
        </p>
      </Principle>
      <Example name="From two terms">
        <p>
          A geometric sequence with positive terms has <Tex>{"u_2 = 21"}</Tex> and <Tex>{"u_5 = 567"}</Tex>. Three steps
          lie between them, so <Tex>{"r^3 = 567 \\div 21 = 27"}</Tex> and <Tex>{"r = 3"}</Tex>; one step back,{" "}
          <Tex>{"a = 7"}</Tex>, and <Tex>{"u_n = 7 \\times 3^{\\,n-1}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          The power is <Tex>{"n - 1"}</Tex>, not <Tex>{"n"}</Tex>, as the first term has had no multiplying. And{" "}
          <Tex>{"a\\,r^{\\,n-1}"}</Tex> is <Tex>{"a"}</Tex> times a power of <Tex>{"r"}</Tex>, not{" "}
          <Tex>{"(ar)^{n-1}"}</Tex>: the power comes first.
        </p>
      </Gap>
      <Slot id="gm-term" />
      <Check>
        <p>
          Give the next two terms of 48, <Tex>{"-24"}</Tex>, 12, and the common ratio.
        </p>
        <Answer>
          <p>
            The ratio is <Tex>{"-24 \\div 48 = -\\tfrac{1}{2}"}</Tex>, so the next terms are <Tex>{"-6"}</Tex> and 3.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Which term</h2>
      <Principle name="Solve with a logarithm">
        <p>
          To find the first term past a value <Tex>{"c"}</Tex>, solve <Tex>{"a\\,r^{\\,n-1} > c"}</Tex>. Divide by a
          positive <Tex>{"a"}</Tex> and take logarithms: for <Tex>{"r > 1"}</Tex>,{" "}
          <Tex>{"n - 1 > \\dfrac{\\ln(c \\div a)}{\\ln r}"}</Tex>, and <Tex>{"n"}</Tex> is the first whole number that
          works. For <Tex>{"0 < r < 1"}</Tex> the terms fall, and the first term below <Tex>{"c"}</Tex> is found the
          same way, but <Tex>{"\\ln r"}</Tex> is negative, so dividing by it turns the inequality round:{" "}
          <Tex>{"(n - 1)\\ln r < \\ln(c \\div a)"}</Tex> gives <Tex>{"n - 1 > \\dfrac{\\ln(c \\div a)}{\\ln r}"}</Tex>.
        </p>
      </Principle>
      <Example name="Past 1000">
        <p>
          For 2, 6, 18, …, <Tex>{"2 \\times 3^{\\,n-1} > 1000"}</Tex> needs <Tex>{"3^{\\,n-1} > 500"}</Tex>, so{" "}
          <Tex>{"n - 1 > \\ln 500 \\div \\ln 3 \\approx 5.66"}</Tex>. Then <Tex>{"n - 1 = 6"}</Tex>, and the 7th term,
          1458, is the first past 1000; the 6th is 486.
        </p>
      </Example>
      <Slot id="gm-which" />

      <h2 className="text-h4">Adding them up</h2>
      <Theorem name="The sum of a geometric series">
        <p>
          The first <Tex>{"n"}</Tex> terms of a geometric sequence with first term <Tex>{"a"}</Tex> and ratio{" "}
          <Tex>{"r \\neq 1"}</Tex> add up to <Tex>{"S_n = \\dfrac{a(1 - r^n)}{1 - r}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"S_n = a + ar + \\cdots + ar^{\\,n-1}"}</Tex>, and multiply every term by <Tex>{"r"}</Tex>:{" "}
          <Tex>{"rS_n = ar + ar^2 + \\cdots + ar^{\\,n}"}</Tex>. The two lines share every term from <Tex>{"ar"}</Tex>{" "}
          to <Tex>{"ar^{\\,n-1}"}</Tex>, so subtracting the second from the first leaves{" "}
          <Tex>{"S_n - rS_n = a - ar^n"}</Tex>. That is <Tex>{"(1 - r)S_n = a(1 - r^n)"}</Tex>, and as{" "}
          <Tex>{"r \\neq 1"}</Tex> we may divide by <Tex>{"1 - r"}</Tex>.
        </p>
      </Proof>
      <Interactive name="Terms and running sums">
        <p className="text-body text-ink-secondary">
          Choose the first term, the ratio and how many terms, and compare the running sum with the formula.
        </p>
        <GeometricTerms />
      </Interactive>
      <Example name="Ten powers of three">
        <p>
          <Tex>{"1 + 3 + 9 + \\cdots + 3^9"}</Tex> has <Tex>{"a = 1"}</Tex>, <Tex>{"r = 3"}</Tex> and{" "}
          <Tex>{"n = 10"}</Tex>, so it is <Tex>{"\\dfrac{1 - 3^{10}}{1 - 3} = \\dfrac{3^{10} - 1}{2} = 29524"}</Tex>.
          For <Tex>{"r > 1"}</Tex> the same formula is neater as <Tex>{"\\dfrac{a(r^n - 1)}{r - 1}"}</Tex>, top and
          bottom both turned round.
        </p>
      </Example>
      <Gap>
        <p>
          The formula fails for <Tex>{"r = 1"}</Tex>, where it divides by 0; then every term is <Tex>{"a"}</Tex> and the
          sum is just <Tex>{"na"}</Tex>. And <Tex>{"n"}</Tex> is the number of terms: a sum that runs from{" "}
          <Tex>{"r^0"}</Tex> to <Tex>{"r^9"}</Tex> has ten.
        </p>
      </Gap>
      <Slot id="gs-sum" />
      <Check>
        <p>
          Add <Tex>{"3 + 6 + 12 + \\cdots + 3072"}</Tex>.
        </p>
        <Answer>
          <p>
            The terms are <Tex>{"3 \\times 2^k"}</Tex> for <Tex>{"k = 0"}</Tex> to 10, eleven terms, so the sum is{" "}
            <Tex>{"3(2^{11} - 1) = 6141"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="gs-solve" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="gm-prove" />

      <Next>
        <p>
          <strong className="font-medium">Where a sequence goes.</strong> Next in maths, what happens to the sum of a
          geometric series with a ratio between <Tex>{"-1"}</Tex> and 1 as more and more terms are added: it settles on
          a value, its sum to infinity.
        </p>
        <p>
          <strong className="font-medium">Bugs that raise no error.</strong> Next in Python, the quiet bugs that give a
          wrong answer, such as a running sum that starts from the wrong value.
        </p>
        <p>
          <strong className="font-medium">Discounted rewards.</strong> An agent trained by reinforcement learning values
          a reward <Tex>{"t"}</Tex> steps away at <Tex>{"\\gamma^t"}</Tex> of its size, with <Tex>{"\\gamma"}</Tex> just
          below 1, so the rewards it weighs form a geometric sequence, and their total a geometric series.
        </p>
      </Next>
    </>
  );
}

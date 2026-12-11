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
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { ProjectionView } from "@/components/viz/lazy";

/** Linear algebra I, lesson 2: the dot product, projection, and the Cauchy–Schwarz and triangle inequalities. */
export default function Body() {
  return (
    <>
      <p>
        Vectors can be added and scaled, but so far nothing says how two of them stand to each other: whether they point
        the same way, cross at a right angle, or pull against each other. One product answers all of that, and it is the
        operation a language model runs more than any other.
      </p>

      <h2 className="text-h4">The dot product</h2>
      <Definition term="Dot product">
        <p>
          The <em>dot product</em> of two vectors of the same size multiplies matching entries and adds the products:{" "}
          <Tex>{"u \\cdot v = u_1 v_1 + u_2 v_2 + \\cdots + u_n v_n = \\sum_{i=1}^{n} u_i v_i"}</Tex>. It is a number,
          not a vector. In Python it is <Code>sum(a * b for a, b in zip(u, v))</Code>.
        </p>
      </Definition>
      <Principle name="Rules of the dot product">
        <p>
          The order does not matter, <Tex>{"u \\cdot v = v \\cdot u"}</Tex>; it spreads over sums,{" "}
          <Tex>{"u \\cdot (v + w) = u \\cdot v + u \\cdot w"}</Tex>; scalars come out,{" "}
          <Tex>{"(au) \\cdot v = a(u \\cdot v)"}</Tex>; and a vector dotted with itself is its length squared,{" "}
          <Tex>{"v \\cdot v = |v|^2"}</Tex>. Each follows from the same rule for numbers, entry by entry. With them,
          expanding works as it does in algebra:{" "}
          <Tex>{"|u - v|^2 = (u - v) \\cdot (u - v) = |u|^2 - 2u \\cdot v + |v|^2"}</Tex>.
        </p>
      </Principle>
      <Theorem name="The dot product and the angle">
        <p>
          If <Tex>{"\\theta"}</Tex> is the angle between non-zero vectors <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex>, then{" "}
          <Tex>{"u \\cdot v = |u||v|\\cos\\theta"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The arrows <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> from the origin, and the arrow <Tex>{"u - v"}</Tex> from the
          tip of <Tex>{"v"}</Tex> to the tip of <Tex>{"u"}</Tex>, make a triangle with the angle <Tex>{"\\theta"}</Tex>{" "}
          between its sides <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex>. The cosine rule in that triangle says{" "}
          <Tex>{"|u - v|^2 = |u|^2 + |v|^2 - 2|u||v|\\cos\\theta"}</Tex>, and the expansion above says{" "}
          <Tex>{"|u - v|^2 = |u|^2 + |v|^2 - 2u \\cdot v"}</Tex>. Setting the two side by side,{" "}
          <Tex>{"u \\cdot v = |u||v|\\cos\\theta"}</Tex>. When <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> lie along one line
          there is no triangle, but then <Tex>{"v = cu"}</Tex>, and both sides are <Tex>{"c|u|^2"}</Tex>, with{" "}
          <Tex>{"\\theta"}</Tex> equal to 0 or 180 degrees as <Tex>{"c"}</Tex> is positive or negative.
        </p>
      </Proof>
      <Principle name="Perpendicular vectors">
        <p>
          So the sign of <Tex>{"u \\cdot v"}</Tex> is the sign of <Tex>{"\\cos\\theta"}</Tex>: positive when the angle
          is acute, negative when it is obtuse, and 0 exactly when the vectors are perpendicular, also called{" "}
          <em>orthogonal</em>. The angle itself is{" "}
          <Tex>{"\\theta = \\cos^{-1}\\left(\\frac{u \\cdot v}{|u||v|}\\right)"}</Tex>, and in more than three
          dimensions this formula is how the angle is defined.
        </p>
        <p>
          In the plane this is the rule for perpendicular lines met in Straight-line graphs. Lines with gradients{" "}
          <Tex>{"m"}</Tex> and <Tex>{"n"}</Tex> run along <Tex>{"(1, m)"}</Tex> and <Tex>{"(1, n)"}</Tex>, whose dot
          product is <Tex>{"1 + mn"}</Tex>, and that is 0 exactly when <Tex>{"mn = -1"}</Tex>.
        </p>
      </Principle>
      <Example name="An angle in space">
        <p>
          For <Tex>{"u = (1, 2, 2)"}</Tex> and <Tex>{"v = (2, -2, 1)"}</Tex>, <Tex>{"u \\cdot v = 2 - 4 + 2 = 0"}</Tex>:
          they are perpendicular, though nothing in their entries says so at a glance. For <Tex>{"(1, 2, 2)"}</Tex> and{" "}
          <Tex>{"(2, 1, 2)"}</Tex>, the dot product is 8 and both lengths are 3, so{" "}
          <Tex>{"\\cos\\theta = \\frac{8}{9}"}</Tex> and <Tex>{"\\theta \\approx 27.3^\\circ"}</Tex>.
        </p>
      </Example>
      <Example name="Similar meanings">
        <p>
          A language model places each word at a vector, and words used alike point alike. The cosine of the angle,{" "}
          <Tex>{"\\frac{u \\cdot v}{|u||v|}"}</Tex>, the <em>cosine similarity</em>, measures how alike two are whatever
          their lengths: 1 for the same direction, 0 for unrelated, and −1 for opposite. Search engines and retrieval
          for chatbots rank documents by it.
        </p>
      </Example>
      <TryIt id="vec-try-similar">
        <p>
          Run it. Each word is a list of how often four other words turn up near it, and the angles say which two are
          most alike.
        </p>
      </TryIt>
      <Check>
        <p>
          For which number <Tex>{"t"}</Tex> is <Tex>{"(1, t, 2)"}</Tex> perpendicular to <Tex>{"(4, 2, -1)"}</Tex>?
        </p>
        <Answer>
          <p>
            Their dot product is <Tex>{"4 + 2t - 2 = 2 + 2t"}</Tex>, which is 0 when <Tex>{"t = -1"}</Tex>. One equation
            in the unknown entry is all it takes.
          </p>
        </Answer>
      </Check>
      <Slot id="dot-angle" />

      <h2 className="text-h4">Projection</h2>
      <Definition term="Projection">
        <p>
          The <em>projection</em> of <Tex>{"v"}</Tex> onto a non-zero vector <Tex>{"u"}</Tex> is
        </p>
        <TexBlock>{"\\operatorname{proj}_u v = \\frac{u \\cdot v}{u \\cdot u} \\, u,"}</TexBlock>
        <p>
          the multiple of <Tex>{"u"}</Tex> that is the shadow of <Tex>{"v"}</Tex> on the line through <Tex>{"u"}</Tex>{" "}
          when the light falls straight down on that line. What is left, <Tex>{"v - \\operatorname{proj}_u v"}</Tex>, is
          the part of <Tex>{"v"}</Tex> across <Tex>{"u"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The part left over is perpendicular, and the projection is the nearest multiple">
        <p>
          For <Tex>{"p = \\operatorname{proj}_u v"}</Tex>, the vector <Tex>{"v - p"}</Tex> is perpendicular to{" "}
          <Tex>{"u"}</Tex>, and <Tex>{"p"}</Tex> is the multiple of <Tex>{"u"}</Tex> nearest to <Tex>{"v"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"c = \\frac{u \\cdot v}{u \\cdot u}"}</Tex>, so <Tex>{"p = cu"}</Tex>. Then{" "}
          <Tex>{"(v - cu) \\cdot u = u \\cdot v - c(u \\cdot u) = u \\cdot v - u \\cdot v = 0"}</Tex>, so{" "}
          <Tex>{"v - p"}</Tex> is perpendicular to <Tex>{"u"}</Tex>. For any number <Tex>{"t"}</Tex>, the distance
          squared from <Tex>{"v"}</Tex> to <Tex>{"tu"}</Tex> is{" "}
          <Tex>{"|v - tu|^2 = |v|^2 - 2t(u \\cdot v) + t^2|u|^2"}</Tex>, a quadratic in <Tex>{"t"}</Tex> with a positive
          leading coefficient, whose vertex is at <Tex>{"t = \\frac{u \\cdot v}{|u|^2} = c"}</Tex>. So no multiple of{" "}
          <Tex>{"u"}</Tex> is nearer to <Tex>{"v"}</Tex> than <Tex>{"cu"}</Tex>.
        </p>
      </Proof>
      <Interactive name="Along and across">
        <p className="text-body text-ink-secondary">
          Choose u and v. The solid arrow is the projection of v onto u, and the dashed one is the part left over: check
          that it always meets u at a right angle, and that the readout&rsquo;s two numbers for Cauchy–Schwarz are equal
          only when v is a multiple of u.
        </p>
        <ProjectionView />
      </Interactive>
      <Example name="The distance from a point to a line">
        <p>
          The line through the origin along <Tex>{"u = (1, 1)"}</Tex>, and the point <Tex>{"v = (3, 1)"}</Tex>:{" "}
          <Tex>{"c = \\frac{4}{2} = 2"}</Tex>, so the nearest point on the line is <Tex>{"(2, 2)"}</Tex>, the part left
          over is <Tex>{"(1, -1)"}</Tex>, and the distance from the point to the line is its length,{" "}
          <Tex>{"\\sqrt{2}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Divide by <Tex>{"u \\cdot u"}</Tex>, not by <Tex>{"|u|"}</Tex>. When <Tex>{"u"}</Tex> is a unit vector the two
          are both 1 and the projection is simply <Tex>{"(u \\cdot v)u"}</Tex>; for any other <Tex>{"u"}</Tex>, dividing
          by the length alone leaves the answer <Tex>{"|u|"}</Tex> times too long.
        </p>
      </Gap>
      <Check>
        <p>
          What is the projection of <Tex>{"(5, -2, 7)"}</Tex> onto <Tex>{"(0, 3, 0)"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"c = \\frac{-6}{9} = -\\frac{2}{3}"}</Tex>, so the projection is <Tex>{"(0, -2, 0)"}</Tex>: projecting
            onto a vector along an axis keeps that one entry and clears the rest.
          </p>
        </Answer>
      </Check>
      <Slot id="dot-project" />

      <h2 className="text-h4">Two inequalities</h2>
      <Theorem name="The Cauchy–Schwarz inequality">
        <p>
          For any vectors <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> of the same size,{" "}
          <Tex>{"|u \\cdot v| \\le |u||v|"}</Tex>, with equality exactly when one is a multiple of the other.
        </p>
      </Theorem>
      <Proof>
        <p>
          If <Tex>{"u = 0"}</Tex> both sides are 0. Otherwise let <Tex>{"p = cu"}</Tex> be the projection of{" "}
          <Tex>{"v"}</Tex> onto <Tex>{"u"}</Tex>, with <Tex>{"c = \\frac{u \\cdot v}{|u|^2}"}</Tex>. Since{" "}
          <Tex>{"v - p"}</Tex> is perpendicular to <Tex>{"p"}</Tex>, expanding <Tex>{"|v|^2 = |p + (v - p)|^2"}</Tex>{" "}
          leaves <Tex>{"|v|^2 = |p|^2 + |v - p|^2 \\ge |p|^2"}</Tex>, Pythagoras in any dimension. And{" "}
          <Tex>{"|p|^2 = c^2|u|^2 = \\frac{(u \\cdot v)^2}{|u|^2}"}</Tex>, so{" "}
          <Tex>{"(u \\cdot v)^2 \\le |u|^2|v|^2"}</Tex>, and taking square roots of these numbers, none negative, gives
          the inequality. Equality holds exactly when <Tex>{"|v - p| = 0"}</Tex>, that is when <Tex>{"v = cu"}</Tex>.
        </p>
      </Proof>
      <Principle name="Why it matters">
        <p>
          In two and three dimensions Cauchy–Schwarz is <Tex>{"|\\cos\\theta| \\le 1"}</Tex>. In{" "}
          <Tex>{"\\mathbb{R}^n"}</Tex> it is what makes <Tex>{"\\frac{u \\cdot v}{|u||v|}"}</Tex> lie between −1 and 1,
          so that the angle formula makes sense at all, and the proof above used no angles.
        </p>
      </Principle>
      <Theorem name="The triangle inequality">
        <p>
          For any vectors <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> of the same size, <Tex>{"|u + v| \\le |u| + |v|"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Expand and use Cauchy–Schwarz on the middle term:{" "}
          <Tex>{"|u + v|^2 = |u|^2 + 2u \\cdot v + |v|^2 \\le |u|^2 + 2|u||v| + |v|^2 = (|u| + |v|)^2"}</Tex>. Both{" "}
          <Tex>{"|u + v|"}</Tex> and <Tex>{"|u| + |v|"}</Tex> are at least 0, so the smaller square belongs to the
          smaller number.
        </p>
      </Proof>
      <Example name="Bounds from the two inequalities">
        <p>
          If <Tex>{"|u| = 3"}</Tex> and <Tex>{"|v| = 5"}</Tex>, then <Tex>{"u \\cdot v"}</Tex> lies between −15 and 15,
          and <Tex>{"|u + v|"}</Tex> is at most 8. Both ends are reached: by <Tex>{"v = \\frac{5}{3}u"}</Tex> and by{" "}
          <Tex>{"v = -\\frac{5}{3}u"}</Tex>, the only vectors for which Cauchy–Schwarz is an equality.
        </p>
      </Example>
      <Check>
        <p>
          Use Cauchy–Schwarz with <Tex>{"u = (1, 1)"}</Tex> to show that <Tex>{"(x + y)^2 \\le 2(x^2 + y^2)"}</Tex> for
          all numbers <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>. When is it an equality?
        </p>
        <Answer>
          <p>
            With <Tex>{"v = (x, y)"}</Tex>, <Tex>{"u \\cdot v = x + y"}</Tex>, <Tex>{"|u|^2 = 2"}</Tex> and{" "}
            <Tex>{"|v|^2 = x^2 + y^2"}</Tex>, so <Tex>{"(u \\cdot v)^2 \\le |u|^2|v|^2"}</Tex> is the inequality. It is
            an equality when <Tex>{"(x, y)"}</Tex> is a multiple of <Tex>{"(1, 1)"}</Tex>, that is when{" "}
            <Tex>{"x = y"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="cs-bound" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dot-prove" />

      <Next>
        <NextLesson id="la-matrices">
          A matrix is a grid of numbers that acts on vectors: each entry of the result is the dot product of a row with
          the vector, and the whole result is a combination of the columns.
        </NextLesson>
        <p>
          <strong className="font-medium">Attention.</strong> A transformer scores how much one word should attend to
          another by the dot product of two vectors made from them, so this lesson&rsquo;s one operation runs billions
          of times in every answer a language model gives.
        </p>
        <p>
          <strong className="font-medium">Least squares.</strong> Projection is the heart of fitting a line to data: the
          best fit is the projection of the data onto the combinations a model can make, which Linear algebra II builds.
        </p>
      </Next>
    </>
  );
}

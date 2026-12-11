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
import { VectorSum } from "@/components/viz/lazy";

/** Linear algebra I, lesson 1: vectors and the dot product. */
export default function Body() {
  return (
    <>
      <p>
        Linear algebra is the mathematics of lists of numbers and the ways they combine, and it is the language machine
        learning is written in. An image is a list of pixel values, a word inside a language model is a list of a few
        thousand numbers, and a layer of a network turns one list into another. This module builds the tools for all of
        that, starting with the lists themselves.
      </p>

      <h2 className="text-h4">Vectors</h2>
      <Definition term="Vector">
        <p>
          A <em>vector</em> is an ordered list of <Tex>{"n"}</Tex> numbers, its <em>entries</em>, such as{" "}
          <Tex>{"v = (2, -1, 3)"}</Tex>. The set of all of them is <Tex>{"\\mathbb{R}^n"}</Tex>. A vector in{" "}
          <Tex>{"\\mathbb{R}^2"}</Tex> or <Tex>{"\\mathbb{R}^3"}</Tex> can be drawn as an arrow from the origin to the
          point with those coordinates; in a hundred dimensions there is no picture, but every rule below still holds.
          In Python a vector is a list, <Code>[2, -1, 3]</Code>.
        </p>
      </Definition>
      <Principle name="Adding and scaling">
        <p>
          Vectors of the same size are added entry by entry, and multiplied by a number, a <em>scalar</em>, entry by
          entry: <Tex>{"(1, 4) + (3, -2) = (4, 2)"}</Tex> and <Tex>{"3(1, 4) = (3, 12)"}</Tex>. As arrows, adding puts
          the second arrow&rsquo;s tail at the first one&rsquo;s tip, and scaling stretches an arrow, turning it round
          when the scalar is negative. Vectors of different sizes cannot be added at all.
        </p>
      </Principle>
      <Definition term="Linear combination">
        <p>
          A <em>linear combination</em> of vectors <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> is <Tex>{"au + bv"}</Tex> for
          numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, and likewise for more vectors. Every vector in the plane is a
          combination of <Tex>{"(1, 0)"}</Tex> and <Tex>{"(0, 1)"}</Tex>, and asking which combinations of given vectors
          reach a given target is the question the rest of this module answers.
        </p>
      </Definition>
      <Interactive name="Combinations of two vectors">
        <p className="text-body text-ink-secondary">
          Choose two vectors and two numbers, and follow the combination tip to tail. Try a = 1 and b = 1, then make one
          of them negative, and see that combinations of two vectors that point different ways can reach anywhere in the
          plane.
        </p>
        <VectorSum />
      </Interactive>
      <Check>
        <p>
          Which numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> make <Tex>{"a(1, 2) + b(0, 1)"}</Tex> equal to{" "}
          <Tex>{"(3, 4)"}</Tex>?
        </p>
        <Answer>
          <p>
            The first entries say <Tex>{"a = 3"}</Tex>, and then the second say <Tex>{"6 + b = 4"}</Tex>, so{" "}
            <Tex>{"b = -2"}</Tex>. Each entry gives one equation, so this is a pair of simultaneous equations in
            disguise.
          </p>
        </Answer>
      </Check>
      <Slot id="vec-combine" />

      <Definition term="Length">
        <p>
          The <em>length</em> or <em>norm</em> of <Tex>{"v = (v_1, \\dots, v_n)"}</Tex> is{" "}
          <Tex>{"|v| = \\sqrt{v_1^2 + v_2^2 + \\cdots + v_n^2}"}</Tex>. In the plane it is Pythagoras&rsquo; theorem; in
          three dimensions it is Pythagoras twice, once across the floor and once up to the point, and the pattern goes
          on in every dimension. A <em>unit vector</em> has length 1, and <Tex>{"\\frac{v}{|v|}"}</Tex> is the unit
          vector pointing the way <Tex>{"v"}</Tex> does.
        </p>
      </Definition>
      <Principle name="Distance">
        <p>
          The distance between the points <Tex>{"p"}</Tex> and <Tex>{"q"}</Tex> is the length of the vector from one to
          the other, <Tex>{"|q - p|"}</Tex>: the distance formula, in any number of dimensions. Scaling scales length,{" "}
          <Tex>{"|av| = |a||v|"}</Tex>, so <Tex>{"-v"}</Tex> is as long as <Tex>{"v"}</Tex>.
        </p>
      </Principle>
      <Example name="A whole-number length">
        <p>
          <Tex>{"|(2, 3, 6)| = \\sqrt{4 + 9 + 36} = \\sqrt{49} = 7"}</Tex>, so the unit vector its way is{" "}
          <Tex>{"\\left(\\frac{2}{7}, \\frac{3}{7}, \\frac{6}{7}\\right)"}</Tex>. The distance from{" "}
          <Tex>{"(1, 1, 1)"}</Tex> to <Tex>{"(3, 4, 7)"}</Tex> is the same 7, since their difference is{" "}
          <Tex>{"(2, 3, 6)"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Lengths do not add. <Tex>{"|u + v|"}</Tex> is at most <Tex>{"|u| + |v|"}</Tex>, the{" "}
          <em>triangle inequality</em>, as a straight path is never longer than a path with a corner, and it is equal
          only when the two point the same way. Nor is the length the sum of the entries: square, add, then take the
          root.
        </p>
      </Gap>
      <Slot id="vec-length" />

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
          Drop a perpendicular from the tip of <Tex>{"v"}</Tex> to the line through <Tex>{"u"}</Tex>, meeting it at{" "}
          <Tex>{"p = tu"}</Tex>. In the right-angled triangle with corners at the origin, <Tex>{"p"}</Tex> and the tip
          of <Tex>{"v"}</Tex>, the side along <Tex>{"u"}</Tex> has length <Tex>{"|v|\\cos\\theta"}</Tex>, counted
          negative when <Tex>{"\\theta"}</Tex> is obtuse and <Tex>{"p"}</Tex> lies behind the origin, so{" "}
          <Tex>{"t|u| = |v|\\cos\\theta"}</Tex>. By Pythagoras, <Tex>{"|v|^2 = |p|^2 + |v - p|^2"}</Tex>, and expanding{" "}
          <Tex>{"|v - p|^2 = |v|^2 - 2v \\cdot p + |p|^2"}</Tex> gives <Tex>{"v \\cdot p = |p|^2"}</Tex>, that is{" "}
          <Tex>{"t(u \\cdot v) = t^2|u|^2"}</Tex>. If <Tex>{"t \\ne 0"}</Tex>, divide by <Tex>{"t"}</Tex>:{" "}
          <Tex>{"u \\cdot v = t|u|^2 = |u| \\cdot t|u| = |u||v|\\cos\\theta"}</Tex>. If <Tex>{"t = 0"}</Tex>, the angle
          is a right angle at the origin, so <Tex>{"\\cos\\theta = 0"}</Tex>, and Pythagoras in the triangle with sides{" "}
          <Tex>{"u"}</Tex>, <Tex>{"v"}</Tex> and <Tex>{"u - v"}</Tex> gives <Tex>{"|u - v|^2 = |u|^2 + |v|^2"}</Tex>;
          set beside the expansion above, that says <Tex>{"u \\cdot v = 0"}</Tex>, as claimed.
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
      <Slot id="dot-angle" />

      <Definition term="Projection">
        <p>
          The <em>projection</em> of <Tex>{"v"}</Tex> onto a non-zero <Tex>{"u"}</Tex> is the multiple of{" "}
          <Tex>{"u"}</Tex> nearest to <Tex>{"v"}</Tex>, the foot of the perpendicular in the proof above:
        </p>
        <TexBlock>{"\\operatorname{proj}_u v = \\frac{u \\cdot v}{u \\cdot u} \\, u."}</TexBlock>
        <p>
          What is left over, <Tex>{"v - \\operatorname{proj}_u v"}</Tex>, is perpendicular to <Tex>{"u"}</Tex>, so every
          vector splits into a part along <Tex>{"u"}</Tex> and a part across it.
        </p>
      </Definition>
      <Principle name="The Cauchy–Schwarz inequality">
        <p>
          For any vectors of the same size, <Tex>{"|u \\cdot v| \\le |u||v|"}</Tex>, with equality only when one is a
          multiple of the other. In two and three dimensions it is <Tex>{"|\\cos\\theta| \\le 1"}</Tex>; in{" "}
          <Tex>{"\\mathbb{R}^n"}</Tex> it is what makes <Tex>{"\\frac{u \\cdot v}{|u||v|}"}</Tex> lie between −1 and 1,
          so that the angle formula makes sense. Proving it needs nothing about angles at all.
        </p>
      </Principle>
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
          <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> are unit vectors. What are the largest and smallest values{" "}
          <Tex>{"u \\cdot v"}</Tex> can take?
        </p>
        <Answer>
          <p>
            1 and −1. Here <Tex>{"u \\cdot v = \\cos\\theta"}</Tex>, which is 1 when they point the same way and −1 when
            they point opposite ways; Cauchy–Schwarz says the same in any dimension.
          </p>
        </Answer>
      </Check>
      <Slot id="dot-project" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dot-prove" />

      <Next>
        <NextLesson id="la-matrices">
          A matrix is a grid of numbers that acts on vectors: each entry of the result is the dot product of a row with
          the vector, and the whole result is a combination of the columns.
        </NextLesson>
        <p>
          <strong className="font-medium">Embeddings and attention.</strong> A transformer scores how much one word
          should attend to another by the dot product of two vectors made from them, so this lesson&rsquo;s one
          operation runs billions of times in every answer a language model gives.
        </p>
        <p>
          <strong className="font-medium">Least squares.</strong> Projection is the heart of fitting a line to data: the
          best fit is the projection of the data onto the combinations a model can make, which Linear algebra II builds.
        </p>
      </Next>
    </>
  );
}

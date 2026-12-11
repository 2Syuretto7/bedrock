import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { VectorSum } from "@/components/viz/lazy";

/** Linear algebra I, lesson 1: vectors, linear combinations and length. */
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
          the second arrow&rsquo;s tail at the first one&rsquo;s tip, and the sum runs from the first tail to the second
          tip, the diagonal of the parallelogram the two arrows make. Scaling stretches an arrow without turning it, and
          a negative scalar turns it round. The <em>zero vector</em>, every entry 0, changes nothing when added.
        </p>
      </Principle>
      <Definition term="The vector from one point to another">
        <p>
          The arrow from the point <Tex>{"P"}</Tex> to the point <Tex>{"Q"}</Tex> is the vector <Tex>{"Q - P"}</Tex>,
          since <Tex>{"P + (Q - P) = Q"}</Tex>. An arrow is the same vector wherever it starts: what matters is how far
          it goes in each direction, not where it begins.
        </p>
      </Definition>
      <Example name="Walking between points">
        <p>
          From <Tex>{"P = (1, 5)"}</Tex> to <Tex>{"Q = (4, 1)"}</Tex> is <Tex>{"Q - P = (3, -4)"}</Tex>: three across
          and four down. Half of that walk ends at the midpoint,{" "}
          <Tex>{"P + \\tfrac{1}{2}(Q - P) = \\tfrac{1}{2}(P + Q) = (2.5, 3)"}</Tex>, and in the same way{" "}
          <Tex>{"P + t(Q - P)"}</Tex> runs along the line through <Tex>{"P"}</Tex> and <Tex>{"Q"}</Tex> as{" "}
          <Tex>{"t"}</Tex> goes from 0 to 1.
        </p>
      </Example>
      <Principle name="Parallel vectors">
        <p>
          Two non-zero vectors are <em>parallel</em> when one is a multiple of the other, <Tex>{"u = cv"}</Tex>: they
          lie along the same line, pointing the same way when <Tex>{"c > 0"}</Tex> and opposite ways when{" "}
          <Tex>{"c < 0"}</Tex>. To test it, divide matching entries: every quotient must be the same number.
        </p>
      </Principle>
      <Check>
        <p>
          Is <Tex>{"(3, 6, -9)"}</Tex> a multiple of <Tex>{"(-1, -2, 3)"}</Tex>? Is it a multiple of{" "}
          <Tex>{"(1, 2, 4)"}</Tex>?
        </p>
        <Answer>
          <p>
            Yes: it is <Tex>{"-3"}</Tex> times <Tex>{"(-1, -2, 3)"}</Tex>, so the two are parallel and point opposite
            ways. No for the second: matching the first entry needs 3 times, which would make the last entry 12, not −9.
          </p>
        </Answer>
      </Check>
      <Gap>
        <p>
          Vectors of different sizes cannot be added at all, and a vector is not multiplied by a vector entry by entry
          here: <Tex>{"(1, 2)"}</Tex> times <Tex>{"(3, 4)"}</Tex> has no meaning yet. The next lesson gives two vectors
          a product of a quite different kind.
        </p>
      </Gap>
      <Slot id="vec-add" />

      <h2 className="text-h4">Linear combinations</h2>
      <Definition term="Linear combination">
        <p>
          A <em>linear combination</em> of vectors <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> is <Tex>{"au + bv"}</Tex> for
          numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, and likewise for more vectors:{" "}
          <Tex>{"c_1v_1 + c_2v_2 + \\cdots + c_kv_k"}</Tex>. Every vector in the plane is a combination of the{" "}
          <em>unit vectors</em> <Tex>{"e_1 = (1, 0)"}</Tex> and <Tex>{"e_2 = (0, 1)"}</Tex>, since{" "}
          <Tex>{"(x, y) = xe_1 + ye_2"}</Tex>, and in <Tex>{"\\mathbb{R}^n"}</Tex> there are <Tex>{"n"}</Tex> of them.
        </p>
      </Definition>
      <Principle name="Finding the numbers">
        <p>
          Asking for <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> with <Tex>{"au + bv = w"}</Tex> is asking for the solution of
          simultaneous equations, one for each entry. For <Tex>{"a(2, 1) + b(1, 3) = (7, 11)"}</Tex> the entries say{" "}
          <Tex>{"2a + b = 7"}</Tex> and <Tex>{"a + 3b = 11"}</Tex>; elimination gives <Tex>{"a = 2"}</Tex> and{" "}
          <Tex>{"b = 3"}</Tex>, and <Tex>{"2(2, 1) + 3(1, 3) = (7, 11)"}</Tex> checks it.
        </p>
      </Principle>
      <Interactive name="Combinations of two vectors">
        <p className="text-body text-ink-secondary">
          Choose two vectors and two numbers, and follow the combination tip to tail. Try a = 1 and b = 1, then make one
          of them negative; then choose two vectors that are parallel and see every combination stay on one line.
        </p>
        <VectorSum />
      </Interactive>
      <Principle name="What two vectors can reach">
        <p>
          The combinations of one non-zero vector fill a line through the origin. The combinations of two fill a line
          when they are parallel, since then each is a multiple of the other, and otherwise a whole plane through the
          origin: all of <Tex>{"\\mathbb{R}^2"}</Tex>, or a flat sheet inside <Tex>{"\\mathbb{R}^3"}</Tex>. A third
          vector that lies off that sheet takes the combinations to all of <Tex>{"\\mathbb{R}^3"}</Tex>. Which targets
          can be reached, and in how many ways, is the question the rest of linear algebra keeps asking.
        </p>
      </Principle>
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

      <h2 className="text-h4">Length</h2>
      <Definition term="Length">
        <p>
          The <em>length</em> or <em>norm</em> of <Tex>{"v = (v_1, \\dots, v_n)"}</Tex> is{" "}
          <Tex>{"|v| = \\sqrt{v_1^2 + v_2^2 + \\cdots + v_n^2}"}</Tex>. In the plane it is Pythagoras&rsquo; theorem; in
          three dimensions it is Pythagoras twice, once across the floor and once up to the point, and the pattern goes
          on in every dimension. A <em>unit vector</em> has length 1, and <Tex>{"\\frac{v}{|v|}"}</Tex> is the unit
          vector pointing the way <Tex>{"v"}</Tex> does.
        </p>
      </Definition>
      <Principle name="Distance, and scaling a length">
        <p>
          The distance between the points <Tex>{"p"}</Tex> and <Tex>{"q"}</Tex> is the length of the vector from one to
          the other, <Tex>{"|q - p|"}</Tex>: the distance formula, in any number of dimensions. Scaling scales length,{" "}
          <Tex>{"|av| = |a||v|"}</Tex>, since every entry is multiplied by <Tex>{"a"}</Tex> and every square by{" "}
          <Tex>{"a^2"}</Tex>; so <Tex>{"-v"}</Tex> is as long as <Tex>{"v"}</Tex>.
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
          Lengths do not add. <Tex>{"|u + v|"}</Tex> is at most <Tex>{"|u| + |v|"}</Tex>, as a straight path is never
          longer than a path with a corner, and the next lesson proves it. Nor is the length the sum of the entries:
          square, add, then take the root.
        </p>
      </Gap>
      <Check>
        <p>
          A vector in <Tex>{"\\mathbb{R}^4"}</Tex> has entries <Tex>{"1, 1, 1"}</Tex> and <Tex>{"1"}</Tex>. How long is
          it, and what is the unit vector pointing its way?
        </p>
        <Answer>
          <p>
            <Tex>{"\\sqrt{1 + 1 + 1 + 1} = 2"}</Tex>, so the unit vector is{" "}
            <Tex>{"\\left(\\frac{1}{2}, \\frac{1}{2}, \\frac{1}{2}, \\frac{1}{2}\\right)"}</Tex>. The diagonal of a unit
            cube in four dimensions is twice as long as its edge.
          </p>
        </Answer>
      </Check>
      <Slot id="vec-length" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="vec-prove" />

      <Next>
        <NextLesson id="la-dot-product">
          The dot product turns two vectors into one number that says how far they point the same way, and with it come
          angles in any dimension, projection, and a proof that lengths never add to more than the sum of their parts.
        </NextLesson>
        <p>
          <strong className="font-medium">Embeddings.</strong> A language model places each word at a vector, and the
          arrow from &ldquo;man&rdquo; to &ldquo;king&rdquo; is close to the arrow from &ldquo;woman&rdquo; to
          &ldquo;queen&rdquo;: differences of vectors carry meaning, just as <Tex>{"Q - P"}</Tex> carries the walk from
          one point to another.
        </p>
        <p>
          <strong className="font-medium">Spans and bases.</strong> Linear algebra II names everything a set of vectors
          can reach their <em>span</em>, and asks how few vectors are needed to reach a whole space.
        </p>
      </Next>
    </>
  );
}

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
import { Tex } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { PolygonFan } from "@/components/viz/lazy";

/** Geometry and trigonometry, lesson 1: angles where lines meet, and the angles of triangles and polygons. */
export default function Body() {
  return (
    <>
      <p>
        Geometry begins with angles: how far one line turns from another. A full turn is 360 degrees, written{" "}
        <Tex>{"360^\\circ"}</Tex>, a number chosen long ago because so many numbers divide it. From a handful of facts
        about the angles where lines meet, you can work out, and prove, the angles of every triangle and every polygon.
      </p>

      <h2 className="text-h4">Angles where lines meet</h2>
      <Definition term="Angle">
        <p>
          An angle measures a turn. A quarter turn, a right angle, is <Tex>{"90^\\circ"}</Tex>; a half turn, a straight
          line, is <Tex>{"180^\\circ"}</Tex>. An angle less than <Tex>{"90^\\circ"}</Tex> is acute, one between{" "}
          <Tex>{"90^\\circ"}</Tex> and <Tex>{"180^\\circ"}</Tex> is obtuse, and one more than <Tex>{"180^\\circ"}</Tex>{" "}
          is reflex.
        </p>
      </Definition>
      <Principle name="Angles that add up">
        <p>
          The angles round a point add up to <Tex>{"360^\\circ"}</Tex>, a full turn. The angles on one side of a
          straight line, at a point on it, add up to <Tex>{"180^\\circ"}</Tex>, a half turn.
        </p>
      </Principle>
      <Theorem name="Vertically opposite angles">
        <p>Where two straight lines cross, the angles opposite each other are equal.</p>
      </Theorem>
      <Proof>
        <p>
          Name the four angles round the crossing <Tex>{"a, b, c, d"}</Tex> in turn, so that <Tex>{"a"}</Tex> is
          opposite <Tex>{"c"}</Tex>. The angles <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> lie on one side of a straight
          line, so <Tex>{"a + b = 180^\\circ"}</Tex>; so do <Tex>{"b"}</Tex> and <Tex>{"c"}</Tex>, on the other line, so{" "}
          <Tex>{"b + c = 180^\\circ"}</Tex>. Both make <Tex>{"180^\\circ"}</Tex> with the same <Tex>{"b"}</Tex>, so{" "}
          <Tex>{"a = c"}</Tex>. In the same way <Tex>{"b = d"}</Tex>.
        </p>
      </Proof>
      <Example name="An angle in letters">
        <p>
          Two angles on a straight line are <Tex>{"3x"}</Tex> and <Tex>{"2x + 30^\\circ"}</Tex>. They add up to{" "}
          <Tex>{"180^\\circ"}</Tex>, so <Tex>{"5x + 30 = 180"}</Tex>, <Tex>{"5x = 150"}</Tex> and <Tex>{"x = 30"}</Tex>.
          The angles are <Tex>{"90^\\circ"}</Tex> and <Tex>{"90^\\circ"}</Tex>: the lines meet at a right angle.
        </p>
      </Example>
      <Slot id="an-line" />
      <Definition term="Parallel lines">
        <p>
          Parallel lines go in the same direction and never meet. A line that crosses two parallel lines makes equal
          angles with each. Corresponding angles, in matching places at the two crossings, are equal. Alternate angles,
          between the parallel lines and on opposite sides of the crossing line, are equal. Co-interior angles, between
          the parallel lines and on the same side, add up to <Tex>{"180^\\circ"}</Tex>.
        </p>
      </Definition>
      <Gap>
        <p>
          These hold only when the lines are parallel. Two lines that are not parallel meet the crossing line at
          different angles, and that is how to tell: if corresponding angles are equal, the lines are parallel.
        </p>
      </Gap>
      <Slot id="an-parallel" />
      <Check>
        <p>
          A line crosses two parallel lines. At the first crossing, the angle above the first parallel line and to the
          right of the crossing line is <Tex>{"65^\\circ"}</Tex>. What are the four angles at the second crossing?
        </p>
        <Answer>
          <p>
            The corresponding angle, above and to the right at the second crossing, is <Tex>{"65^\\circ"}</Tex>, and so
            is the angle vertically opposite it. The other two lie on a straight line with it, so each is{" "}
            <Tex>{"180^\\circ - 65^\\circ = 115^\\circ"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Triangles and polygons</h2>
      <Theorem name="The angles of a triangle">
        <p>
          The three angles of any triangle add up to <Tex>{"180^\\circ"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take a triangle with corners <Tex>{"A, B, C"}</Tex>, and draw the line through <Tex>{"C"}</Tex> parallel to
          the side <Tex>{"AB"}</Tex>. At <Tex>{"C"}</Tex>, three angles sit side by side on that straight line: one
          beside <Tex>{"CA"}</Tex>, the triangle&rsquo;s own angle at <Tex>{"C"}</Tex>, and one beside <Tex>{"CB"}</Tex>
          . The first is alternate to the angle at <Tex>{"A"}</Tex>, with <Tex>{"CA"}</Tex> crossing the parallel lines,
          so it equals it; the third, in the same way with <Tex>{"CB"}</Tex>, equals the angle at <Tex>{"B"}</Tex>.
          Angles on a straight line add up to <Tex>{"180^\\circ"}</Tex>, so the angles at <Tex>{"A"}</Tex>,{" "}
          <Tex>{"B"}</Tex> and <Tex>{"C"}</Tex> do too.
        </p>
      </Proof>
      <Principle name="The exterior angle">
        <p>
          Carry one side of a triangle on past a corner. The angle between that line and the next side, the exterior
          angle, equals the two angles of the triangle at the other corners added together: with the angle at its own
          corner it makes <Tex>{"180^\\circ"}</Tex>, and so do the three angles of the triangle.
        </p>
      </Principle>
      <Slot id="po-triangle" />
      <Principle name="The angles of a polygon">
        <p>
          The diagonals from one corner of a convex polygon with <Tex>{"n"}</Tex> sides, one with no corner pointing
          inwards, cut it into <Tex>{"n - 2"}</Tex> triangles, so its angles add up to{" "}
          <Tex>{"(n - 2) \\times 180^\\circ"}</Tex>. In a regular polygon every side and every angle is the same, so
          each angle is <Tex>{"\\frac{(n - 2) \\times 180^\\circ}{n} = 180^\\circ - \\frac{360^\\circ}{n}"}</Tex>, and
          each exterior angle, on a straight line with it, is <Tex>{"\\frac{360^\\circ}{n}"}</Tex>.
        </p>
      </Principle>
      <Interactive name="Cut a polygon into triangles">
        <p className="text-body text-ink-secondary">
          Change the number of sides. The diagonals from one corner cut the polygon into triangles, and the readout adds
          up their angles.
        </p>
        <PolygonFan />
      </Interactive>
      <Slot id="po-polygon" />
      <Check>
        <p>
          Can a regular polygon have interior angles of <Tex>{"100^\\circ"}</Tex> each? What about{" "}
          <Tex>{"171^\\circ"}</Tex>?
        </p>
        <Answer>
          <p>
            Each exterior angle would be <Tex>{"180^\\circ - 100^\\circ = 80^\\circ"}</Tex>, and the exterior angles
            must make a full turn, but <Tex>{"360 \\div 80 = 4.5"}</Tex> is not a whole number of corners, so no. With{" "}
            <Tex>{"171^\\circ"}</Tex>, each exterior angle is <Tex>{"180^\\circ - 171^\\circ = 9^\\circ"}</Tex>, and{" "}
            <Tex>{"360 \\div 9 = 40"}</Tex>: a regular polygon with 40 sides, very nearly a circle.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="an-prove" />

      <Next>
        <p>
          <strong className="font-medium">Area and circles.</strong> Next in maths, the area of a triangle and the
          shapes built from triangles, and the circle&rsquo;s circumference and area, with <Tex>{"\\pi"}</Tex>.
        </p>
        <p>
          <strong className="font-medium">Catching errors.</strong> Next in Python, try and except: dealing with an
          error you expect, such as a line of a file that is not a number, instead of stopping.
        </p>
        <p>
          <strong className="font-medium">Angles between lists of numbers.</strong> Two lists of a thousand numbers have
          an angle between them too, worked out from the same idea of a turn, and it measures how alike they are. Search
          engines and language models compare the meanings of words and sentences this way.
        </p>
      </Next>
    </>
  );
}

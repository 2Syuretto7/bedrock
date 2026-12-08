import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { Tex } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { SectorExplorer } from "@/components/viz/lazy";

/** Geometry and trigonometry, lesson 2: the areas of shapes with straight sides, and the circle. */
export default function Body() {
  return (
    <>
      <p>
        Area measures how much flat surface a shape covers, counted in squares: a square centimetre is a square with
        sides of 1 cm, written <Tex>{"1\\text{ cm}^2"}</Tex>. Start from the rectangle, and every shape with straight
        sides follows by cutting and moving pieces. The circle takes one more idea, and a number of its own,{" "}
        <Tex>{"\\pi"}</Tex>.
      </p>

      <h2 className="text-h4">Shapes with straight sides</h2>
      <Definition term="Area of a rectangle">
        <p>
          A rectangle <Tex>{"l"}</Tex> long and <Tex>{"w"}</Tex> wide holds <Tex>{"l"}</Tex> rows of <Tex>{"w"}</Tex>{" "}
          unit squares, so its area is <Tex>{"A = lw"}</Tex>. A length in centimetres times a length in centimetres
          gives square centimetres.
        </p>
      </Definition>
      <Theorem name="The area of a triangle">
        <p>
          A triangle with base <Tex>{"b"}</Tex> and perpendicular height <Tex>{"h"}</Tex>, measured at right angles to
          the base from the opposite corner, has area <Tex>{"A = \\tfrac{1}{2}bh"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Drop the height from the top corner to the base, meeting it at a point that splits the base into lengths{" "}
          <Tex>{"p"}</Tex> and <Tex>{"q"}</Tex>, with <Tex>{"p + q = b"}</Tex>. The height cuts the triangle into two
          right-angled triangles. Each is half of a rectangle, cut along its diagonal: one is half of a <Tex>{"p"}</Tex>{" "}
          by <Tex>{"h"}</Tex> rectangle, the other half of a <Tex>{"q"}</Tex> by <Tex>{"h"}</Tex> one. Together they
          make <Tex>{"\\tfrac{1}{2}ph + \\tfrac{1}{2}qh = \\tfrac{1}{2}(p + q)h = \\tfrac{1}{2}bh"}</Tex>. When the
          height falls outside the base, the triangle is the difference of two right-angled triangles instead, and the
          same sum, with a minus sign, gives the same answer.
        </p>
      </Proof>
      <Principle name="Parallelograms and trapezia">
        <p>
          A parallelogram with base <Tex>{"b"}</Tex> and perpendicular height <Tex>{"h"}</Tex> has area{" "}
          <Tex>{"A = bh"}</Tex>: cut a right-angled triangle off one end and fit it on the other, and it becomes a
          rectangle. A trapezium, with parallel sides <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> a height <Tex>{"h"}</Tex>{" "}
          apart, has area <Tex>{"A = \\tfrac{1}{2}(a + b)h"}</Tex>: two copies, one turned upside down, fit together
          into a parallelogram with base <Tex>{"a + b"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          The height is always measured at right angles to the base, never along a slanted side. A parallelogram with
          sides of 10 cm and 6 cm leaning over is not 60 square centimetres: lean it further, and its area shrinks
          towards nothing while its sides stay the same.
        </p>
      </Gap>
      <Slot id="sa-shapes" />
      <Example name="A shape built from pieces">
        <p>
          A gable end of a house is a rectangle 8 m wide and 5 m tall with a triangle on top, 3 m high from the
          rectangle to the ridge. Its area is the two pieces added:{" "}
          <Tex>{"8 \\times 5 + \\tfrac{1}{2} \\times 8 \\times 3 = 40 + 12 = 52\\text{ m}^2"}</Tex>. A shape with a hole
          is the whole minus the hole.
        </p>
      </Example>
      <Slot id="sa-built" />
      <Check>
        <p>
          Two triangles share a base, and their top corners lie on a line parallel to that base. Without measuring
          anything else, how do their areas compare?
        </p>
        <Answer>
          <p>
            They are equal. A line parallel to the base stays the same distance from it all the way along, so both
            triangles have the same perpendicular height, and the same base, so the same <Tex>{"\\tfrac{1}{2}bh"}</Tex>,
            however far one leans.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Circles</h2>
      <Definition term="Circle and π">
        <p>
          A circle is every point at one distance, the radius <Tex>{"r"}</Tex>, from its centre. Its diameter{" "}
          <Tex>{"d = 2r"}</Tex> goes right across, and its circumference <Tex>{"C"}</Tex> is the distance round it.
          Every circle&rsquo;s circumference is the same number of times its diameter, a number called{" "}
          <Tex>{"\\pi"}</Tex>, about 3.14159, whose digits never end or repeat. So <Tex>{"C = \\pi d = 2\\pi r"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The area of a circle">
        <p>
          A circle of radius <Tex>{"r"}</Tex> has area <Tex>{"A = \\pi r^2"}</Tex>.
        </p>
      </Theorem>
      <Picture>
        <p>
          Cut the circle into many thin slices from the centre, like a cake, and lay them side by side, pointing up and
          down in turn. They make a shape close to a rectangle: as tall as a slice, <Tex>{"r"}</Tex>, and as long as
          half the circumference, <Tex>{"\\pi r"}</Tex>, as half the slices&rsquo; curved edges lie along the top and
          half along the bottom. The thinner the slices, the closer to a rectangle, whose area is{" "}
          <Tex>{"\\pi r \\times r = \\pi r^2"}</Tex>.
        </p>
      </Picture>
      <Example name="Answers in terms of π">
        <p>
          A circle of radius 9 cm has circumference <Tex>{"2\\pi \\times 9 = 18\\pi"}</Tex> cm and area{" "}
          <Tex>{"\\pi \\times 9^2 = 81\\pi\\text{ cm}^2"}</Tex>. Leaving <Tex>{"\\pi"}</Tex> as it is keeps the answer
          exact; only at the end, if a decimal is wanted, put in <Tex>{"\\pi \\approx 3.14159"}</Tex>: 254.5 square
          centimetres, to one decimal place.
        </p>
      </Example>
      <Slot id="ci-circle" />
      <Principle name="Arcs and sectors">
        <p>
          A sector is a slice of a circle between two radii, and its arc is the curved part of its edge. A sector with
          an angle of <Tex>{"\\theta"}</Tex> degrees at the centre is <Tex>{"\\tfrac{\\theta}{360}"}</Tex> of the whole
          circle, so its arc length is <Tex>{"\\tfrac{\\theta}{360} \\times 2\\pi r"}</Tex> and its area{" "}
          <Tex>{"\\tfrac{\\theta}{360} \\times \\pi r^2"}</Tex>.
        </p>
      </Principle>
      <Interactive name="Sectors">
        <p className="text-body text-ink-secondary">
          Change the radius and the angle at the centre, and watch the arc and the area of the shaded sector follow the
          fraction of the circle it takes.
        </p>
        <SectorExplorer />
      </Interactive>
      <Slot id="ci-sector" />
      <Check>
        <p>One pizza 30 cm across, or two pizzas each 20 cm across: which gives more pizza?</p>
        <Answer>
          <p>
            The one large pizza. Its area is <Tex>{"\\pi \\times 15^2 = 225\\pi"}</Tex>, and the two small ones make{" "}
            <Tex>{"2 \\times \\pi \\times 10^2 = 200\\pi"}</Tex> square centimetres. Area grows with the square of the
            radius, so a little more across is a lot more pizza.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="sa-prove" />

      <Next>
        <p>
          <strong className="font-medium">Pythagoras&rsquo; theorem.</strong> Next in maths, the squares on the sides of
          a right-angled triangle, and an area proof that the two smaller ones fill the largest, then the distance
          between two points.
        </p>
        <p>
          <strong className="font-medium">Raising errors.</strong> Next in Python, raise: a function that is given
          something it cannot use, such as a negative radius, stops with an error and a message of its own.
        </p>
        <p>
          <strong className="font-medium">Areas under curves.</strong> Calculus finds the area of any curved shape as
          the circle&rsquo;s was found here, by cutting it into thin strips and seeing what they add up to as the strips
          get thinner. In probability, the chance of an outcome is an area under a curve.
        </p>
      </Next>
    </>
  );
}

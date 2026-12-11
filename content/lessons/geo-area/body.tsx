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
import { NextLesson } from "@/components/lesson/next-lesson";
import { Tex } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { SectorExplorer } from "@/components/viz/lazy";

/** Geometry and trigonometry, lesson 2: the areas of shapes with straight sides, the circle, and the volumes of solids. */
export default function Body() {
  return (
    <>
      <p>
        Area measures how much flat surface a shape covers, counted in squares: a square centimetre is a square with
        sides of 1 cm, written <Tex>{"1\\text{ cm}^2"}</Tex>. Start from the rectangle, and every shape with straight
        sides follows by cutting and moving pieces. The circle takes one more idea, and a number of its own,{" "}
        <Tex>{"\\pi"}</Tex>. Then the same counting in three dimensions: how much space a solid fills, and how much
        surface wraps it.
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

      <h2 className="text-h4">Volume</h2>
      <Definition term="Volume">
        <p>
          Volume measures how much space a solid fills, counted in cubes: a cubic centimetre,{" "}
          <Tex>{"1\\text{ cm}^3"}</Tex>, is a cube with edges of 1 cm, and a litre is 1000 of them. A cuboid{" "}
          <Tex>{"l"}</Tex> long, <Tex>{"w"}</Tex> wide and <Tex>{"h"}</Tex> tall holds <Tex>{"h"}</Tex> layers of{" "}
          <Tex>{"l \\times w"}</Tex> unit cubes, so its volume is <Tex>{"V = lwh"}</Tex>.
        </p>
      </Definition>
      <Principle name="Prisms and cylinders">
        <p>
          A prism has the same cross-section all the way along, as a loaf of bread does. Each layer 1 unit thick holds
          as many unit cubes as the cross-section holds unit squares, so a prism <Tex>{"h"}</Tex> long has volume{" "}
          <Tex>{"V = Ah"}</Tex>, where <Tex>{"A"}</Tex> is the area of its cross-section. A cylinder is a prism whose
          cross-section is a circle: <Tex>{"V = \\pi r^2 h"}</Tex>.
        </p>
      </Principle>
      <Principle name="Surface area">
        <p>
          The surface area of a solid is the area of all its faces together, as if it were opened out flat. A
          cuboid&rsquo;s is <Tex>{"2(lw + lh + wh)"}</Tex>. The curved side of a cylinder unrolls into a rectangle{" "}
          <Tex>{"h"}</Tex> tall and as long as the circle it wrapped, <Tex>{"2\\pi r"}</Tex>, so a closed cylinder has
          surface area <Tex>{"2\\pi r^2 + 2\\pi rh"}</Tex>: two circles and the rectangle.
        </p>
      </Principle>
      <Gap>
        <p>
          Volume is in cubic units and area in square ones, and changing units changes them by the cube and the square:
          a cubic metre is <Tex>{"100 \\times 100 \\times 100 = 1\\,000\\,000"}</Tex> cubic centimetres, not 100, and so
          it is 1000 litres.
        </p>
      </Gap>
      <Slot id="vo-prism" />
      <Principle name="Pyramids, cones and spheres">
        <p>
          A pyramid or a cone, narrowing from its base to a point, holds a third of the prism with the same base and
          height: <Tex>{"V = \\tfrac{1}{3}Ah"}</Tex>, so a cone holds <Tex>{"\\tfrac{1}{3}\\pi r^2 h"}</Tex>. A sphere
          of radius <Tex>{"r"}</Tex> has volume <Tex>{"\\tfrac{4}{3}\\pi r^3"}</Tex> and surface area{" "}
          <Tex>{"4\\pi r^2"}</Tex>.
        </p>
      </Principle>
      <Picture>
        <p>
          Why a third: three pyramids, each with a face of a cube for its base and the same far corner of the cube for
          its tip, fill the cube between them without overlapping. Each has base <Tex>{"a^2"}</Tex> and height{" "}
          <Tex>{"a"}</Tex>, and together they make <Tex>{"a^3"}</Tex>, so each holds{" "}
          <Tex>{"\\tfrac{1}{3}a^2 \\times a"}</Tex>. Other pyramids and cones are these squeezed or stretched, and
          calculus, in Single-variable calculus, proves the third for all of them by adding up thin slices, as it does
          the sphere&rsquo;s two formulas, which Archimedes found by comparing a sphere with a cylinder and a cone.
        </p>
      </Picture>
      <Example name="The curved surface of a cone">
        <p>
          A cone with base radius <Tex>{"r"}</Tex> and slanted edge <Tex>{"l"}</Tex>, cut down one edge and laid flat,
          is a sector of a circle of radius <Tex>{"l"}</Tex> whose arc is the circle round the base,{" "}
          <Tex>{"2\\pi r"}</Tex>. The whole circle of radius <Tex>{"l"}</Tex> has circumference <Tex>{"2\\pi l"}</Tex>,
          so the sector is <Tex>{"\\tfrac{r}{l}"}</Tex> of it, and its area is{" "}
          <Tex>{"\\tfrac{r}{l} \\times \\pi l^2 = \\pi rl"}</Tex>. A cone 3 cm in radius with a slanted edge of 5 cm has
          a curved surface of <Tex>{"15\\pi"}</Tex> square centimetres.
        </p>
      </Example>
      <Slot id="vo-round" />
      <Check>
        <p>A garden tank is 2 m long, 1 m wide and 50 cm deep. How many litres of water does it hold when full?</p>
        <Answer>
          <p>
            Put every length in one unit first: <Tex>{"2 \\times 1 \\times 0.5 = 1"}</Tex> cubic metre, which is 1000
            litres. Multiplying <Tex>{"2 \\times 1 \\times 50"}</Tex>, with the depth left in centimetres, gives 100,
            which is a volume in no unit at all.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="sa-prove" />

      <Next>
        <NextLesson id="geo-similarity">
          When two triangles are exact copies of each other and how to prove it, then shapes that are scaled copies, and
          why scaling by 2 makes an area 4 times as large and a volume 8 times.
        </NextLesson>
        <p>
          <strong className="font-medium">Areas under curves.</strong> Calculus finds the area of any curved shape as
          the circle&rsquo;s was found here, by cutting it into thin strips and seeing what they add up to as the strips
          get thinner. In probability, the chance of an outcome is an area under a curve.
        </p>
      </Next>
    </>
  );
}

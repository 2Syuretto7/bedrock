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
import { Tex } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { ScaleCopy } from "@/components/viz/lazy";

/** Geometry and trigonometry, lesson 3: congruent triangles, and similar shapes. */
export default function Body() {
  return (
    <>
      <p>
        Two shapes can match exactly, or match in shape only, as a photograph matches its enlargement. Geometry names
        both, congruent and similar, and each becomes a tool. Congruent triangles prove that two lengths or two angles
        are equal; similar triangles find a length from a ratio. The areas of the last lesson prove the one fact
        similarity rests on, and every ratio of trigonometry, later in this module, rests on similarity.
      </p>

      <h2 className="text-h4">Congruent triangles</h2>
      <Definition term="Congruent">
        <p>
          Two shapes are congruent when one fits exactly on the other after sliding, turning or turning it over: every
          side and every angle of one equals the matching side or angle of the other. For triangles,{" "}
          <Tex>{"\\triangle ABC \\cong \\triangle DEF"}</Tex> lists the corners in matching order, so <Tex>{"A"}</Tex>{" "}
          goes to <Tex>{"D"}</Tex>, <Tex>{"B"}</Tex> to <Tex>{"E"}</Tex> and <Tex>{"C"}</Tex> to <Tex>{"F"}</Tex>:{" "}
          <Tex>{"BC = EF"}</Tex> and <Tex>{"\\angle B = \\angle E"}</Tex>, and so on.
        </p>
      </Definition>
      <Principle name="Four ways to be sure">
        <p>
          Three well-chosen facts fix a triangle: given them, it can be drawn in only one way, up to turning it over. So
          two triangles are congruent when they share any of these:
        </p>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-body text-ink">
          <li>
            <strong className="font-medium">SSS</strong>: all three sides.
          </li>
          <li>
            <strong className="font-medium">SAS</strong>: two sides and the angle between them.
          </li>
          <li>
            <strong className="font-medium">ASA</strong>: two angles and a side in the matching place. The third angle
            follows from the angle sum, so two angles and any matching side will do; some books call that AAS.
          </li>
          <li>
            <strong className="font-medium">RHS</strong>: a right angle, the hypotenuse, and one other side.
          </li>
        </ul>
        <p>Geometry takes these four as its starting facts and proves the rest from them.</p>
      </Principle>
      <Gap>
        <p>
          Two sides and an angle that is not between them do not fix a triangle. With sides of 10 and 7 and an angle of{" "}
          <Tex>{"40^\\circ"}</Tex> opposite the 7, the side of 7 can swing to meet the base in two places, making two
          different triangles. RHS is the one safe case of this, because there the angle is the right angle. Three equal
          angles fix the shape but not the size.
        </p>
      </Gap>
      <Slot id="cg-conditions" />
      <Theorem name="Isosceles triangles">
        <p>
          In a triangle with two equal sides, the angles opposite those sides are equal, and the line from the corner
          between the equal sides to the middle of the third side meets it at a right angle.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"AB = AC"}</Tex>, and let <Tex>{"M"}</Tex> be the midpoint of <Tex>{"BC"}</Tex>. Triangles{" "}
          <Tex>{"ABM"}</Tex> and <Tex>{"ACM"}</Tex> have <Tex>{"AB = AC"}</Tex>, <Tex>{"BM = CM"}</Tex>, and the side{" "}
          <Tex>{"AM"}</Tex> in common, so they are congruent by SSS. Matching angles are equal, so{" "}
          <Tex>{"\\angle B = \\angle C"}</Tex>, and <Tex>{"\\angle AMB = \\angle AMC"}</Tex>. These last two make a
          straight line, <Tex>{"180^\\circ"}</Tex>, so each is <Tex>{"90^\\circ"}</Tex>.
        </p>
      </Proof>
      <Example name="Opposite sides of a parallelogram">
        <p>
          In a parallelogram <Tex>{"ABCD"}</Tex>, <Tex>{"AB"}</Tex> is parallel to <Tex>{"DC"}</Tex> and{" "}
          <Tex>{"AD"}</Tex> to <Tex>{"BC"}</Tex>. The diagonal <Tex>{"AC"}</Tex> crosses both pairs, making alternate
          angles: <Tex>{"\\angle BAC = \\angle DCA"}</Tex> and <Tex>{"\\angle BCA = \\angle DAC"}</Tex>. With the side{" "}
          <Tex>{"AC"}</Tex> shared, <Tex>{"\\triangle ABC \\cong \\triangle CDA"}</Tex> by ASA. So{" "}
          <Tex>{"AB = CD"}</Tex> and <Tex>{"BC = DA"}</Tex>: the opposite sides of a parallelogram are equal, and its
          opposite angles <Tex>{"B"}</Tex> and <Tex>{"D"}</Tex> are too.
        </p>
      </Example>
      <Slot id="cg-use" />
      <Check>
        <p>
          A kite <Tex>{"ABCD"}</Tex> has two pairs of equal sides next to each other: <Tex>{"AB = AD"}</Tex> and{" "}
          <Tex>{"CB = CD"}</Tex>. Why does the diagonal <Tex>{"AC"}</Tex> cut the angle at <Tex>{"A"}</Tex> exactly in
          half?
        </p>
        <Answer>
          <p>
            Triangles <Tex>{"ABC"}</Tex> and <Tex>{"ADC"}</Tex> have <Tex>{"AB = AD"}</Tex>, <Tex>{"CB = CD"}</Tex> and
            the side <Tex>{"AC"}</Tex> in common, so they are congruent by SSS, and their matching angles at{" "}
            <Tex>{"A"}</Tex>, <Tex>{"\\angle BAC"}</Tex> and <Tex>{"\\angle DAC"}</Tex>, are equal.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Similar shapes</h2>
      <Definition term="Similar">
        <p>
          Two shapes are similar when one is a scaled copy of the other, perhaps moved, turned or turned over: matching
          angles are equal, and every length in one is the same number <Tex>{"k"}</Tex> times the matching length in the
          other. That number is the scale factor. Above 1 it enlarges, below 1 it shrinks, and congruent shapes are
          similar with <Tex>{"k = 1"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The intercept theorem">
        <p>
          If a line parallel to the side <Tex>{"BC"}</Tex> of a triangle <Tex>{"ABC"}</Tex> cuts <Tex>{"AB"}</Tex> at{" "}
          <Tex>{"P"}</Tex> and <Tex>{"AC"}</Tex> at <Tex>{"Q"}</Tex>, then{" "}
          <Tex>{"\\dfrac{AP}{AB} = \\dfrac{AQ}{AC}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Triangles <Tex>{"APQ"}</Tex> and <Tex>{"ABQ"}</Tex> have their bases <Tex>{"AP"}</Tex> and <Tex>{"AB"}</Tex>{" "}
          on one line and share the top corner <Tex>{"Q"}</Tex>, so they have the same height, and their areas are in
          the ratio of their bases: <Tex>{"\\frac{[APQ]}{[ABQ]} = \\frac{AP}{AB}"}</Tex>, where square brackets mean an
          area. In the same way, with bases along <Tex>{"AC"}</Tex> and top corner <Tex>{"P"}</Tex>,{" "}
          <Tex>{"\\frac{[APQ]}{[ACP]} = \\frac{AQ}{AC}"}</Tex>. Now <Tex>{"[ABQ] = [APQ] + [PBQ]"}</Tex> and{" "}
          <Tex>{"[ACP] = [APQ] + [PCQ]"}</Tex>. Triangles <Tex>{"PBQ"}</Tex> and <Tex>{"PCQ"}</Tex> share the base{" "}
          <Tex>{"PQ"}</Tex>, and <Tex>{"B"}</Tex> and <Tex>{"C"}</Tex> are the same distance from it, as{" "}
          <Tex>{"BC"}</Tex> is parallel to <Tex>{"PQ"}</Tex>, so their areas are equal. Hence{" "}
          <Tex>{"[ABQ] = [ACP]"}</Tex>, and the two ratios are equal.
        </p>
      </Proof>
      <Theorem name="Two equal angles are enough">
        <p>
          If two angles of one triangle equal two angles of another, the triangles are similar: the third angles are
          equal too, and the matching sides are in one ratio. This is called AA.
        </p>
      </Theorem>
      <Proof>
        <p>
          The third angles are equal, as each is <Tex>{"180^\\circ"}</Tex> less the other two. Call the triangles{" "}
          <Tex>{"ABC"}</Tex> and <Tex>{"DEF"}</Tex>, with <Tex>{"\\angle A = \\angle D"}</Tex>,{" "}
          <Tex>{"\\angle B = \\angle E"}</Tex> and <Tex>{"\\angle C = \\angle F"}</Tex>, and <Tex>{"DEF"}</Tex> no
          larger. Mark <Tex>{"P"}</Tex> on <Tex>{"AB"}</Tex> with <Tex>{"AP = DE"}</Tex>, and <Tex>{"Q"}</Tex> on{" "}
          <Tex>{"AC"}</Tex> with <Tex>{"AQ = DF"}</Tex>. Then <Tex>{"\\triangle APQ \\cong \\triangle DEF"}</Tex> by
          SAS, so <Tex>{"\\angle APQ = \\angle E = \\angle B"}</Tex>. These are corresponding angles where{" "}
          <Tex>{"AB"}</Tex> crosses <Tex>{"PQ"}</Tex> and <Tex>{"BC"}</Tex>, so <Tex>{"PQ"}</Tex> is parallel to{" "}
          <Tex>{"BC"}</Tex>, and the intercept theorem gives{" "}
          <Tex>{"\\frac{DE}{AB} = \\frac{AP}{AB} = \\frac{AQ}{AC} = \\frac{DF}{AC}"}</Tex>. Starting from the corner{" "}
          <Tex>{"B"}</Tex> instead shows <Tex>{"\\frac{DE}{AB} = \\frac{EF}{BC}"}</Tex> in the same way, so all three
          ratios are equal.
        </p>
      </Proof>
      <Principle name="Other ways to be similar">
        <p>
          Three pairs of sides in one ratio, or two pairs in one ratio with the angles between them equal, also make two
          triangles similar, proved in the same way. Whichever is used, match the sides by the angles they face, not by
          where they sit on the page.
        </p>
      </Principle>
      <Example name="A height from a shadow">
        <p>
          A person 1.8 m tall casts a shadow 1.2 m long, and at the same moment a tree casts one 10 m long. The
          sun&rsquo;s rays are parallel, so both make the same angle with level ground, and each triangle of person or
          tree, shadow and ray also has a right angle. By AA they are similar, with scale factor{" "}
          <Tex>{"\\frac{10}{1.2}"}</Tex>, so the tree is <Tex>{"1.8 \\times \\frac{10}{1.2} = 15"}</Tex> m tall.
        </p>
      </Example>
      <Gap>
        <p>
          Similar shapes differ by a factor, never by an amount: a triangle with sides 3, 4 and 5 is not similar to one
          with sides 5, 6 and 7, although each side is 2 longer. And take the scale factor as new over old, from one
          matching pair, before using it on another.
        </p>
      </Gap>
      <Slot id="sm-ratio" />
      <Principle name="Areas and volumes">
        <p>
          Scaling by <Tex>{"k"}</Tex> multiplies every length by <Tex>{"k"}</Tex>. A triangle&rsquo;s base and height
          both become <Tex>{"k"}</Tex> times as long, so its area becomes{" "}
          <Tex>{"\\tfrac{1}{2}(kb)(kh) = k^2 \\times \\tfrac{1}{2}bh"}</Tex>; every shape cut into triangles goes the
          same way, and so does a circle, as <Tex>{"\\pi(kr)^2 = k^2 \\pi r^2"}</Tex>. A solid&rsquo;s volume goes up by{" "}
          <Tex>{"k^3"}</Tex>, as a cuboid&rsquo;s three lengths each grow by <Tex>{"k"}</Tex>, and a cylinder&rsquo;s
          becomes <Tex>{"\\pi(kr)^2(kh) = k^3 \\pi r^2 h"}</Tex>. A model built at a scale of 1 to 50 has{" "}
          <Tex>{"\\frac{1}{2500}"}</Tex> of the real thing&rsquo;s area and <Tex>{"\\frac{1}{125\\,000}"}</Tex> of its
          volume.
        </p>
      </Principle>
      <Interactive name="Scaled copies">
        <p className="text-body text-ink-secondary">
          Change the scale factor and compare the copy with the original: each side grows by the factor, and the area by
          its square.
        </p>
        <ScaleCopy />
      </Interactive>
      <Slot id="sm-scale" />
      <Check>
        <p>
          A photograph 10 cm by 15 cm is enlarged until its shorter side is 25 cm. How many times as much paper does the
          enlargement cover?
        </p>
        <Answer>
          <p>
            The scale factor is <Tex>{"\\frac{25}{10} = 2.5"}</Tex>, so the area grows by <Tex>{"2.5^2 = 6.25"}</Tex>:
            the enlargement is 25 cm by 37.5 cm, 937.5 square centimetres against 150.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="sm-prove" />

      <Next>
        <NextLesson id="geo-pythagoras">
          The squares on the sides of a right-angled triangle, with a proof that fits four congruent triangles into a
          square, and the distance between two points.
        </NextLesson>
        <p>
          <strong className="font-medium">Ratios that depend on the angle alone.</strong> In Sine, cosine and tangent,
          later in this module, every right-angled triangle with a given angle is similar to every other by AA, so the
          ratio of two of its sides depends on that angle and nothing else.
        </p>
        <p>
          <strong className="font-medium">Size and scale.</strong> Scale a solid by <Tex>{"k"}</Tex> and its surface
          grows by <Tex>{"k^2"}</Tex> but its volume by <Tex>{"k^3"}</Tex>, so an elephant has far less skin for its
          weight than a mouse and keeps warm more easily. How quantities grow with size, as powers of it, decides as
          much in engineering and in computing as it does in animals.
        </p>
      </Next>
    </>
  );
}

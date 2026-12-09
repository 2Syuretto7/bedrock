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
import { GraphTransformer } from "@/components/viz/lazy";

/** Functions and graphs, lesson 5: translations, reflections and stretches of graphs. */
export default function Body() {
  return (
    <>
      <p>
        The parabola <Tex>{"y = (x - 3)^2 + 2"}</Tex> from the last lessons is <Tex>{"y = x^2"}</Tex>, picked up and put
        down somewhere else. Every graph can be moved, flipped and stretched like that, and each move has its own small
        change to the rule. Learn the changes and one known shape gives you a whole family of graphs.
      </p>

      <h2 className="text-h4">Translations</h2>
      <Principle name="Up and down">
        <p>
          The graph of <Tex>{"y = f(x) + k"}</Tex> is the graph of <Tex>{"y = f(x)"}</Tex> moved <Tex>{"k"}</Tex> up, or
          down when <Tex>{"k"}</Tex> is negative. Every output is <Tex>{"k"}</Tex> more, so every point rises by{" "}
          <Tex>{"k"}</Tex>. The graph of <Tex>{"y = |x| - 3"}</Tex> is the V of <Tex>{"y = |x|"}</Tex> with its corner
          moved down to <Tex>{"(0, -3)"}</Tex>.
        </p>
      </Principle>
      <Slot id="tr-vertical" />
      <Principle name="Left and right">
        <p>
          The graph of <Tex>{"y = f(x - h)"}</Tex> is the graph of <Tex>{"y = f(x)"}</Tex> moved <Tex>{"h"}</Tex> to the
          right. At the input <Tex>{"x"}</Tex>, the new graph shows what the old one showed at <Tex>{"x - h"}</Tex>, so
          everything happens <Tex>{"h"}</Tex> later. The vertex of <Tex>{"y = (x - 3)^2"}</Tex> is at{" "}
          <Tex>{"x = 3"}</Tex>, where the bracket is 0.
        </p>
      </Principle>
      <Gap>
        <p>
          A change inside the bracket goes the opposite way to its sign. <Tex>{"y = (x + 2)^2"}</Tex> is{" "}
          <Tex>{"y = (x - (-2))^2"}</Tex>, so it moves 2 to the left, not the right: its vertex is where{" "}
          <Tex>{"x + 2 = 0"}</Tex>.
        </p>
      </Gap>
      <Slot id="tr-horizontal" />
      <Theorem name="Points move with the graph">
        <p>
          For any function <Tex>{"f"}</Tex> and numbers <Tex>{"h"}</Tex> and <Tex>{"k"}</Tex>, the point{" "}
          <Tex>{"(a, b)"}</Tex> is on the graph of <Tex>{"y = f(x)"}</Tex> exactly when <Tex>{"(a + h, b + k)"}</Tex> is
          on the graph of <Tex>{"y = f(x - h) + k"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The point <Tex>{"(a + h, b + k)"}</Tex> is on the second graph exactly when{" "}
          <Tex>{"b + k = f((a + h) - h) + k"}</Tex>, that is, when <Tex>{"b + k = f(a) + k"}</Tex>. Taking{" "}
          <Tex>{"k"}</Tex> from both sides, that holds exactly when <Tex>{"b = f(a)"}</Tex>: exactly when{" "}
          <Tex>{"(a, b)"}</Tex> is on the first graph.
        </p>
      </Proof>
      <Slot id="tr-points" />
      <Interactive name="Transform a graph">
        <p className="text-body text-ink-secondary">
          The dashed graph is the original. Move it with h and k, stretch it or turn it over with a, and reflect it in
          the y-axis with the toggle. The new rule, and where the vertex or corner has gone, are beside the graph.
        </p>
        <GraphTransformer />
      </Interactive>

      <h2 className="text-h4">Reflections and stretches</h2>
      <Definition term="Reflections">
        <p>
          The graph of <Tex>{"y = -f(x)"}</Tex> is <Tex>{"y = f(x)"}</Tex> reflected in the x-axis: every output changes
          sign, so <Tex>{"(a, b)"}</Tex> goes to <Tex>{"(a, -b)"}</Tex>. The graph of <Tex>{"y = f(-x)"}</Tex> is
          reflected in the y-axis: <Tex>{"(a, b)"}</Tex> goes to <Tex>{"(-a, b)"}</Tex>.
        </p>
      </Definition>
      <Example name="Both reflections">
        <p>
          Take <Tex>{"f(x) = (x - 2)^2"}</Tex>, with vertex <Tex>{"(2, 0)"}</Tex>. Then{" "}
          <Tex>{"-f(x) = -(x - 2)^2"}</Tex> opens downwards from the same vertex, while{" "}
          <Tex>{"f(-x) = (-x - 2)^2 = (x + 2)^2"}</Tex> has its vertex at <Tex>{"(-2, 0)"}</Tex>, the mirror image.
        </p>
      </Example>
      <Slot id="rf-reflect" />
      <Definition term="Stretch">
        <p>
          For a positive number <Tex>{"a"}</Tex>, the graph of <Tex>{"y = af(x)"}</Tex> is <Tex>{"y = f(x)"}</Tex>{" "}
          stretched vertically, away from the x-axis, by a factor of <Tex>{"a"}</Tex>: <Tex>{"(p, q)"}</Tex> goes to{" "}
          <Tex>{"(p, aq)"}</Tex>. A factor below 1 squashes it. A negative <Tex>{"a"}</Tex> stretches by its size and
          reflects in the x-axis too.
        </p>
      </Definition>
      <Picture>
        <p>
          A vertical stretch, or a reflection in the x-axis, never moves a root: an output of 0 stays 0 when multiplied
          by anything. A reflection in the y-axis mirrors the roots, so <Tex>{"x = 3"}</Tex> becomes{" "}
          <Tex>{"x = -3"}</Tex>. And a reflection in the diagonal line <Tex>{"y = x"}</Tex>, which swaps every point{" "}
          <Tex>{"(a, b)"}</Tex> for <Tex>{"(b, a)"}</Tex>, turns the graph of a function into the graph of its inverse.
        </p>
      </Picture>
      <Slot id="rf-stretch" />
      <Check>
        <p>
          Describe how to move <Tex>{"y = x^2"}</Tex> to get <Tex>{"y = -(x + 1)^2 + 4"}</Tex>, and find the highest
          point of the new graph.
        </p>
        <Answer>
          <p>
            Move it 1 to the left, reflect it in the x-axis, then move it 4 up. The vertex goes from{" "}
            <Tex>{"(0, 0)"}</Tex> to <Tex>{"(-1, 0)"}</Tex>, stays there when the graph turns over, and rises to{" "}
            <Tex>{"(-1, 4)"}</Tex>, which is now the highest point, as the parabola opens downwards.
          </p>
        </Answer>
      </Check>

      <Next>
        <p>
          That completes Functions and graphs. You can now treat a rule as a function, draw it, read lines and parabolas
          from their equations, chain and undo functions, and move graphs about.
        </p>
        <NextLesson id="py-lists">
          Back to Python: many values kept in one list, in order, each reached by its position, so a loop can visit
          every one.
        </NextLesson>
        <p>
          <strong className="font-medium">Exponents and logarithms.</strong> The next maths module meets the functions
          that grow by multiplying, <Tex>{"y = 2^x"}</Tex>, and the logarithm, the inverse that undoes them.
        </p>
        <p>
          <strong className="font-medium">Normalising data.</strong> Before training, data is often shifted so its mean
          is 0 and scaled so its spread is 1: a translation and a stretch, as here, applied to numbers instead of a
          graph.
        </p>
      </Next>
    </>
  );
}

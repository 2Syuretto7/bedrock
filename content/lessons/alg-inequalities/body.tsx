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
import { Tex } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { DistanceLine, FlipLine } from "@/components/viz/lazy";

/** Algebra, lesson 5: linear inequalities, interval notation, and inequalities with absolute values. */
export default function Body() {
  return (
    <>
      <p>
        Formulas and algebraic fractions ended with equations, each answered by one number or by none. Change the = to a{" "}
        {"<"} and the answer is a whole stretch of the number line: a lift that holds 600 kg takes any load up to 600
        kg, not one load exactly. This lesson solves such inequalities, writes their answers in the notation the rest of
        mathematics uses, and reads <Tex>{"|x - a| < b"}</Tex> as a statement about distance, which is how limits are
        written later on.
      </p>

      <h2 className="text-h4">Solving an inequality</h2>
      <Definition term="Inequality">
        <p>
          An <em>inequality</em> compares two expressions with <Tex>{"<"}</Tex> (less than), <Tex>{">"}</Tex> (greater
          than), <Tex>{"\\leq"}</Tex> (less than or equal to) or <Tex>{"\\geq"}</Tex> (greater than or equal to). Its
          solutions are usually a whole stretch of the number line: <Tex>{"x < 6"}</Tex> is solved by 5, by 5.9, by{" "}
          <Tex>{"-100"}</Tex> and by every other number below 6, but not by 6 itself.
        </p>
      </Definition>
      <p>
        Solving one is almost the same as solving an equation. Adding or taking away the same number on both sides keeps
        an inequality true, and so does multiplying or dividing both sides by the same positive number. Multiplying by a
        negative number is different. <Tex>{"2 < 5"}</Tex> is true, but multiply both sides by <Tex>{"-1"}</Tex> and you
        get <Tex>{"-2"}</Tex> and <Tex>{"-5"}</Tex>, and now <Tex>{"-2 > -5"}</Tex>. The order has turned round.
      </p>
      <Theorem name="Multiplying by a negative number">
        <p>
          If <Tex>{"a < b"}</Tex> and <Tex>{"k < 0"}</Tex>, then <Tex>{"ka > kb"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Since <Tex>{"a < b"}</Tex>, the difference <Tex>{"b - a"}</Tex> is positive. A negative number times a
          positive one is negative, so <Tex>{"k(b - a) < 0"}</Tex>, that is <Tex>{"kb - ka < 0"}</Tex>. Adding{" "}
          <Tex>{"ka"}</Tex> to both sides, which keeps the order, gives <Tex>{"kb < ka"}</Tex>, or{" "}
          <Tex>{"ka > kb"}</Tex>. Dividing by a negative number is multiplying by its reciprocal, which is also
          negative, so it turns the order round too.
        </p>
      </Proof>
      <Principle name="Solving an inequality">
        <p>
          Use the moves for an equation. Each time you multiply or divide both sides by a negative number, turn the sign
          round: <Tex>{"<"}</Tex> becomes <Tex>{">"}</Tex>, and <Tex>{"\\leq"}</Tex> becomes <Tex>{"\\geq"}</Tex>.
        </p>
      </Principle>
      <Interactive name="Turn it round">
        <p className="text-body text-ink-secondary">
          Choose two numbers and a move to make to both. Watch which moves keep the order and which turn it round.
        </p>
        <FlipLine />
      </Interactive>
      <Example name="Two inequalities">
        <p>
          <Tex>{"3x - 5 < 13"}</Tex>: add 5, <Tex>{"3x < 18"}</Tex>; divide by 3, <Tex>{"x < 6"}</Tex>. The largest
          integer that works is 5.
        </p>
        <p>
          <Tex>{"5 - 3x \\leq 11"}</Tex>: take 5, <Tex>{"-3x \\leq 6"}</Tex>; divide by <Tex>{"-3"}</Tex> and turn the
          sign, <Tex>{"x \\geq -2"}</Tex>. Check with <Tex>{"x = 0"}</Tex>, which should work: <Tex>{"5 \\leq 11"}</Tex>
          , true. And <Tex>{"x = -3"}</Tex>, which should not: <Tex>{"14 \\leq 11"}</Tex>, false.
        </p>
      </Example>
      <Slot id="in-solve" />
      <Check>
        <p>
          Solve <Tex>{"4 - 3x \\geq 10"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"x \\leq -2"}</Tex>. Take 4 from both sides: <Tex>{"-3x \\geq 6"}</Tex>. Divide by <Tex>{"-3"}</Tex>,
            turning the sign round: <Tex>{"x \\leq -2"}</Tex>. Check <Tex>{"x = -2"}</Tex>: <Tex>{"4 + 6 = 10"}</Tex>,
            which is at least 10.
          </p>
        </Answer>
      </Check>
      <Slot id="in-flip" />
      <p>
        Two inequalities at once, such as <Tex>{"-3 < 2x + 1 \\leq 9"}</Tex>, are solved together by doing the same to
        all three parts: take 1, <Tex>{"-4 < 2x \\leq 8"}</Tex>; divide by 2, <Tex>{"-2 < x \\leq 4"}</Tex>. The
        integers in it are <Tex>{"-1, 0, 1, 2, 3"}</Tex> and 4: six of them, since <Tex>{"-2"}</Tex> is left out and 4
        is let in.
      </p>
      <Gap>
        <p>
          Never multiply both sides by something whose sign you do not know, such as <Tex>{"x"}</Tex> itself. If{" "}
          <Tex>{"x"}</Tex> might be positive or negative, you do not know whether to turn the sign round, and the two
          cases have to be taken separately.
        </p>
      </Gap>
      <Slot id="in-double" />
      <p>
        In Python, a <Code>for</Code> loop with an <Code>if</Code> can count the integers in a range that satisfy an
        inequality, and <Code>break</Code> can stop at the first one. Solving it by algebra first tells you what the
        loop should find.
      </p>
      <Slot id="in-python" />

      <h2 className="text-h4">Interval notation</h2>
      <p>
        The solutions of <Tex>{"-2 < x \\leq 4"}</Tex> fill the stretch of the number line from <Tex>{"-2"}</Tex> to 4,
        with 4 in it and <Tex>{"-2"}</Tex> left out. On a number line, a filled circle marks an end that is in, and a
        hollow one an end that is out. Interval notation says the same in a few characters.
      </p>
      <Definition term="Interval">
        <p>
          An <em>interval</em> is every number between two ends. A square bracket means the end is in, and a round one
          that it is out:
        </p>
        <ul className="flex flex-col gap-1">
          <li>
            <Tex>{"[a, b]"}</Tex> is <Tex>{"a \\leq x \\leq b"}</Tex>, and <Tex>{"(a, b)"}</Tex> is{" "}
            <Tex>{"a < x < b"}</Tex>;
          </li>
          <li>
            <Tex>{"[a, b)"}</Tex> is <Tex>{"a \\leq x < b"}</Tex>, and <Tex>{"(a, b]"}</Tex> is{" "}
            <Tex>{"a < x \\leq b"}</Tex>;
          </li>
          <li>
            <Tex>{"(a, \\infty)"}</Tex> is <Tex>{"x > a"}</Tex>, and <Tex>{"(-\\infty, b]"}</Tex> is{" "}
            <Tex>{"x \\leq b"}</Tex>.
          </li>
        </ul>
        <p>
          The symbol <Tex>{"\\infty"}</Tex>, infinity, says the interval has no end on that side. It is not a number
          that <Tex>{"x"}</Tex> can equal, so its bracket is always round.
        </p>
      </Definition>
      <p>
        So <Tex>{"-2 < x \\leq 4"}</Tex> is <Tex>{"(-2, 4]"}</Tex>, and the solutions of <Tex>{"5 - 3x \\leq 11"}</Tex>{" "}
        from earlier, <Tex>{"x \\geq -2"}</Tex>, are <Tex>{"[-2, \\infty)"}</Tex>.
      </p>
      <Slot id="iv-write" />
      <p>
        Two conditions joined by <em>and</em> keep only the numbers that pass both: the overlap of two intervals.{" "}
        <Tex>{"x > 1"}</Tex> and <Tex>{"x \\leq 6"}</Tex> overlap in <Tex>{"(1, 6]"}</Tex>. Two joined by <em>or</em>{" "}
        keep the numbers that pass either: everything in one interval or the other, written with <Tex>{"\\cup"}</Tex>,
        read union. <Tex>{"x < -1"}</Tex> or <Tex>{"x \\geq 3"}</Tex> is{" "}
        <Tex>{"(-\\infty, -1) \\cup [3, \\infty)"}</Tex>.
      </p>
      <Check>
        <p>
          Write <Tex>{"x \\geq -5"}</Tex> and <Tex>{"x < 2"}</Tex> as one interval, then say how many integers it holds.
        </p>
        <Answer>
          <p>
            <Tex>{"[-5, 2)"}</Tex>: square at <Tex>{"-5"}</Tex>, which is in, and round at 2, which is out. Its integers
            are <Tex>{"-5"}</Tex> to 1, seven of them.
          </p>
        </Answer>
      </Check>
      <Slot id="iv-combine" />

      <h2 className="text-h4">Inequalities with absolute values</h2>
      <p>
        The absolute value <Tex>{"|x|"}</Tex> is the distance from <Tex>{"x"}</Tex> to 0. In the same way,{" "}
        <Tex>{"|x - a|"}</Tex> is the distance from <Tex>{"x"}</Tex> to <Tex>{"a"}</Tex>: <Tex>{"|7 - 3| = 4"}</Tex> and{" "}
        <Tex>{"|-1 - 3| = 4"}</Tex>, and both 7 and <Tex>{"-1"}</Tex> are 4 away from 3. So <Tex>{"|x - 3| < 4"}</Tex>{" "}
        asks for the numbers less than 4 away from 3: those between <Tex>{"-1"}</Tex> and 7.
      </p>
      <Theorem name="Within a distance">
        <p>
          For any number <Tex>{"a"}</Tex> and any <Tex>{"b > 0"}</Tex>, <Tex>{"|x - a| < b"}</Tex> exactly when{" "}
          <Tex>{"a - b < x < a + b"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take the two cases for the sign of <Tex>{"x - a"}</Tex>. If <Tex>{"x \\geq a"}</Tex>, then{" "}
          <Tex>{"|x - a| = x - a"}</Tex>, and <Tex>{"x - a < b"}</Tex> says <Tex>{"x < a + b"}</Tex>; and{" "}
          <Tex>{"x \\geq a > a - b"}</Tex> already. If <Tex>{"x < a"}</Tex>, then <Tex>{"|x - a| = a - x"}</Tex>, and{" "}
          <Tex>{"a - x < b"}</Tex> says <Tex>{"x > a - b"}</Tex>; and <Tex>{"x < a < a + b"}</Tex> already. In each case{" "}
          <Tex>{"|x - a| < b"}</Tex> holds exactly when <Tex>{"a - b < x < a + b"}</Tex>, and every <Tex>{"x"}</Tex>{" "}
          falls in one of the two cases.
        </p>
      </Proof>
      <p>
        The same cases give the other three. <Tex>{"|x - a| \\leq b"}</Tex> is the closed interval{" "}
        <Tex>{"[a - b, a + b]"}</Tex>. <Tex>{"|x - a| > b"}</Tex>, more than <Tex>{"b"}</Tex> away, is the two outer
        pieces: <Tex>{"x < a - b"}</Tex> or <Tex>{"x > a + b"}</Tex>, that is{" "}
        <Tex>{"(-\\infty, a - b) \\cup (a + b, \\infty)"}</Tex>.
      </p>
      <Interactive name="Within a distance">
        <p className="text-body text-ink-secondary">
          Choose the centre <Tex>{"a"}</Tex>, the distance <Tex>{"b"}</Tex> and the comparison, and see the set on the
          line, then move <Tex>{"x"}</Tex> to test a point. Try <Tex>{"b = 0"}</Tex> with each comparison.
        </p>
        <DistanceLine />
      </Interactive>
      <Example name="Make the coefficient 1 first">
        <p>
          <Tex>{"|2x - 6| \\leq 4"}</Tex>. Since <Tex>{"|2x - 6| = 2|x - 3|"}</Tex>, divide by 2:{" "}
          <Tex>{"|x - 3| \\leq 2"}</Tex>, so <Tex>{"1 \\leq x \\leq 5"}</Tex>, the interval <Tex>{"[1, 5]"}</Tex>.
        </p>
        <p>
          <Tex>{"|x + 1| > 3"}</Tex>. Read <Tex>{"x + 1"}</Tex> as <Tex>{"x - (-1)"}</Tex>: more than 3 away from{" "}
          <Tex>{"-1"}</Tex>, so <Tex>{"x < -4"}</Tex> or <Tex>{"x > 2"}</Tex>, which is{" "}
          <Tex>{"(-\\infty, -4) \\cup (2, \\infty)"}</Tex>.
        </p>
      </Example>
      <Slot id="ab-solve" />
      <Gap>
        <p>
          A distance is never negative, so <Tex>{"|x - a| < 0"}</Tex> has no solution at all and{" "}
          <Tex>{"|x - a| \\geq 0"}</Tex> holds for every <Tex>{"x"}</Tex>. The theorem is for <Tex>{"b > 0"}</Tex>: look
          at the sign of <Tex>{"b"}</Tex> before using it.
        </p>
      </Gap>
      <p>
        Read the other way, an interval with a centre is an absolute value inequality. <Tex>{"(2, 10)"}</Tex> has its
        centre at 6 and reaches 4 either side, so it is <Tex>{"|x - 6| < 4"}</Tex>. Saying that <Tex>{"x"}</Tex> is
        within <Tex>{"b"}</Tex> of <Tex>{"a"}</Tex> is how a tolerance is written: a part made to 50 mm, give or take
        0.1, has <Tex>{"|x - 50| \\leq 0.1"}</Tex>.
      </p>
      <Slot id="ab-distance" />

      <Next>
        <NextLesson id="alg-simultaneous">
          Two unknowns need two equations. Simultaneous equations solves a pair together, by substitution and by
          elimination.
        </NextLesson>
        <p>
          <strong className="font-medium">The domain of a function, soon after.</strong> The numbers a function may be
          given, such as every <Tex>{"x \\geq 0"}</Tex> for a square root, are written as intervals.
        </p>
        <p>
          <strong className="font-medium">Limits, later on.</strong> A sequence tends to a limit <Tex>{"L"}</Tex> when
          its terms end up within any distance you name of <Tex>{"L"}</Tex>, and that is said as{" "}
          <Tex>{"|u_n - L| < \\varepsilon"}</Tex>. Calculus defines the limit of a function with two inequalities of
          this kind, one for <Tex>{"x"}</Tex> and one for <Tex>{"f(x)"}</Tex>.
        </p>
        <p>
          <strong className="font-medium">Optimisation, later still.</strong> Inequalities describe limits on what is
          allowed, such as a budget or a capacity. Much of optimisation, including how a model is trained within
          constraints, is finding the best point that satisfies a set of them.
        </p>
      </Next>
    </>
  );
}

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
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { InductionChain } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 5: induction, strong induction and recursive definitions. */
export default function Body() {
  return (
    <>
      <p>
        A claim about every natural number cannot be checked case by case: there is always another case. Induction
        proves it in two finite pieces. Show it holds for the first number; show that whenever it holds for one number,
        it holds for the next. Then it holds for the first, so for the second, so for the third, and on without end,
        like a line of dominoes where the first is pushed and each knocks over the next.
      </p>

      <h2 className="text-h4">Induction</h2>
      <Principle name="Proof by induction">
        <p>
          To prove a statement <Tex>{"P(n)"}</Tex> for every integer <Tex>{"n \\ge b"}</Tex>, prove two things. The base
          case: <Tex>{"P(b)"}</Tex>. The inductive step: for every <Tex>{"n \\ge b"}</Tex>, if <Tex>{"P(n)"}</Tex> then{" "}
          <Tex>{"P(n + 1)"}</Tex>. In the step, <Tex>{"P(n)"}</Tex> is assumed, and called the inductive hypothesis; the
          work is to reach <Tex>{"P(n + 1)"}</Tex> from it.
        </p>
      </Principle>
      <Theorem name="The sum of the first n">
        <p>
          For every <Tex>{"n \\ge 1"}</Tex>, <Tex>{"1 + 2 + \\cdots + n = \\dfrac{n(n + 1)}{2}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Base case, <Tex>{"n = 1"}</Tex>: the left side is 1 and the right side is{" "}
          <Tex>{"\\frac{1 \\times 2}{2} = 1"}</Tex>. Inductive step: suppose{" "}
          <Tex>{"1 + 2 + \\cdots + n = \\frac{n(n + 1)}{2}"}</Tex> for some <Tex>{"n \\ge 1"}</Tex>. Then{" "}
          <Tex>{"1 + 2 + \\cdots + n + (n + 1) = \\frac{n(n + 1)}{2} + (n + 1) = \\frac{(n + 1)(n + 2)}{2}"}</Tex>,
          which is the claim for <Tex>{"n + 1"}</Tex>. By induction the claim holds for every <Tex>{"n \\ge 1"}</Tex>.
        </p>
      </Proof>
      <Example name="Divisibility">
        <p>
          3 divides <Tex>{"4^n - 1"}</Tex> for every <Tex>{"n \\ge 0"}</Tex>. Base: <Tex>{"4^0 - 1 = 0"}</Tex>, a
          multiple of 3. Step: if <Tex>{"4^n - 1 = 3k"}</Tex>, then{" "}
          <Tex>{"4^{n+1} - 1 = 4 \\cdot 4^n - 1 = 4(4^n - 1) + 3 = 3(4k + 1)"}</Tex>. The trick is to find the case for{" "}
          <Tex>{"n"}</Tex> inside the case for <Tex>{"n + 1"}</Tex>, so that the hypothesis can be used.
        </p>
      </Example>
      <Interactive name="The chain of cases">
        <p className="text-body text-ink-secondary">
          Choose a claim and a base case. The table tests the claim for <Tex>{"n"}</Tex> from 0 to 12, and whether each
          step from <Tex>{"n"}</Tex> to <Tex>{"n + 1"}</Tex> holds there. Find the base case that makes{" "}
          <Tex>{"2^n > n^2"}</Tex> work, and see what goes wrong with the last two claims.
        </p>
        <InductionChain />
      </Interactive>
      <Gap>
        <p>
          Both halves are needed. <Tex>{"n = n + 1"}</Tex> has a step that holds for every <Tex>{"n"}</Tex>, but no case
          to start from, so it proves nothing. <Tex>{"n^2 - n + 11"}</Tex> is prime for <Tex>{"n"}</Tex> = 0 to 10 but
          not at 11, which is <Tex>{"121 = 11^2"}</Tex>: many true cases with no step are not a proof.
        </p>
      </Gap>
      <Slot id="in-sums" />
      <Example name="An inequality">
        <p>
          <Tex>{"2^n > n^2"}</Tex> for every <Tex>{"n \\ge 5"}</Tex>. Base: <Tex>{"2^5 = 32 > 25"}</Tex>. Step: suppose{" "}
          <Tex>{"2^n > n^2"}</Tex> with <Tex>{"n \\ge 5"}</Tex>. Then{" "}
          <Tex>{"2^{n+1} = 2 \\cdot 2^n > 2n^2 = n^2 + n^2"}</Tex>, and <Tex>{"n^2 \\ge 3n > 2n + 1"}</Tex> once{" "}
          <Tex>{"n \\ge 3"}</Tex>, so <Tex>{"2^{n+1} > n^2 + 2n + 1 = (n + 1)^2"}</Tex>. The step works from{" "}
          <Tex>{"n = 3"}</Tex>, but the claim is false at 3 and at 4, where <Tex>{"2^4 = 16 = 4^2"}</Tex>. The base case
          must be a case that is true and from which the step works: here 5.
        </p>
      </Example>
      <Slot id="in-ineq" />
      <Check>
        <p>
          A proof that <Tex>{"n! > 3^n"}</Tex> has the step: if <Tex>{"n! > 3^n"}</Tex> then{" "}
          <Tex>{"(n + 1)! = (n + 1) \\, n! > (n + 1) \\, 3^n"}</Tex>. For which <Tex>{"n"}</Tex> does that give{" "}
          <Tex>{"(n + 1)! > 3^{n+1}"}</Tex>, and where must the base case be?
        </p>
        <Answer>
          <p>
            It needs <Tex>{"n + 1 \\ge 3"}</Tex>, so the step works from <Tex>{"n = 2"}</Tex>. But the claim is false
            for <Tex>{"n"}</Tex> up to 6 (<Tex>{"6! = 720 < 729"}</Tex>), and first true at 7, where{" "}
            <Tex>{"5040 > 2187"}</Tex>. So the base case is <Tex>{"n = 7"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Strong induction</h2>
      <Principle name="Strong induction">
        <p>
          In strong induction, the step assumes the claim for every case from the base up to <Tex>{"n"}</Tex>,{" "}
          <Tex>{"P(b), P(b + 1), \\dots, P(n)"}</Tex>, and proves <Tex>{"P(n + 1)"}</Tex>. It proves no more than
          ordinary induction does, but it lets the step lean on any earlier case, not only the one just before. When the
          step reaches back <Tex>{"k"}</Tex> cases, it needs <Tex>{"k"}</Tex> base cases to start from.
        </p>
      </Principle>
      <Theorem name="Products of primes">
        <p>
          Every integer <Tex>{"n \\ge 2"}</Tex> is a product of one or more primes.
        </p>
      </Theorem>
      <Proof>
        <p>
          By strong induction from <Tex>{"n = 2"}</Tex>, which is prime. Suppose every integer from 2 to{" "}
          <Tex>{"n"}</Tex> is a product of primes, and look at <Tex>{"n + 1"}</Tex>. Two cases cover it: it is prime or
          it is not. If it is prime, it is a product of one prime. If not, <Tex>{"n + 1 = ab"}</Tex> with{" "}
          <Tex>{"2 \\le a, b \\le n"}</Tex>; by the hypothesis <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> are products of
          primes, so <Tex>{"ab"}</Tex> is too. Ordinary induction would not do: knowing about <Tex>{"n"}</Tex> alone
          says nothing about the factors <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>.
        </p>
      </Proof>
      <p>
        The same proof reads as a proof by contradiction. If some integer of 2 or more were not a product of primes,
        there would be a smallest such <Tex>{"m"}</Tex>. It is not prime, so <Tex>{"m = ab"}</Tex> with <Tex>{"a"}</Tex>{" "}
        and <Tex>{"b"}</Tex> between 2 and <Tex>{"m - 1"}</Tex>, and as they are smaller than <Tex>{"m"}</Tex>, both are
        products of primes, and so is <Tex>{"m"}</Tex>. That contradicts the choice of <Tex>{"m"}</Tex>, so there is no
        such integer.
      </p>
      <Example name="Breaking a bar">
        <p>
          A bar of chocolate made of <Tex>{"n"}</Tex> squares is broken into single squares, each break splitting one
          piece in two. However it is done, it takes <Tex>{"n - 1"}</Tex> breaks. By strong induction on{" "}
          <Tex>{"n"}</Tex>: one square needs no breaks. A bar of <Tex>{"n \\ge 2"}</Tex> squares is first broken into
          pieces of <Tex>{"a"}</Tex> and <Tex>{"n - a"}</Tex> squares, both smaller, which by the hypothesis take{" "}
          <Tex>{"a - 1"}</Tex> and <Tex>{"n - a - 1"}</Tex> breaks: <Tex>{"1 + (a - 1) + (n - a - 1) = n - 1"}</Tex> in
          all. The step leans on two earlier cases, and it cannot know in advance which.
        </p>
      </Example>
      <Slot id="si-strong" />
      <Check>
        <p>
          Every amount of 8 or more can be paid exactly in 3s and 5s. A strong induction proof steps from{" "}
          <Tex>{"n - 3"}</Tex> to <Tex>{"n"}</Tex>, adding a 3. Which amounts must be its base cases?
        </p>
        <Answer>
          <p>
            8, 9 and 10: <Tex>{"3 + 5"}</Tex>, <Tex>{"3 + 3 + 3"}</Tex> and <Tex>{"5 + 5"}</Tex>. Each amount from 11 on
            is 3 more than one at least 8, so it is reached from one of these three.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Recursive definitions</h2>
      <Definition term="Recursive definition">
        <p>
          A sequence can be defined by its first values and a rule that gives each later value from earlier ones. The
          Fibonacci numbers are <Tex>{"F_0 = 0"}</Tex>, <Tex>{"F_1 = 1"}</Tex> and{" "}
          <Tex>{"F_n = F_{n-1} + F_{n-2}"}</Tex> for <Tex>{"n \\ge 2"}</Tex>: 0, 1, 1, 2, 3, 5, 8, 13, and on. A claim
          about them is proved by strong induction with two base cases, since each value leans on the two before it.
        </p>
      </Definition>
      <Example name="Fibonacci grows slower than doubling">
        <p>
          <Tex>{"F_n < 2^n"}</Tex> for every <Tex>{"n \\ge 0"}</Tex>. Bases: <Tex>{"F_0 = 0 < 1"}</Tex> and{" "}
          <Tex>{"F_1 = 1 < 2"}</Tex>. Step, for <Tex>{"n \\ge 1"}</Tex>: if <Tex>{"F_n < 2^n"}</Tex> and{" "}
          <Tex>{"F_{n-1} < 2^{n-1}"}</Tex>, then{" "}
          <Tex>{"F_{n+1} = F_n + F_{n-1} < 2^n + 2^{n-1} < 2^n + 2^n = 2^{n+1}"}</Tex>.
        </p>
      </Example>
      <Definition term="Recursively defined set">
        <p>
          A set can be defined the same way: some starting elements, and rules that build new elements from ones already
          in the set. The set is everything the rules reach in finitely many steps, and nothing else. The balanced
          strings of brackets are defined by: the empty string is balanced, and if <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex>{" "}
          are balanced, so is <Tex>{"(u)v"}</Tex>. So <Tex>{"()"}</Tex>, <Tex>{"()()"}</Tex> and <Tex>{"(())"}</Tex> are
          balanced, and <Tex>{")("}</Tex> is not.
        </p>
      </Definition>
      <Principle name="Structural induction">
        <p>
          To prove every element of a recursively defined set has a property, prove that the starting elements have it,
          and that each rule, given elements with the property, builds one with it. This is strong induction on the
          number of steps an element takes to build. Every balanced string has as many opening brackets as closing ones:
          the empty string has none of each, and if <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> are level, then{" "}
          <Tex>{"(u)v"}</Tex> adds one of each. Since every element is built in finitely many steps, listing the
          elements built in 0 steps, then in 1, then in 2, and on, lists the whole set: a set of finite things defined
          this way is countable.
        </p>
      </Principle>
      <Slot id="rd-define" />
      <Principle name="Recursion is induction">
        <p>
          A recursive function is right for every input for the same reason. If its base cases return the right answers,
          and each other call returns the right answer whenever the smaller calls it makes do, then by strong induction
          on the size of the input it is right every time. And it stops, because each call is on a smaller input and the
          inputs cannot shrink for ever.
        </p>
      </Principle>
      <Example name="A recursive total">
        <CodeBlock>{`def total(xs):
    if not xs:
        return 0
    return xs[0] + total(xs[1:])`}</CodeBlock>
        <p>
          <Code>total(xs)</Code> returns the sum of <Code>xs</Code>, by induction on its length. Base: the empty list
          gives 0, its sum. Step: if the function is right on every list of length <Tex>{"n"}</Tex>, a list of length{" "}
          <Tex>{"n + 1"}</Tex> gives its first element plus the sum of the other <Tex>{"n"}</Tex>, which is its sum. The
          same function also counts its own calls by a recursion: a list of length <Tex>{"n"}</Tex> makes{" "}
          <Tex>{"n + 1"}</Tex> calls, one for each shorter list down to the empty one.
        </p>
      </Example>
      <Slot id="rd-programs" />
      <Check>
        <CodeBlock>{`def half(n):
    if n == 0:
        return 0
    return half(n - 2) + 1`}</CodeBlock>
        <p>
          For which whole numbers <Tex>{"n"}</Tex> does <Code>half(n)</Code> stop, and what does induction prove it
          returns?
        </p>
        <Answer>
          <p>
            It stops exactly for the even <Tex>{"n \\ge 0"}</Tex>: from an odd or negative <Tex>{"n"}</Tex> the calls
            step past 0 and never reach the base case, until Python gives up with a RecursionError. On the even numbers,
            induction in steps of 2 proves it returns <Tex>{"n/2"}</Tex>: <Code>half(0)</Code> is 0, and{" "}
            <Code>half(n)</Code> is <Tex>{"(n - 2)/2 + 1 = n/2"}</Tex>. A proof that a recursion is right says which
            inputs it covers.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="in-prove" />

      <Next>
        <NextLesson id="dm-recurrences">
          Recurrences solved: a recursive definition turned into a formula for its <Tex>{"n"}</Tex>-th term, by
          unrolling it and proving the guess by induction, and the characteristic equation that gives Fibonacci&rsquo;s
          numbers in closed form.
        </NextLesson>
        <p>
          <strong className="font-medium">Loops that stay right.</strong> A loop invariant is induction on the passes of
          a loop: true before the first pass, and kept by every pass. Proofs that an algorithm works, or how many steps
          it takes, are inductions of this kind.
        </p>
      </Next>
    </>
  );
}

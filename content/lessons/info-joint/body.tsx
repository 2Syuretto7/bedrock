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
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { EntropyDiagram } from "@/components/viz/lazy";

/** Information theory, lesson 2: joint and conditional entropy, the chain rule, and why conditioning never raises entropy. */
export default function Body() {
  return (
    <>
      <p>
        You have measured how unsure you are about one variable. Now take two. Seeing one often tells you something
        about the other: a wet umbrella says a good deal about the weather. How much is left to find out, once you have
        seen it?
      </p>

      <h2 className="text-h4">Two at once</h2>
      <p>A pair is a random variable too. Its values are pairs, and its chances are the joint ones.</p>
      <Definition term="Joint entropy">
        <p>
          The <em>joint entropy</em> of <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> is the entropy of the pair:{" "}
          <Tex>{"H(X, Y) = \\sum_{x, y} p(x, y)\\log\\frac{1}{p(x, y)}"}</Tex>.
        </p>
      </Definition>
      <p>
        Once <Tex>{"Y = y"}</Tex> is known, the chances of <Tex>{"X"}</Tex> become <Tex>{"p(x \\mid y)"}</Tex>, and
        those have an entropy of their own, <Tex>{"H(X \\mid Y = y)"}</Tex>. Average it over what <Tex>{"Y"}</Tex> might
        be.
      </p>
      <Definition term="Conditional entropy">
        <p>
          The <em>conditional entropy</em> of <Tex>{"X"}</Tex> given <Tex>{"Y"}</Tex> is
        </p>
        <TexBlock>
          {
            "\\begin{aligned} H(X \\mid Y) &= \\sum_y p(y)\\,H(X \\mid Y = y) \\\\ &= \\sum_{x, y} p(x, y)\\log\\frac{1}{p(x \\mid y)}. \\end{aligned}"
          }
        </TexBlock>
        <p>
          It is the surprise that <Tex>{"X"}</Tex> still holds, on average, for someone who has seen <Tex>{"Y"}</Tex>.
        </p>
      </Definition>
      <Example name="Rain and an umbrella">
        <p>
          It rains half the time, and when it rains a friend carries an umbrella half the time. They never carry it on a
          dry day. The pairs have chances <Tex>{"\\frac14, \\frac14"}</Tex> and <Tex>{"\\frac12"}</Tex>, so{" "}
          <Tex>{"H(X, Y) = 1.5"}</Tex> bits, where <Tex>{"X"}</Tex> is the weather and <Tex>{"Y"}</Tex> the umbrella.
        </p>
        <p>
          Given rain, <Tex>{"Y"}</Tex> is a fair coin, 1 bit. Given a dry day it is certain, 0 bits. So{" "}
          <Tex>{"H(Y \\mid X) = \\frac12 \\cdot 1 + \\frac12 \\cdot 0 = 0.5"}</Tex>.
        </p>
        <p>
          The other way round, an umbrella means rain for sure. With none, which has chance <Tex>{"\\frac34"}</Tex>,
          rain has chance <Tex>{"\\frac13"}</Tex>. So <Tex>{"H(X \\mid Y) = \\frac34 h(\\tfrac13) \\approx 0.689"}</Tex>
          .
        </p>
      </Example>
      <Gap>
        <p>
          <Tex>{"H(X \\mid Y)"}</Tex> and <Tex>{"H(Y \\mid X)"}</Tex> are different numbers. And{" "}
          <Tex>{"H(X \\mid Y)"}</Tex> is an average over the values of <Tex>{"Y"}</Tex>, while{" "}
          <Tex>{"H(X \\mid Y = y)"}</Tex> belongs to one of them.
        </p>
      </Gap>
      <p>
        Two extremes are worth keeping in mind. If <Tex>{"Y"}</Tex> decides <Tex>{"X"}</Tex>, then{" "}
        <Tex>{"H(X \\mid Y) = 0"}</Tex>. If they are independent, seeing <Tex>{"Y"}</Tex> changes nothing, and{" "}
        <Tex>{"H(X \\mid Y) = H(X)"}</Tex>.
      </p>
      <Check>
        <p>
          <Tex>{"X"}</Tex> is one throw of a fair die, and <Tex>{"Y"}</Tex> says whether it is even. How many bits are
          left in the throw once <Tex>{"Y"}</Tex> is known?
        </p>
        <Answer>
          <p>
            <Tex>{"\\log 3 \\approx 1.585"}</Tex> bits. Whichever it is, three equally likely faces are left.
          </p>
        </Answer>
      </Check>
      <Slot id="jt-joint" />

      <h2 className="text-h4">The chain rule</h2>
      <p>
        In the example <Tex>{"H(X) = 1"}</Tex>, <Tex>{"H(Y \\mid X) = 0.5"}</Tex>, and the pair has 1.5. That is no
        accident.
      </p>
      <Theorem name="The chain rule for entropy">
        <p>
          <Tex>{"H(X, Y) = H(X) + H(Y \\mid X) = H(Y) + H(X \\mid Y)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Since <Tex>{"p(x, y) = p(x)\\,p(y \\mid x)"}</Tex>, the surprise of a pair is a sum:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} \\log\\frac{1}{p(x, y)} = {}& \\log\\frac{1}{p(x)} \\\\ &+ \\log\\frac{1}{p(y \\mid x)}. \\end{aligned}"
          }
        </TexBlock>
        <p>
          Multiply by <Tex>{"p(x, y)"}</Tex> and sum over all pairs. The left side gives <Tex>{"H(X, Y)"}</Tex>, and the
          last term <Tex>{"H(Y \\mid X)"}</Tex>. In the middle one, summing over <Tex>{"y"}</Tex> first turns{" "}
          <Tex>{"p(x, y)"}</Tex> into <Tex>{"p(x)"}</Tex>, which leaves <Tex>{"H(X)"}</Tex>. Swap the letters for the
          second form.
        </p>
      </Proof>
      <p>Use it again and again, and a long message is paid for one symbol at a time, each given those before it:</p>
      <TexBlock>
        {
          "\\begin{aligned} &H(X_1, \\dots, X_n) \\\\ &\\quad = H(X_1) + H(X_2 \\mid X_1) + \\cdots \\\\ &\\qquad + H(X_n \\mid X_1, \\dots, X_{n-1}). \\end{aligned}"
        }
      </TexBlock>
      <p>A language model works through a text in exactly this order.</p>
      <Interactive name="Splitting a pair">
        <p className="text-body text-ink-secondary">
          Both bars are the entropy of the pair, cut in the two ways the chain rule allows. Then learn a value of{" "}
          <Tex>{"Y"}</Tex>. For the rare alarm, hearing it ring leaves you less sure than you were.
        </p>
        <EntropyDiagram />
      </Interactive>
      <Theorem name="Conditioning never raises entropy">
        <p>
          <Tex>{"H(X \\mid Y) \\le H(X)"}</Tex>, with equality exactly when <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are
          independent.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write both as sums over the pairs with <Tex>{"p(x, y) > 0"}</Tex>, and note that{" "}
          <Tex>{"\\frac{p(x)}{p(x \\mid y)} = \\frac{p(x)p(y)}{p(x, y)}"}</Tex>. Then
        </p>
        <TexBlock>
          {
            "\\begin{aligned} &H(X \\mid Y) - H(X) \\\\ &= \\sum_{x, y} p(x, y)\\log\\frac{p(x)p(y)}{p(x, y)} \\\\ &\\le \\frac{1}{\\ln 2}\\sum_{x, y} p(x, y)\\left(\\frac{p(x)p(y)}{p(x, y)} - 1\\right), \\end{aligned}"
          }
        </TexBlock>
        <p>
          by <Tex>{"\\ln t \\le t - 1"}</Tex>. The last sum is <Tex>{"\\sum p(x)p(y) - 1"}</Tex> over those pairs, which
          is at most <Tex>{"1 - 1 = 0"}</Tex>.
        </p>
        <p>
          Equality needs <Tex>{"p(x, y) = p(x)p(y)"}</Tex> on every one of those pairs, and the products over them to
          add to 1, so that they are 0 on all the others. Together that is independence.
        </p>
      </Proof>
      <p>
        With the chain rule this says <Tex>{"H(X, Y) \\le H(X) + H(Y)"}</Tex>: a pair never holds more than its parts,
        and holds as much only when they are independent. So <Tex>{"n"}</Tex> independent copies of <Tex>{"X"}</Tex>{" "}
        have entropy <Tex>{"nH(X)"}</Tex>.
      </p>
      <Gap>
        <p>
          The theorem is about the average. One value of <Tex>{"Y"}</Tex> can leave you less sure than before. A machine
          is broken one time in eight, so you are fairly sure it works. Then an alarm rings, and half of its alarms are
          false. Now it is a coin toss.
        </p>
      </Gap>
      <Principle name="Functions cannot add entropy">
        <p>
          If <Tex>{"Y = g(X)"}</Tex>, then <Tex>{"H(Y \\mid X) = 0"}</Tex>, so{" "}
          <Tex>{"H(X) = H(X, Y) = H(Y) + H(X \\mid Y) \\ge H(Y)"}</Tex>. A program that expands a random seed of 128
          bits into a gigabyte of numbers has made at most 128 bits of entropy.
        </p>
      </Principle>
      <Check>
        <p>
          <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are independent fair coins, and <Tex>{"Z"}</Tex> says whether they
          match. What is <Tex>{"H(X, Y, Z)"}</Tex>?
        </p>
        <Answer>
          <p>
            2 bits. <Tex>{"Z"}</Tex> is decided by the pair, so it adds nothing. Any two of the three are independent,
            yet all three together hold only 2 bits, not 3.
          </p>
        </Answer>
      </Check>
      <Slot id="jt-chain" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="jt-prove" />

      <Next>
        <NextLesson id="info-kl">
          The proof above compared one distribution with another, <Tex>{"p(x, y)"}</Tex> with <Tex>{"p(x)p(y)"}</Tex>,
          and found a quantity that is never negative. Give it a name, and it becomes the loss of nearly every
          classifier and language model.
        </NextLesson>
        <p>
          <strong className="font-medium">Decision trees.</strong> At each step a tree asks the question{" "}
          <Tex>{"Y"}</Tex> that leaves the least <Tex>{"H(X \\mid Y)"}</Tex> about the label <Tex>{"X"}</Tex>. The drop
          from <Tex>{"H(X)"}</Tex> is called the information gain.
        </p>
        <p>
          <strong className="font-medium">Longer contexts.</strong> More text before a word can only lower, on average,
          the entropy left in it. That is why models are given as long a context as they can use.
        </p>
      </Next>
    </>
  );
}

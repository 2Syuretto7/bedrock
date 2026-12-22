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
import { ChannelLab } from "@/components/viz/lazy";

/** Information theory, lesson 5: mutual information, data processing, noisy channels and the coding theorem. */
export default function Body() {
  return (
    <>
      <p>
        A message crosses a noisy line and arrives a little changed. What you hear still says something about what was
        sent. This lesson measures how much, shows that nothing done afterwards can add to it, and finds how fast you
        can talk over such a line and still be understood.
      </p>

      <h2 className="text-h4">What one says about the other</h2>
      <Definition term="Mutual information">
        <p>
          The <em>mutual information</em> of <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> is the divergence of the product of
          their distributions from the joint one,
        </p>
        <TexBlock>{"I(X; Y) = \\sum_{x, y} p(x, y)\\log\\frac{p(x, y)}{p(x)\\,p(y)}."}</TexBlock>
      </Definition>
      <Theorem name="Four ways to write it">
        <p>
          <Tex>{"I(X; Y)"}</Tex> is the entropy that learning <Tex>{"Y"}</Tex> removes from <Tex>{"X"}</Tex>, and the
          other way round:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} &I(X; Y) \\\\ &\\quad = H(X) - H(X \\mid Y) \\\\ &\\quad = H(Y) - H(Y \\mid X) \\\\ &\\quad = H(X) + H(Y) - H(X, Y). \\end{aligned}"
          }
        </TexBlock>
        <p>
          It is at least 0, and 0 exactly when <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are independent.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"\\frac{p(x, y)}{p(x)p(y)} = \\frac{p(x \\mid y)}{p(x)}"}</Tex>, whose logarithm is{" "}
          <Tex>{"\\log\\frac{1}{p(x)} - \\log\\frac{1}{p(x \\mid y)}"}</Tex>. Its average over the pairs is{" "}
          <Tex>{"H(X) - H(X \\mid Y)"}</Tex>. The definition treats <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> alike, which
          gives the second line, and the chain rule turns either into the third. The last claim is Gibbs&apos;
          inequality.
        </p>
      </Proof>
      <p>
        So what <Tex>{"X"}</Tex> says about <Tex>{"Y"}</Tex> is exactly what <Tex>{"Y"}</Tex> says about{" "}
        <Tex>{"X"}</Tex>. It is at most the smaller of the two entropies, and <Tex>{"I(X; X) = H(X)"}</Tex>.
      </p>
      <Example name="No correlation, plenty of information">
        <p>
          Let <Tex>{"X"}</Tex> be <Tex>{"-1"}</Tex>, 0 or 1, equally likely, and <Tex>{"Y = X^2"}</Tex>. The covariance
          is <Tex>{"E[X^3] - E[X]E[X^2] = 0"}</Tex>. But <Tex>{"X"}</Tex> decides <Tex>{"Y"}</Tex>, so{" "}
          <Tex>{"I(X; Y) = H(Y) = h(\\frac13) \\approx 0.918"}</Tex> bits. Covariance sees straight lines. Mutual
          information sees any link at all.
        </p>
      </Example>
      <p>
        For densities, use <Tex>{"h"}</Tex> in place of <Tex>{"H"}</Tex>. The unit cancels in the difference, so it
        never depends on how things are measured. If <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> are jointly normal with
        correlation <Tex>{"\\rho"}</Tex>, knowing <Tex>{"Y"}</Tex> multiplies the variance of <Tex>{"X"}</Tex> by{" "}
        <Tex>{"1 - \\rho^2"}</Tex>, so <Tex>{"I(X; Y) = -\\frac12\\ln(1 - \\rho^2)"}</Tex> nats.
      </p>
      <Principle name="An average of divergences">
        <p>
          <Tex>{"I(X; Y) = \\sum_y p(y)\\,D\\big(p(x \\mid y) \\,\\|\\, p(x)\\big)"}</Tex>: how far, on average, seeing{" "}
          <Tex>{"Y"}</Tex> moves what you believe about <Tex>{"X"}</Tex>. A variational autoencoder charges for each
          input&apos;s divergence from one fixed normal. Averaged over the inputs, that charge is at least the
          information the code carries about its input.
        </p>
      </Principle>
      <Check>
        <p>
          <Tex>{"X"}</Tex> and <Tex>{"N"}</Tex> are independent fair bits, and <Tex>{"Y = X \\oplus N"}</Tex> is 1 when
          they differ. What is <Tex>{"I(X; Y)"}</Tex>, and what does it become once <Tex>{"N"}</Tex> is known?
        </p>
        <Answer>
          <p>
            0 bits: whatever <Tex>{"X"}</Tex> is, <Tex>{"Y"}</Tex> is a fair coin. With <Tex>{"N"}</Tex> in hand,{" "}
            <Tex>{"Y"}</Tex> gives <Tex>{"X"}</Tex> exactly, 1 bit. That is the one-time pad: the key is{" "}
            <Tex>{"N"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="mu-mutual" />

      <h2 className="text-h4">Processing cannot add</h2>
      <p>
        Suppose <Tex>{"Z"}</Tex> is made from <Tex>{"Y"}</Tex> alone, by any rule or any noise, without another look at{" "}
        <Tex>{"X"}</Tex>. Then <Tex>{"X \\to Y \\to Z"}</Tex> is a Markov chain: given <Tex>{"Y"}</Tex>, the other two
        are independent.
      </p>
      <Theorem name="The data processing inequality">
        <p>
          If <Tex>{"X \\to Y \\to Z"}</Tex> is a Markov chain, then <Tex>{"I(X; Z) \\le I(X; Y)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Once <Tex>{"Y"}</Tex> is known, <Tex>{"Z"}</Tex> says nothing more about <Tex>{"X"}</Tex>, so{" "}
          <Tex>{"H(X \\mid Y) = H(X \\mid Y, Z)"}</Tex>. Forgetting <Tex>{"Y"}</Tex> cannot lower the entropy that is
          left, so <Tex>{"H(X \\mid Y, Z) \\le H(X \\mid Z)"}</Tex>. Together{" "}
          <Tex>{"H(X \\mid Y) \\le H(X \\mid Z)"}</Tex>. Take both sides away from <Tex>{"H(X)"}</Tex>.
        </p>
      </Proof>
      <Example name="Sharpening a photograph">
        <p>
          A face is photographed from too far away and then sharpened by a program. The scene, the photograph and the
          sharpened picture form a chain. The program may draw a crisp face, but it holds no more about who was there
          than the blurred one did. The rest comes from the faces it was trained on.
        </p>
      </Example>
      <Principle name="What layers are for">
        <p>
          The layers of a network form a chain too, so a later layer never knows more about the input than an earlier
          one. What it can do is throw away what does not matter, and put the rest in a form the last layer can use. An
          encrypted file holds every bit of the original, and is no use without the key.
        </p>
      </Principle>
      <Gap>
        <p>
          The theorem needs <Tex>{"Z"}</Tex> to see <Tex>{"X"}</Tex> through <Tex>{"Y"}</Tex> alone. A second
          photograph, or a connection that skips past <Tex>{"Y"}</Tex>, is another road to <Tex>{"X"}</Tex>, and breaks
          the chain.
        </p>
      </Gap>
      <Check>
        <p>
          A model reads a report only through a summary that can be one of 1,024 texts. At most how many bits can its
          answer hold about the report?
        </p>
        <Answer>
          <p>
            10. The summary has at most <Tex>{"\\log 1024 = 10"}</Tex> bits of entropy, so it says at most that much
            about the report, and the answer says no more than the summary.
          </p>
        </Answer>
      </Check>
      <Slot id="mu-processing" />

      <h2 className="text-h4">Noisy channels</h2>
      <Definition term="Channel">
        <p>
          A <em>channel</em> takes an input <Tex>{"X"}</Tex> and gives an output <Tex>{"Y"}</Tex> with fixed chances{" "}
          <Tex>{"p(y \\mid x)"}</Tex>, afresh at each use. The <em>symmetric channel</em> flips a bit with chance{" "}
          <Tex>{"f"}</Tex>. The <em>erasure channel</em> replaces it by a question mark with chance{" "}
          <Tex>{"\\varepsilon"}</Tex>.
        </p>
      </Definition>
      <p>The noise is given, but how often you send each input is up to you. So ask for the best you can do.</p>
      <Definition term="Capacity">
        <p>
          The <em>capacity</em> of a channel is <Tex>{"C = \\max_{p(x)} I(X; Y)"}</Tex>, in bits for each use.
        </p>
      </Definition>
      <Theorem name="Two capacities">
        <p>
          The symmetric channel has capacity <Tex>{"1 - h(f)"}</Tex>, and the erasure channel{" "}
          <Tex>{"1 - \\varepsilon"}</Tex>. Both are reached by sending 0 and 1 equally often.
        </p>
      </Theorem>
      <Proof>
        <p>
          On the symmetric channel <Tex>{"H(Y \\mid X) = h(f)"}</Tex> whatever is sent, so{" "}
          <Tex>{"I(X; Y) = H(Y) - h(f) \\le 1 - h(f)"}</Tex>. With equal inputs <Tex>{"Y"}</Tex> is a fair bit, and the
          bound is reached.
        </p>
        <p>
          On the erasure channel a bit that arrives is certain. One that is erased leaves <Tex>{"X"}</Tex> as open as it
          was, since erasure is equally likely for both inputs. So <Tex>{"H(X \\mid Y) = \\varepsilon H(X)"}</Tex>, and{" "}
          <Tex>{"I(X; Y) = (1 - \\varepsilon)H(X) \\le 1 - \\varepsilon"}</Tex>, reached when <Tex>{"H(X) = 1"}</Tex>.
        </p>
      </Proof>
      <Interactive name="A noisy line">
        <p className="text-body text-ink-secondary">
          Choose a channel and its noise, then move the input until the dot is at the top of the curve. When only 1s
          flip, is a fair coin still the best input?
        </p>
        <ChannelLab />
      </Interactive>
      <p>
        Flips are worse than erasures, because you do not know where they are. At <Tex>{"f = 0.11"}</Tex> half the
        capacity is gone. At <Tex>{"f = \\frac12"}</Tex> nothing gets through. And at <Tex>{"f = 1"}</Tex> everything
        does: a line that always lies is as good as one that never does.
      </p>
      <Check>
        <p>
          A keyboard has 26 letters, and each key prints its own letter or the next one round, with equal chances. What
          is its capacity?
        </p>
        <Answer>
          <p>
            <Tex>{"H(Y \\mid X) = 1"}</Tex> always, and <Tex>{"H(Y)"}</Tex> is at most <Tex>{"\\log 26"}</Tex>, so{" "}
            <Tex>{"C = \\log 26 - 1 = \\log 13"}</Tex>. You can reach it with no mistakes at all: use every second
            letter.
          </p>
        </Answer>
      </Check>
      <Slot id="mu-channels" />

      <h2 className="text-h4">Talking without mistakes</h2>
      <p>
        Say everything three times and take the majority. With <Tex>{"f = 0.1"}</Tex> a bit is then wrong only when two
        or three copies flip, with chance <Tex>{"3 \\cdot 0.1^2 \\cdot 0.9 + 0.1^3 = 0.028"}</Tex>. Repeat more and the
        mistakes fade, but so does the speed. It looks as if perfect speech must be infinitely slow.
      </p>
      <Definition term="Rate">
        <p>
          A code that turns <Tex>{"k"}</Tex> message bits into <Tex>{"n"}</Tex> uses of a channel has <em>rate</em>{" "}
          <Tex>{"\\frac kn"}</Tex>. Repeating three times has rate <Tex>{"\\frac13"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Channel coding (Shannon, 1948)">
        <p>
          For any rate below the capacity <Tex>{"C"}</Tex> there are codes, with long enough blocks, whose chance of a
          mistake is as small as you like. For any rate above <Tex>{"C"}</Tex> there are none.
        </p>
      </Theorem>
      <Principle name="Why it is true, in outline">
        <p>
          Take the symmetric channel. In a long block of <Tex>{"n"}</Tex> bits the law of large numbers makes the total
          surprise of the flips close to <Tex>{"n\\,h(f)"}</Tex>. So a likely pattern of flips has a chance of about{" "}
          <Tex>{"2^{-n\\,h(f)}"}</Tex>, and there are about <Tex>{"2^{n\\,h(f)}"}</Tex> of them. Each codeword arrives
          as one of about that many words, its cloud.
        </p>
        <p>
          There are <Tex>{"2^n"}</Tex> words in all. Clouds that do not overlap can be told apart, and there is room for
          about
        </p>
        <TexBlock>{"\\frac{2^n}{2^{n\\,h(f)}} = 2^{n(1 - h(f))} = 2^{nC}"}</TexBlock>
        <p>
          of them: enough to name <Tex>{"nC"}</Tex> message bits, and no more. Shannon showed that codewords picked at
          random hardly overlap at any rate below <Tex>{"C"}</Tex>.
        </p>
      </Principle>
      <p>
        For rates above <Tex>{"C"}</Tex> the data processing inequality does the work. Message, codeword, output and
        guess form a chain, so the guess holds at most <Tex>{"nC"}</Tex> bits about the message. A message of more bits
        than that must sometimes be guessed wrong.
      </p>
      <Gap>
        <p>
          The theorem says that good codes exist, and not how to decode them: comparing with every codeword takes{" "}
          <Tex>{"2^{nC}"}</Tex> steps. It took until the 1990s to find codes that come close to capacity and can be
          decoded quickly. Mobile phones and Wi-Fi use them now.
        </p>
      </Gap>
      <Check>
        <p>
          A link loses one packet in five, and the receiver can see which are missing. What is the least number of
          packets that will carry 800 packets of data, in the long run?
        </p>
        <Answer>
          <p>
            1000. It is an erasure channel with capacity 0.8, and <Tex>{"\\frac{800}{0.8} = 1000"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="mu-coding" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mu-prove" />

      <Next>
        <NextLesson id="info-coding">
          Turn from noise to waste. With a perfect line, how few bits can a message take? Build the best code there is,
          and prove that entropy is the limit.
        </NextLesson>
        <p>
          <strong className="font-medium">Learning without labels.</strong> Contrastive methods train two views of the
          same thing to say as much as they can about each other. Their loss is a lower bound on a mutual information.
        </p>
        <p>
          <strong className="font-medium">Choosing what to measure.</strong> The best next experiment is the one whose
          result has the most mutual information with what you want to know.
        </p>
      </Next>
    </>
  );
}

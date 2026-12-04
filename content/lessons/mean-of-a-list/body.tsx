import { Answer, Check, Definition, Example, Gap, Interactive, Next, Picture, Proof, Theorem } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { RunningYourCode } from "@/components/lesson/running-your-code";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { FairShares } from "@/components/viz/fair-shares";

/** The mean of a list: each idea, then a question on it, then the next idea. */
export default function Body() {
  return (
    <>
        <p>
          You train the same small model three times, changing nothing but the random seed. The runs end with losses of
          2.1, 1.9 and 2.3. A colleague asks what loss the model reaches. None of the three numbers is the answer, and
          reading out all three is not an answer either. You need one number that fairly stands for the list.
        </p>
        <p>
          The usual choice is the mean. By the end of this lesson you will know what it is, why it is fair, where it
          misleads, and you will have written it in Python, with tests that check it.
        </p>

        <h2 className="text-h4">Fair shares</h2>
        <p>
          Start with something you can hold. Four friends have 3, 5, 6 and 10 sweets. They decide to share fairly, so
          they put every sweet into one bowl and deal them back out, one at a time, until the bowl is empty.
        </p>
        <Picture>
          <p>
            The bowl holds <Tex>{"3 + 5 + 6 + 10 = 24"}</Tex> sweets, and dealt between four friends that is{" "}
            <Tex>{"24 \\div 4 = 6"}</Tex> each. Nobody gained or lost anything as a group: the total is still 24. Only
            the spread changed. Six is the <em>fair share</em>, and the fair share is the mean.
          </p>
        </Picture>
        <Slot id="mean-share" />

        <h2 className="text-h4">The definition</h2>
        <p>
          Pooling is adding, and dealing out is dividing by how many there are. That is the whole idea, written once
          and for all:
        </p>
        <Definition term="Mean">
          <p>
            The mean of a list of numbers is their sum divided by how many numbers there are. For numbers{" "}
            <Tex>{"x_1, x_2, \\ldots, x_n"}</Tex>:
          </p>
          <TexBlock>{"\\bar{x} = \\frac{1}{n} \\sum_{i=1}^{n} x_i"}</TexBlock>
        </Definition>
        <p>
          Read the symbols aloud. <Tex>{"\\bar{x}"}</Tex>, said &ldquo;x bar&rdquo;, is the mean. The large sigma,{" "}
          <Tex>{"\\sum"}</Tex>, means &ldquo;add up&rdquo;: add every <Tex>{"x_i"}</Tex> as <Tex>{"i"}</Tex> runs from 1
          to <Tex>{"n"}</Tex>. Then <Tex>{"\\frac{1}{n}"}</Tex> divides the total by the count. The notation says
          nothing the sweets did not.
        </p>
        <Theorem name="The mean balances">
          <p>
            The distances above the mean and below it cancel exactly:{" "}
            <Tex>{"\\sum_{i=1}^{n} (x_i - \\bar{x}) = 0"}</Tex>.
          </p>
        </Theorem>
        <Proof>
          <p>
            Split the sum in two. Adding up <Tex>{"x_i"}</Tex> gives the total, which is <Tex>{"n \\bar{x}"}</Tex> by
            the definition of the mean. Adding up <Tex>{"\\bar{x}"}</Tex> once for each of the <Tex>{"n"}</Tex> numbers
            gives <Tex>{"n \\bar{x}"}</Tex> too. So the sum is <Tex>{"n \\bar{x} - n \\bar{x} = 0"}</Tex>.
          </p>
        </Proof>
        <Interactive name="Fair shares">
          <p className="text-body text-ink-secondary">
            Give the friends more or fewer sweets, or add a friend. The line is the fair share, and what sits above it
            always fills the gaps below.
          </p>
          <FairShares />
        </Interactive>
        <Slot id="mean-formula" />

        <h2 className="text-h4">Worked examples</h2>
        <Example name="Three numbers">
          <p>
            The mean of 2, 4 and 9 is <Tex>{"\\frac{2 + 4 + 9}{3} = \\frac{15}{3} = 5"}</Tex>. Notice that 5 is not in
            the list. A mean need not be one of the numbers it summarises.
          </p>
        </Example>
        <Example name="Negative numbers">
          <p>
            The mean of <Tex>{"-3, 1, 2"}</Tex> and <Tex>{"4"}</Tex> is <Tex>{"\\frac{-3 + 1 + 2 + 4}{4} = \\frac{4}{4} = 1"}</Tex>
            . Negative numbers pull the sum down, and so the mean, exactly as a debt would in the bowl of sweets.
          </p>
        </Example>
        <Example name="Working backwards">
          <p>
            Five numbers have a mean of 8. Then they add up to <Tex>{"5 \\times 8 = 40"}</Tex>, because dealing 40
            out to five gives 8 each. Knowing the mean and the count tells you the sum, even when you do not know the
            numbers. Use that in the next question.
          </p>
        </Example>
        <Check>
          <p>Four test scores have a mean of 70. A fifth score, 95, is added. What is the mean of all five?</p>
          <Answer>
            <p>
              75. The four add up to <Tex>{"4 \\times 70 = 280"}</Tex>, so the five add up to{" "}
              <Tex>{"280 + 95 = 375"}</Tex>, and <Tex>{"375 \\div 5 = 75"}</Tex>.
            </p>
          </Answer>
        </Check>
        <Slot id="mean-missing" />

        <h2 className="text-h4">The mean in Python</h2>
        <p>
          Python has the two pieces built in. <Code>sum(xs)</Code> adds up a list, and <Code>len(xs)</Code> counts its
          items. So the mean is one line.
        </p>
        <CodeBlock label="mean.py">{`xs = [2, 4, 9]
print(sum(xs) / len(xs))`}</CodeBlock>
        <p>
          The sum is 15 and the count is 3. Before you run anything, read the next piece of code and decide exactly what
          it prints, down to the last character.
        </p>
        <Slot id="mean-print" />

        <h2 className="text-h4">Where it breaks</h2>
        <p>
          The mean is fair to every number in the list, and that is also its weakness: one extreme number gets its full
          say. Salaries are the classic case. If a company has nine people on modest pay and one founder on a fortune,
          the mean salary describes nobody who works there.
        </p>
        <Check>
          <p>
            Nine people at a company earn ₹20,000 a month each, and the founder earns ₹2,00,000. What is the mean
            monthly pay?
          </p>
          <Answer>
            <p>
              ₹38,000. The total is <Tex>{"9 \\times 20{,}000 + 2{,}00{,}000 = 3{,}80{,}000"}</Tex>, shared among 10.
              That is nearly twice what nine of the ten earn, and a fifth of what the tenth earns.
            </p>
          </Answer>
        </Check>
        <Slot id="mean-outlier" />
        <p>
          The median, the middle number once the list is sorted, is not dragged this way. A later lesson on describing
          data takes it up. For now, when a mean looks surprising, look for one number far from the rest.
        </p>
        <Gap>
          <p>
            An empty list has no mean. There is nothing to share and nobody to share it with, so the division is by
            zero, and that is undefined. Code that takes a mean must decide what to do with an empty list, and the honest
            choice is to refuse.
          </p>
        </Gap>
        <Slot id="mean-empty" />

        <h2 className="text-h4">Write it</h2>
        <p>
          Now write the mean as a function, so any list can use it. Your function should refuse an empty list by
          raising <Code>ValueError</Code>, with a message that says why, rather than letting Python stop with a
          confusing division error.
        </p>
        <RunningYourCode />
        <Slot id="lab-mean" />
        <p>
          Back to the training runs. A single run logs its loss after every step, and step to step the numbers jump
          about. To see the trend, people plot the <em>running mean</em>: after each step, the mean of every loss so
          far. Each new point moves it a little, so the curve is smooth where the raw losses are noisy.
        </p>
        <Slot id="lab-running-mean" />

        <Next>
          <p>The mean comes back everywhere.</p>
          <p>
            <strong className="font-medium">Variance.</strong> Variance is the mean of squared distances from the mean:
            how far, on average, the numbers sit from their fair share.
          </p>
          <p>
            <strong className="font-medium">Mean squared error.</strong> The loss most models are trained on, mean
            squared error, is a mean.
          </p>
          <p>
            <strong className="font-medium">Normalisation and training logs.</strong> Batch normalisation subtracts a
            mean inside the network, and every training log you read is smoothed by a running mean like the one you just
            wrote.
          </p>
        </Next>
    </>
  );
}

import { Definition, Example, Gap, Picture } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";
import { RunningYourCode } from "@/components/lesson/running-your-code";
import { Tex, TexBlock } from "@/components/maths/tex";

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
        <Question
          id="mean-share"
          hints={["Pool them first: how many sweets are there altogether?", "Then deal the pool out equally between the three friends."]}
        >
          <p>Three friends have 2, 7 and 9 sweets. They pool them and share them out equally. How many sweets does each friend get?</p>
        </Question>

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
        <Question
          id="mean-formula"
          hints={["Add the three numbers first.", "Then divide by how many numbers there are."]}
        >
          <p>
            Write the mean of the three numbers <Tex>{"a"}</Tex>, <Tex>{"b"}</Tex> and <Tex>{"c"}</Tex>.
          </p>
        </Question>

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
        <Question
          id="mean-missing"
          hints={["If three numbers have a mean of 6, what must they add up to?", "Subtract the two numbers you know from that sum."]}
        >
          <p>
            The mean of 4, 8 and <Tex>{"x"}</Tex> is 6. What is <Tex>{"x"}</Tex>?
          </p>
        </Question>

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
        <Question
          id="mean-print"
          hints={["Work out sum(xs) and len(xs) first.", "Think about what kind of number the / operator gives in Python 3."]}
        >
          <p>What does this print?</p>
        </Question>

        <h2 className="text-h4">Where it breaks</h2>
        <p>
          The mean is fair to every number in the list, and that is also its weakness: one extreme number gets its full
          say. Salaries are the classic case. If a company has nine people on modest pay and one founder on a fortune,
          the mean salary describes nobody who works there.
        </p>
        <Question
          id="mean-outlier"
          hints={["Add the four numbers.", "Divide by four. The answer need not be a whole number."]}
        >
          <p>What is the mean of 1, 2, 3 and 100?</p>
        </Question>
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
        <Question
          id="mean-empty"
          hints={["What are sum([]) and len([])?"]}
        >
          <p>What happens when this runs?</p>
        </Question>

        <h2 className="text-h4">Write it</h2>
        <p>
          Now write the mean as a function, so any list can use it. Your function should refuse an empty list by
          raising <Code>ValueError</Code>, with a message that says why, rather than letting Python stop with a
          confusing division error.
        </p>
        <RunningYourCode />
        <CodeQuestion id="lab-mean">
          <p>
            Complete <Code>mean(xs)</Code> so that it returns the mean of the numbers in <Code>xs</Code>. If{" "}
            <Code>xs</Code> is empty, raise <Code>ValueError</Code>.
          </p>
        </CodeQuestion>
        <p>
          Back to the training runs. A single run logs its loss after every step, and step to step the numbers jump
          about. To see the trend, people plot the <em>running mean</em>: after each step, the mean of every loss so
          far. Each new point moves it a little, so the curve is smooth where the raw losses are noisy.
        </p>
        <CodeQuestion id="lab-running-mean">
          <p>
            Complete <Code>running_mean(xs)</Code> so that it returns a new list whose item <Code>i</Code> is the mean of
            the first <Code>i + 1</Code> numbers. For <Code>[2, 4, 9]</Code> that is <Code>[2, 3, 5]</Code>. An empty
            list gives an empty list, and <Code>xs</Code> itself must not change.
          </p>
        </CodeQuestion>

        <h2 className="text-h4">What this opens</h2>
        <p>
          The mean comes back everywhere. Variance is the mean of squared distances from the mean. The loss most models
          are trained on, mean squared error, is a mean. Batch normalisation subtracts a mean inside the network, and
          every training log you read is smoothed by a running mean like the one you just wrote.
        </p>
    </>
  );
}

import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { ErrorTravel } from "@/components/viz/lazy";

/** Files and errors, lesson 3: raising errors, and how they travel up the calls. */
export default function Body() {
  return (
    <>
      <p>
        The errors so far came from Python itself: <Code>int</Code> could not read a word, a list had no such index.
        Your own functions meet inputs they cannot use too: a negative age, an empty list, a growth rate of 0. Giving
        back an odd value such as <Code>-1</Code> or <Code>None</Code> lets the mistake slip on unseen, to fail later
        somewhere harder to find. Raising an error stops it where it happened, with a message that says what was wrong.
      </p>

      <h2 className="text-h4">Raising an error</h2>
      <Definition term="raise">
        <p>
          <Code>raise ValueError(&quot;age cannot be negative&quot;)</Code> makes a ValueError with that message and
          raises it there and then, as if a step had failed. The function stops at once and gives back no value at all.
          Choose the error that fits: ValueError for a value of the right type that cannot be used, TypeError for a
          value of the wrong type.
        </p>
      </Definition>
      <Example name="A doubling time">
        <CodeBlock>{`import math

def doubling_time(rate):
    if rate <= 0:
        raise ValueError("rate must be positive")
    return math.log(2) / math.log(1 + rate)`}</CodeBlock>
        <p>
          Something that grows by a share <Code>rate</Code> each year doubles when <Code>(1 + rate) ** t</Code> is 2,
          that is after <Code>ln 2 / ln(1 + rate)</Code> years: about 10.24 years at 7 per cent. At a rate of 0 nothing
          grows, <Code>math.log(1)</Code> is 0, and the formula would divide by zero. The check raises a clearer error
          first, and a negative rate, which would give a time that means nothing, is refused too.
        </p>
      </Example>
      <Principle name="Check first, then work">
        <p>
          Put the checks at the top of a function, each raising as soon as it finds a problem, the way an early return
          leaves early. The rest of the function can then take its input as good.
        </p>
      </Principle>
      <Gap>
        <p>
          raise stops the function at once, so nothing after it runs, apart from a finally around it: no return, no
          print. A call that raises gives no value, not even None, so a name it was to be assigned to keeps whatever it
          held before.
        </p>
      </Gap>
      <Slot id="ra-raise" />
      <Check>
        <p>What does this program print?</p>
        <CodeBlock>{`def half(n):
    if n % 2 == 1:
        raise ValueError("odd")
    return n // 2

try:
    print(half(10))
    print(half(7))
    print(half(4))
except ValueError as e:
    print("stopped:", e)`}</CodeBlock>
        <Answer>
          <p>
            <Code>5</Code>, then <Code>stopped: odd</Code>. <Code>half(7)</Code> raises, which skips the rest of the try
            block, so <Code>half(4)</Code> is never called.
          </p>
        </Answer>
      </Check>
      <Slot id="ra-check" />

      <h2 className="text-h4">Up the calls</h2>
      <Principle name="An error travels up">
        <p>
          When a function raises an error and does not catch it, the function stops and the error goes to the line that
          called it, as if that line had raised it. If the function with that line does not catch it either, it stops
          too, and so on back up the call stack, until a try catches the error or it leaves the program and stops it
          with a traceback.
        </p>
      </Principle>
      <Example name="Reading the traceback">
        <CodeBlock>{`def check(age):
    if age < 0:
        raise ValueError("age cannot be negative")
    return age


def average(ages):
    total = 0
    for a in ages:
        total += check(a)
    return total / len(ages)


print(average([30, -4, 25]))`}</CodeBlock>
        <CodeBlock>{`Traceback (most recent call last):
  File "main.py", line 14, in <module>
    print(average([30, -4, 25]))
          ~~~~~~~^^^^^^^^^^^^^^
  File "main.py", line 10, in average
    total += check(a)
             ~~~~~^^^
  File "main.py", line 3, in check
    raise ValueError("age cannot be negative")
ValueError: age cannot be negative`}</CodeBlock>
        <p>
          The traceback lists the calls the error passed through, the first call at the top: the program&rsquo;s line 14
          called <Code>average</Code>, whose line 10 called <Code>check</Code>, whose line 3 raised the error. Read the
          last line for what went wrong, then read upwards for how the program got there.
        </p>
      </Example>
      <Principle name="Raise low, catch high">
        <p>
          Catch an error in the function that knows what to do about it. <Code>check</Code> cannot know whether a bad
          age should be skipped or the whole average given up; <Code>average</Code>, or the program that called it, can.
          So the function that finds the problem raises, and a function further up catches.
        </p>
      </Principle>
      <Interactive name="Where the error is caught">
        <p className="text-body text-ink-secondary">
          Put the try nowhere, inside <Code>average</Code>&rsquo;s loop, or around the call, and see which frames the
          error leaves, where it stops, and what the program prints.
        </p>
        <ErrorTravel />
      </Interactive>
      <Slot id="ra-travel" />
      <Gap>
        <p>
          An except catches the errors it names from anywhere below it, however deep the call that raised them. That is
          what makes catching high work, and one more reason to keep a try block to the lines that need it.
        </p>
      </Gap>
      <TryIt id="ra-try-doubling">
        <p>
          Run it: each rate is tried in turn, and the two the function refuses are caught by the loop. Then take the try
          away and run it again, to see the traceback for the rate of 0.
        </p>
      </TryIt>
      <Check>
        <p>
          The program calls <Code>a()</Code>, <Code>a</Code> calls <Code>b()</Code> and <Code>b</Code> calls{" "}
          <Code>c()</Code>. <Code>c</Code> raises KeyError. <Code>b</Code> has a try that catches ValueError around its
          call to <Code>c</Code>, and <Code>a</Code> has one that catches KeyError around its call to <Code>b</Code>.
          Which functions stop part way, and which catches the error?
        </p>
        <Answer>
          <p>
            <Code>c</Code> stops at the raise and <Code>b</Code> stops at its call to <Code>c</Code>, as its except
            names a different error. <Code>a</Code> catches the KeyError and carries on after its try statement.
          </p>
        </Answer>
      </Check>
      <Slot id="ra-chain" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="ra-write" />

      <Next>
        <p>
          <strong className="font-medium">Data from files.</strong> Next in Python, reading a file of records into lists
          of tuples, a field at a time, and dealing with the lines that are wrong.
        </p>
        <p>
          <strong className="font-medium">Pythagoras&rsquo; theorem.</strong> Next in maths, the squares on the sides of
          a right-angled triangle, and the distance between two points.
        </p>
        <p>
          <strong className="font-medium">Errors that say what is wrong.</strong> PyTorch checks the shapes of the
          tensors at the top of a function and raises an error naming both shapes when they do not fit, so a mistake in
          a model is found on the line that made it, not hours later in a loss that makes no sense.
        </p>
      </Next>
    </>
  );
}

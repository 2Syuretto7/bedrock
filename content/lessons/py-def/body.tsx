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
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { CallMaker } from "@/components/viz/lazy";

/** Functions, lesson 1: defining functions, and parameters. */
export default function Body() {
  return (
    <>
      <p>
        You have called functions since your first program: <Code>print</Code>, <Code>len</Code>, <Code>round</Code>,{" "}
        <Code>abs</Code>. Each is a name for a piece of work, and brackets after the name make the work happen. Now you
        make your own. Write a piece of code once, give it a name, and run it wherever you need it, as often as you
        like.
      </p>

      <h2 className="text-h4">Defining and calling</h2>
      <Definition term="Function definition">
        <p>
          A line <Code>def name():</Code> followed by an indented body. Running the def line makes the function and
          gives it its name. It does not run the body. Calling the function, by writing <Code>name()</Code>, runs the
          body from top to bottom, and then the program carries on from just after the call.
        </p>
      </Definition>
      <Example name="Defined once, called twice">
        <CodeBlock>{`def divider():
    print("----------")

divider()
print("Results")
divider()`}</CodeBlock>
        <p>
          The def line runs first and prints nothing. The first call prints the dashes, then <Code>Results</Code> is
          printed, and the second call prints the dashes again: three lines in all.
        </p>
      </Example>
      <Picture>
        <p>
          A definition is a recipe written on a card. Writing the card cooks nothing. Each call is someone picking up
          the card and cooking it from the top, and the same card can be cooked as many times as you like.
        </p>
      </Picture>
      <Slot id="df-define" />
      <Gap>
        <p>
          Python runs a program from the top, so a function exists only once its def line has run. Calling it any
          earlier stops the program with <Code>NameError</Code>, exactly as using a variable before it is made does. A
          name without brackets, such as <Code>divider</Code> on its own, does not call the function either: it only
          names it. And a second def with the same name replaces the first, as a second assignment to a variable
          replaces its value.
        </p>
      </Gap>
      <Slot id="df-order" />
      <TryIt id="df-try-banner">
        <p>
          Run it. Then add a second function of your own that prints your name between two stars, and call it twice.
        </p>
      </TryIt>

      <h2 className="text-h4">Parameters</h2>
      <p>
        A function that always does exactly the same thing is useful, but one you can hand values to is far more so.
        Names between the brackets of the def line receive those values.
      </p>
      <Definition term="Parameter and argument">
        <p>
          A parameter is a name in the brackets of a def line. An argument is a value in the brackets of a call. Each
          call gives every parameter the value of its argument, and then runs the body with those values.
        </p>
      </Definition>
      <Example name="One function, many calls">
        <CodeBlock>{`def label(item, rupees):
    print(f"{item}: Rs {rupees}")

label("Chai", 15)
label("Vada pav", 25)`}</CodeBlock>
        <p>
          The first call runs the body with <Code>item</Code> as <Code>{`"Chai"`}</Code> and <Code>rupees</Code> as 15;
          the second with <Code>{`"Vada pav"`}</Code> and 25. It prints <Code>Chai: Rs 15</Code>, then{" "}
          <Code>Vada pav: Rs 25</Code>.
        </p>
      </Example>
      <Principle name="Arguments are matched by position">
        <p>
          The first argument goes to the first parameter, the second to the second, and so on, whatever the names
          involved. An argument can be any expression: Python works it out first, and the parameter gets its value.
        </p>
      </Principle>
      <Interactive name="Call a function">
        <p className="text-body text-ink-secondary">
          Choose a function and the arguments for its call. The readout shows the value each parameter takes, and the
          output pane what the call prints. Switch the call off to see what the definition alone does.
        </p>
        <CallMaker />
      </Interactive>
      <Slot id="df-params" />
      <Check>
        <p>What does this print?</p>
        <CodeBlock>{`def echo(sound):
    print(sound + sound)

echo("ta")
echo("dhin" * 2)`}</CodeBlock>
        <Answer>
          <p>
            <Code>tata</Code>, then <Code>dhindhindhindhin</Code>. In the second call the argument is worked out first,
            so <Code>sound</Code> is already <Code>{`"dhindhin"`}</Code> before the body doubles it again.
          </p>
        </Answer>
      </Check>
      <Gap>
        <p>
          A call must give every parameter a value. With too few arguments Python stops with{" "}
          <Code>TypeError: label() missing 1 required positional argument: &apos;rupees&apos;</Code>, and with too many,{" "}
          <Code>TypeError: label() takes 2 positional arguments but 3 were given</Code>. Both name the function, so a
          traceback points straight at the call to fix.
        </p>
      </Gap>
      <Slot id="df-count" />
      <Check>
        <p>
          A function is defined as <Code>def show(a, b):</Code> with <Code>print(a, b)</Code> as its body. The program
          sets <Code>b = 1</Code> and <Code>a = 2</Code>, then calls <Code>show(b, a)</Code>. What is printed?
        </p>
        <Answer>
          <p>
            <Code>1 2</Code>. Arguments are matched by position, not by name: the first argument, the value of{" "}
            <Code>b</Code>, goes to the first parameter, which happens to be called <Code>a</Code>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="df-write" />

      <Next>
        <NextLesson id="py-return">
          A function hands a value back to the line that called it, so a call can sit inside a calculation, just as{" "}
          <Code>len(word) + 1</Code> does.
        </NextLesson>
        <p>
          <strong className="font-medium">Functions in mathematics.</strong> In the next maths module, a function is a
          rule that gives one output for each input, written f(x). Python&apos;s functions are named after the same
          idea.
        </p>
        <p>
          <strong className="font-medium">Programs made of functions.</strong> Later in this module, small functions
          call one another, and one even calls itself, which is how large programs stay readable.
        </p>
      </Next>
    </>
  );
}

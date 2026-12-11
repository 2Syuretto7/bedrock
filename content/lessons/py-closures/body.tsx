import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { LoopClosures } from "@/components/viz/lazy";

/** Python in depth, lesson 3: closures, and the functions made in a loop that share its name. */
export default function Body() {
  return (
    <>
      <p>
        A function&rsquo;s local names usually last only as long as its call. But a function can make another function
        and return it, and the inner one can use the outer one&rsquo;s names. Python keeps those names alive for as long
        as the inner function lives. That one rule gives functions that remember, and it sets one trap, for functions
        made in a loop.
      </p>

      <h2 className="text-h4">Closures</h2>
      <Definition term="Closure">
        <p>
          A closure is a function defined inside another function that uses names from the outer one. When the outer
          function returns the inner one, the inner one keeps the outer names themselves, and reads whatever values they
          hold when it runs. Each call of the outer function makes a fresh inner function, with fresh names of its own.
        </p>
      </Definition>
      <Example name="A factor remembered">
        <CodeBlock>{`def make_multiplier(k):
    def times(x):
        return x * k
    return times

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(5), triple(5), double(triple(1)))`}</CodeBlock>
        <p>
          This prints <Code>10 15 6</Code>. The call <Code>make_multiplier(2)</Code> has returned by the time{" "}
          <Code>double(5)</Code> runs, but <Code>double</Code> still has its own <Code>k</Code>, which is 2, and{" "}
          <Code>triple</Code> has another, which is 3.
        </p>
      </Example>
      <Principle name="Changing an outer name: nonlocal">
        <p>
          A closure can read an outer name freely. But assigning to a name inside a function makes it local to that
          function, so <Code>total += x</Code> in the inner function refers to an inner <Code>total</Code> that has no
          value yet. <Code>nonlocal total</Code> at the top of the inner function says the name is the outer one, and
          assignments then change it.
        </p>
      </Principle>
      <Example name="A running total">
        <CodeBlock>{`def make_total():
    total = 0
    def add(x):
        nonlocal total
        total += x
        return total
    return add

add = make_total()
add(5)
print(add(3))`}</CodeBlock>
        <p>
          This prints 8: the first call makes <Code>total</Code> 5, and the second adds 3 to the same <Code>total</Code>
          . Without the <Code>nonlocal</Code> line, the first call stops with UnboundLocalError: cannot access local
          variable &lsquo;total&rsquo; where it is not associated with a value.
        </p>
      </Example>
      <Slot id="cz-closures" />
      <TryIt id="cz-try-counter">
        <p>
          Run it. The two counters count apart, because each call of <Code>make_counter</Code> made a fresh{" "}
          <Code>count</Code>. Then give <Code>make_counter</Code> a parameter <Code>start</Code>, so a counter can start
          from any number.
        </p>
      </TryIt>
      <Example name="Two functions, one name">
        <CodeBlock>{`def make_account():
    balance = 0
    def deposit(x):
        nonlocal balance
        balance += x
    def read():
        return balance
    return deposit, read

deposit, read = make_account()
deposit(30)
deposit(12)
print(read())`}</CodeBlock>
        <p>
          This prints 42. Both inner functions were made in the same call, so they share its one <Code>balance</Code>:
          what <Code>deposit</Code> changes, <Code>read</Code> sees. A second call of <Code>make_account</Code> would
          make a second pair, sharing a balance of their own.
        </p>
      </Example>
      <Check>
        <p>
          After <Code>fs = [make_multiplier(k) for k in range(1, 4)]</Code>, with <Code>make_multiplier</Code> as above,
          what is <Code>[f(10) for f in fs]</Code>?
        </p>
        <Answer>
          <p>
            <Code>[10, 20, 30]</Code>. Each call of <Code>make_multiplier</Code> has its own <Code>k</Code>, fixed when
            the call is made, so the three functions keep 1, 2 and 3.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Functions made in a loop</h2>
      <Principle name="A closure keeps the name, not the value">
        <p>
          An inner function does not copy an outer name&rsquo;s value when it is made. It keeps the name itself, and
          looks up its value each time it runs. So if the name changes after the function is made, the function sees the
          change. Python looks the name up late, when the function is called: this is called late binding.
        </p>
      </Principle>
      <Example name="The trap">
        <CodeBlock>{`fs = []
for i in range(3):
    fs.append(lambda x: x + i)

print([f(10) for f in fs])`}</CodeBlock>
        <p>
          This prints <Code>[12, 12, 12]</Code>, not <Code>[10, 11, 12]</Code>. The loop has one <Code>i</Code>, and all
          three lambdas keep that one name. They are called after the loop has finished, when <Code>i</Code> is 2. A
          list comprehension, <Code>[lambda x: x + i for i in range(3)]</Code>, falls into the same trap: its{" "}
          <Code>i</Code> is one name too.
        </p>
      </Example>
      <Interactive name="Functions made in a loop">
        <p className="text-body text-ink-secondary">
          Make the functions three ways, change how many, and give <Code>i</Code> a new value after the loop. The table
          says which name each function reads when it is called, and what it returns.
        </p>
        <LoopClosures />
      </Interactive>
      <Slot id="cz-late" />
      <Principle name="Three fixes">
        <p>
          Each fix gives every function a name of its own, holding the value <Code>i</Code> had on its pass. A default
          is worked out when the function is made: <Code>lambda x, i=i: x + i</Code>. A factory makes a fresh name on
          each call: <Code>def adder(k): return lambda x: x + k</Code>, then <Code>adder(i)</Code> in the loop. And{" "}
          <Code>functools.partial(f, i)</Code> makes a new function that calls <Code>f</Code> with <Code>i</Code>{" "}
          already given as its first argument, its value fixed there and then.
        </p>
      </Principle>
      <Gap>
        <p>
          A default is worked out once, when the <Code>def</Code> runs, not on each call. That is what makes{" "}
          <Code>i=i</Code> work, and what makes a list as a default dangerous: with <Code>def add(x, bag=[])</Code>,
          every call that leaves out <Code>bag</Code> appends to the same one list. Write <Code>bag=None</Code> and make
          a new list in the body when <Code>bag is None</Code>.
        </p>
      </Gap>
      <Slot id="lb-fix" />
      <Check>
        <p>
          A loop makes <Code>handlers[name] = lambda: print(name)</Code> for each <Code>name</Code> in{" "}
          <Code>[&quot;save&quot;, &quot;quit&quot;]</Code>. What does <Code>handlers[&quot;save&quot;]()</Code> print,
          and which one-word change to the lambda makes it print save?
        </p>
        <Answer>
          <p>
            It prints quit: both lambdas read the loop&rsquo;s one <Code>name</Code>, which is &quot;quit&quot; once the
            loop ends. Writing <Code>lambda name=name: print(name)</Code> keeps each name as a default.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="cz-write" />

      <Next>
        <NextLesson id="py-decorators">
          Functions that take a function and return a new one wrapped around it, written with closures: a tracer, a
          cache, and decorators that take arguments of their own.
        </NextLesson>
        <p>
          <strong className="font-medium">Callbacks.</strong> Training libraries are handed callbacks, functions to call
          after each step, and closures carry the state each callback needs: a best loss so far, a count of steps
          without improvement. A callback made in a loop is the place late binding bites.
        </p>
      </Next>
    </>
  );
}

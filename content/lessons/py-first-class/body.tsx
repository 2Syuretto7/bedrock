import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { SortByKey } from "@/components/viz/lazy";

/** Python in depth, lesson 2: functions as values, and any number of arguments. */
export default function Body() {
  return (
    <>
      <p>
        <Code>def</Code> makes a function and gives it a name, as <Code>=</Code> gives a name to a list. The function is
        a value, and the name is only a name for it: it can be given another name, put in a list, handed to another
        function, or returned from one. Much of Python&rsquo;s power comes from functions that take other functions,
        such as <Code>sorted</Code> with its <Code>key</Code>.
      </p>

      <h2 className="text-h4">Functions are values</h2>
      <Definition term="A function as a value">
        <p>
          The name of a function without brackets, such as <Code>len</Code>, is the function itself; with brackets,{" "}
          <Code>len(&quot;abc&quot;)</Code>, it is a call, and stands for what the call returns. So <Code>f = len</Code>{" "}
          makes <Code>f</Code> a second name for <Code>len</Code>, and <Code>f(&quot;abc&quot;)</Code> is 3. A function
          can be an argument, as <Code>len</Code> is in <Code>sorted(words, key=len)</Code>, and a return value.
        </p>
      </Definition>
      <Example name="Applying a function twice">
        <CodeBlock>{`def twice(f, x):
    return f(f(x))

def halve(n):
    return n // 2

print(twice(halve, 20), twice(str.upper, "ok"))`}</CodeBlock>
        <p>
          This prints <Code>5 OK</Code>. <Code>twice</Code> does not know what <Code>f</Code> is; it calls it, then
          calls it again on the answer. <Code>str.upper</Code> is the string method as a plain function of one string.
        </p>
      </Example>
      <Definition term="Lambda">
        <p>
          <Code>lambda x: x * x</Code> is a function written as an expression, with no name and no <Code>def</Code>: its
          parameters before the colon, and after it one expression, which is what it returns. It is for a small function
          used once, such as a key. <Code>square = lambda x: x * x</Code> works, but a function worth a name is clearer
          written with <Code>def</Code>.
        </p>
      </Definition>
      <Gap>
        <p>
          Passing <Code>f()</Code> where <Code>f</Code> was meant hands over what one call returned, not the function.{" "}
          <Code>sorted(words, key=len())</Code> stops with a TypeError before <Code>sorted</Code> even starts, because{" "}
          <Code>len()</Code> is called with nothing.
        </p>
      </Gap>
      <Slot id="fc-values" />
      <Principle name="Sorting by a key">
        <p>
          <Code>sorted(xs, key=f)</Code> works out <Code>f(x)</Code> for each item once, and puts the items in the order
          of those keys; the items themselves are not changed. <Code>min</Code> and <Code>max</Code> take a key too:{" "}
          <Code>max(words, key=len)</Code> is the longest word. <Code>reverse=True</Code> puts the largest keys first,
          and <Code>xs.sort(key=f)</Code> sorts a list where it stands.
        </p>
      </Principle>
      <Principle name="Sorting is stable">
        <p>
          Items with equal keys keep the order they had. So sorting runs by loss keeps runs with equal losses in the
          order they were logged, and sorting twice, first by a lesser key and then by the main one, sorts by both. With
          ties in a <Code>max</Code> or <Code>min</Code>, the first of them wins.
        </p>
      </Principle>
      <Interactive name="Sorting by a key">
        <p className="text-body text-ink-secondary">
          Choose a key, and turn <Code>reverse=True</Code> on and off. The table shows each word&rsquo;s key, as Python
          works it out, and where the word came in the list, so that you can see words with equal keys keep their order.
        </p>
        <SortByKey />
      </Interactive>
      <Slot id="fc-key" />
      <TryIt id="fc-try-sort">
        <p>
          Run it. Two runs have the same loss: which comes first in the sorted list, and which does <Code>min</Code>{" "}
          give? Then sort the runs by the length of their names, longest first.
        </p>
      </TryIt>
      <Check>
        <p>
          What does <Code>{`sorted(["v10", "v9", "v100"])`}</Code> give, and what does{" "}
          <Code>{`sorted(["v10", "v9", "v100"], key=lambda s: int(s[1:]))`}</Code> give?
        </p>
        <Answer>
          <p>
            <Code>{`['v10', 'v100', 'v9']`}</Code> and <Code>{`['v9', 'v10', 'v100']`}</Code>. Strings are compared a
            character at a time, so &quot;v1&quot; comes before &quot;v9&quot;, and &quot;v10&quot; before
            &quot;v100&quot;, which it begins. The key turns each name into the number after its v, and the names are
            put in the order of those numbers, but it is the names that come back.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Any number of arguments</h2>
      <Definition term="*args and **kwargs">
        <p>
          A parameter written <Code>*args</Code> gathers every positional argument left over into a tuple, which may be
          empty: <Code>print</Code> is written this way, which is why it takes any number of values. A parameter written{" "}
          <Code>**kwargs</Code> gathers every keyword argument left over into a dictionary, from each name to its value.
          The names after the stars are only a custom; the stars do the work.
        </p>
      </Definition>
      <Example name="A total of anything">
        <CodeBlock>{`def total(*nums, start=0):
    for n in nums:
        start = start + n
    return start

print(total(), total(4, 5, 6), total(1, 2, start=10))`}</CodeBlock>
        <p>
          This prints <Code>0 15 13</Code>. Each call gives <Code>nums</Code> a tuple: <Code>()</Code>,{" "}
          <Code>(4, 5, 6)</Code> and <Code>(1, 2)</Code>. A parameter after <Code>*nums</Code>, such as{" "}
          <Code>start</Code>, is keyword-only: it can be given only by name, since every positional argument goes into{" "}
          <Code>nums</Code>.
        </p>
      </Example>
      <Slot id="sa-args" />
      <Principle name="Unpacking into a call">
        <p>
          In a call, <Code>*xs</Code> spreads a list or tuple into separate positional arguments, and <Code>**d</Code>{" "}
          spreads a dictionary into keyword arguments, each key naming a parameter. So <Code>f(*[1, 2])</Code> is{" "}
          <Code>f(1, 2)</Code>, and <Code>{`f(**{"a": 1})`}</Code> is <Code>f(a=1)</Code>. A bare <Code>*</Code> in a{" "}
          <Code>def</Code>, as in <Code>def f(a, *, b)</Code>, makes the parameters after it keyword-only without
          gathering anything.
        </p>
      </Principle>
      <Gap>
        <p>
          A key of the dictionary that names no parameter stops the call with a TypeError, unexpected keyword argument,
          unless the function has <Code>**kwargs</Code> to gather it. And a keyword-only parameter given by position
          stops with a TypeError too: the function takes fewer positional arguments than it was given.
        </p>
      </Gap>
      <Slot id="sa-unpack" />
      <Check>
        <p>
          With <Code>def total(*xs, start=0): return start + sum(xs)</Code>, what do <Code>total(1, 2, 3)</Code> and{" "}
          <Code>total(1, 2, start=10)</Code> give, and how could a call give <Code>start</Code> without its name?
        </p>
        <Answer>
          <p>
            6 and 13. It could not: <Code>*xs</Code> gathers every positional argument, so a parameter after it can only
            be given by name. <Code>total(1, 2, 10)</Code> gives 13 too, but only because 10 joins <Code>xs</Code>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="fc-write" />

      <Next>
        <p>
          <strong className="font-medium">Functions and relations.</strong> Next in maths, functions as mathematics
          defines them, sets of pairs, and which of them can be undone.
        </p>
        <p>
          <strong className="font-medium">Closures and decorators.</strong> Next in Python, functions made inside other
          functions that remember the names around them, and decorators, which take a function and return a new one
          wrapped around it, written with <Code>*args</Code> and <Code>**kwargs</Code> so they fit any function.
        </p>
        <p>
          <strong className="font-medium">Training loops.</strong> A training loop is handed its loss function and its
          optimiser as values, and the same loop trains a different model when handed different ones. Settings arrive as
          dictionaries and are spread into the calls that use them with <Code>**</Code>.
        </p>
      </Next>
    </>
  );
}

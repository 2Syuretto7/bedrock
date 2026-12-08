import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { WordCounter } from "@/components/viz/lazy";

/** Lists, dictionaries and strings, lesson 4: dictionaries, and looping over them. */
export default function Body() {
  return (
    <>
      <p>
        A list finds a value by its position. Often you want to find it by a name instead: the price of tea, the count
        of a word, the setting called <Code>learning_rate</Code>. A dictionary keeps pairs of a key and a value, and
        looks a value up by its key at once, however many pairs there are.
      </p>

      <h2 className="text-h4">Keys and values</h2>
      <Definition term="Dictionary">
        <p>
          A dictionary is written as pairs <Code>key: value</Code> in curly brackets, such as{" "}
          <Code>{`{"tea": 20, "coffee": 35}`}</Code>. <Code>d[key]</Code> is the value paired with that key, and stops
          with a KeyError when there is no such key. Each key appears once; assigning to <Code>d[key]</Code> changes its
          value if the key is there and adds a new pair if it is not. Keys are usually strings or numbers, and values
          can be anything.
        </p>
      </Definition>
      <Example name="A price list">
        <CodeBlock>{`prices = {"tea": 20, "coffee": 35}
print(prices["coffee"])
prices["milk"] = 15
prices["tea"] = 25
print(prices, len(prices))`}</CodeBlock>
        <p>
          This prints 35, then <Code>{`{'tea': 25, 'coffee': 35, 'milk': 15} 3`}</Code>. The new key goes on the end,
          the changed one stays where it was, and <Code>len</Code> counts the pairs. A dictionary keeps its pairs in the
          order their keys were first added.
        </p>
      </Example>
      <Slot id="dc-lookup" />
      <Principle name="Ask before you look">
        <p>
          <Code>key in d</Code> is True when the key is in the dictionary. <Code>d.get(key, default)</Code> gives the
          value for the key, or the default when the key is missing, and never stops with an error; without a default it
          gives None. <Code>del d[key]</Code> takes a pair out.
        </p>
      </Principle>
      <Gap>
        <p>
          <Code>in</Code> looks at the keys only. With the prices above, <Code>{`"tea" in prices`}</Code> is True but{" "}
          <Code>{`25 in prices`}</Code> is False, though 25 is one of its values.
        </p>
      </Gap>
      <Slot id="dc-get" />
      <Check>
        <p>
          What does <Code>{`print({"a": 1, "b": 2, "a": 3})`}</Code> print?
        </p>
        <Answer>
          <p>
            <Code>{`{'a': 3, 'b': 2}`}</Code>. A key appears only once, so the second <Code>&quot;a&quot;</Code> changes
            the value of the first and keeps its place.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Looping over a dictionary</h2>
      <Principle name="Keys, values and items">
        <p>
          <Code>for k in d:</Code> goes over the keys, in order. <Code>d.values()</Code> gives the values, so{" "}
          <Code>sum(d.values())</Code> adds them. <Code>d.items()</Code> gives each key with its value, and{" "}
          <Code>for k, v in d.items():</Code> names both on each pass.
        </p>
      </Principle>
      <Example name="Counting words">
        <p>
          The commonest use of a dictionary is counting. Start with an empty one; for each word, add it with a count of
          1 if it is new, or add 1 to its count if it is not.
        </p>
      </Example>
      <Interactive name="Count the words">
        <p className="text-body text-ink-secondary">
          Choose a sentence and count it a word at a time. Watch which branch of the if runs, and how the dictionary
          grows by one key only when a word is new.
        </p>
        <WordCounter />
      </Interactive>
      <Slot id="dl-count" />
      <TryIt id="dc-try-counts">
        <p>
          Run it. The line in the loop does the whole if and else at once with <Code>get</Code>. Then change it to count
          the letters of the text instead of its words.
        </p>
      </TryIt>
      <Example name="Remembering answers">
        <CodeBlock>{`known = {}

def fib(n):
    if n < 2:
        return n
    if n in known:
        return known[n]
    known[n] = fib(n - 1) + fib(n - 2)
    return known[n]`}</CodeBlock>
        <p>
          Fibonacci&rsquo;s numbers each add the two before. Written as plain recursion, <Code>fib(30)</Code> makes more
          than two and a half million calls, because it works the same smaller answers out again and again. With the
          dictionary, each <Code>n</Code> is worked out once and then looked up, and the call stack never grows more
          than about 30 calls deep.
        </p>
      </Example>
      <Gap>
        <p>
          A loop over a dictionary must not add or take away keys from it: Python stops with a RuntimeError, dictionary
          changed size during iteration. Loop over <Code>list(d)</Code>, a copy of its keys, to change the dictionary as
          you go.
        </p>
      </Gap>
      <Slot id="dl-memo" />
      <Check>
        <p>
          After <Code>{`stock = {"pens": 4, "pads": 0, "ink": 2}`}</Code>, how many times does the loop{" "}
          <Code>for k, v in stock.items():</Code> run its body, and what is <Code>sum(stock.values())</Code>?
        </p>
        <Answer>
          <p>Three times, once for each pair, and the sum is 6. The pair with the value 0 is still a pair.</p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="dc-write" />

      <Next>
        <p>
          <strong className="font-medium">Tuples and nested data.</strong> Next in Python, fixed pairs and triples of
          values, and lists and dictionaries inside one another: a table, a record, a tree.
        </p>
        <p>
          <strong className="font-medium">Logarithms.</strong> Next in maths, how many times a base must be multiplied
          to reach a number: the inverse of an exponential function.
        </p>
        <p>
          <strong className="font-medium">Vocabularies and state.</strong> A tokeniser&rsquo;s vocabulary is a
          dictionary from each piece of text to its number, and a PyTorch model saves its weights as a dictionary from
          each layer&rsquo;s name to its numbers. Settings files for training runs are dictionaries too.
        </p>
      </Next>
    </>
  );
}

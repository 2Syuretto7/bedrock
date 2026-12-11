import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { SetBuckets } from "@/components/viz/lazy";

/** Python in depth, lesson 1: sets, the hashing behind them, and counting with Counter and defaultdict. */
export default function Body() {
  return (
    <>
      <p>
        A list keeps everything it is given, in order, repeats and all. Often you want only the different values: the
        words a text uses, the users who logged in today, the files two training runs both wrote. A set keeps each value
        once, and tells you at once whether a value is in it, however many it holds.
      </p>

      <h2 className="text-h4">Sets</h2>
      <Definition term="Set">
        <p>
          A set is written as values in curly brackets, such as <Code>{`{3, 1, 2}`}</Code>, or made from any sequence
          with <Code>set(xs)</Code>. It holds each value once: a value added again changes nothing. It has no order, so
          it has no positions and no indexing, but <Code>len(s)</Code> counts its members and <Code>x in s</Code> asks
          whether <Code>x</Code> is one of them. An empty set is <Code>set()</Code>, because <Code>{`{}`}</Code> is an
          empty dictionary.
        </p>
      </Definition>
      <Example name="The different words">
        <CodeBlock>{`words = "the cat saw the dog and the bird".split()
print(len(words), len(set(words)))
print("cat" in set(words), sorted(set(words))[0])`}</CodeBlock>
        <p>
          This prints <Code>8 6</Code>, then <Code>True and</Code>. The sentence has eight words but six different ones,
          since <Code>the</Code> comes three times. <Code>sorted</Code> turns a set into a list in order, which is the
          way to see its members in an order you can rely on.
        </p>
      </Example>
      <Gap>
        <p>
          A set prints its members in an order of its own, which is neither the order they were added in nor sorted, and
          for strings it can change from one run of the program to the next. Never rely on it: print{" "}
          <Code>sorted(s)</Code>, or <Code>len(s)</Code>, instead. And <Code>s[0]</Code> stops with TypeError:
          &lsquo;set&rsquo; object is not subscriptable.
        </p>
      </Gap>
      <Slot id="se-sets" />
      <Principle name="Changing a set">
        <p>
          <Code>s.add(x)</Code> puts a value in, and does nothing if it is there already. <Code>s.remove(x)</Code> takes
          one out, and stops with a KeyError if it is not there; <Code>s.discard(x)</Code> takes it out if it is there
          and never stops. Like a list, a set can change where it stands, so two names for one set see the same changes.
        </p>
      </Principle>
      <Principle name="Combining sets">
        <p>
          For sets <Code>a</Code> and <Code>b</Code>: <Code>a | b</Code>, the union, holds what is in either;{" "}
          <Code>a &amp; b</Code>, the intersection, what is in both; <Code>a - b</Code>, the difference, what is in{" "}
          <Code>a</Code> but not <Code>b</Code>; and <Code>a ^ b</Code> what is in one but not both.{" "}
          <Code>a &lt;= b</Code> asks whether every member of <Code>a</Code> is in <Code>b</Code>, and{" "}
          <Code>a &lt; b</Code> asks that and that <Code>b</Code> has more besides. A set comprehension, such as{" "}
          <Code>{`{w[0] for w in words}`}</Code>, builds a set as a list comprehension builds a list.
        </p>
      </Principle>
      <Example name="Two runs">
        <CodeBlock>{`a = {"loss", "lr", "step", "grad_norm"}
b = {"loss", "step", "accuracy"}
print(sorted(a & b), sorted(b - a), len(a | b))`}</CodeBlock>
        <p>
          The two runs logged <Code>{`['loss', 'step']`}</Code> both; only the second logged{" "}
          <Code>{`['accuracy']`}</Code>; and between them they logged 5 different names, since the two they share count
          once.
        </p>
      </Example>
      <Slot id="se-ops" />
      <TryIt id="se-try-either">
        <p>
          Run it and compare the two lines it prints. Then change <Code>b</Code> so that the first line prints an empty
          list.
        </p>
      </TryIt>
      <Check>
        <p>
          With <Code>{`a = {1, 2, 3}`}</Code> and <Code>{`b = {3, 2, 1}`}</Code>, which of <Code>a &lt;= b</Code>,{" "}
          <Code>a &lt; b</Code>, <Code>a &gt;= b</Code> and <Code>a == b</Code> are True?
        </p>
        <Answer>
          <p>
            All but <Code>a &lt; b</Code>. The two sets have the same members, and a set has no order, so they are
            equal; each is a subset of the other, so <Code>a &lt;= b</Code> and <Code>a &gt;= b</Code> are True. But{" "}
            <Code>a &lt; b</Code> also asks that <Code>b</Code> have a member <Code>a</Code> lacks, and it has none.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Hashing</h2>
      <Definition term="Hash">
        <p>
          <Code>hash(x)</Code> is a whole number worked out from the value of <Code>x</Code>, the same throughout one
          run of the program for the same value, and the same for any two values that are equal. A set keeps a table of
          slots and puts each member in the slot its hash picks; a dictionary does the same with its keys. To ask
          whether <Code>x</Code> is in the set, Python works out <Code>hash(x)</Code> and looks in that slot first,
          then, if another value took it, in a few more that the hash picks, but never at most of the set.
        </p>
      </Definition>
      <Interactive name="The slots of a set">
        <p className="text-body text-ink-secondary">
          Add values to a set, and look values up. For a small whole number the hash is the number itself, except that{" "}
          <Code>hash(-1)</Code> is -2, and a new set&rsquo;s table has 8 slots, so a value starts from the hash&rsquo;s
          remainder on division by 8. Add 11, whose slot 3 already holds, to see Python move it on; add a second value
          to see the table grow to 32 slots once it is three fifths full. Every slot is the one Python uses. Then try
          the list.
        </p>
        <SetBuckets />
      </Interactive>
      <Principle name="Hashable values">
        <p>
          A value can be a member of a set or a key of a dictionary only if it is hashable: its hash must never change,
          so the value must never change. Numbers, strings, True, False, None and tuples of hashable values are
          hashable. Lists, dictionaries and sets can change where they stand, so they are not: <Code>{`{[1, 2]}`}</Code>{" "}
          stops with TypeError: cannot use &lsquo;list&rsquo; as a set element (unhashable type: &lsquo;list&rsquo;),
          and a list as a dictionary key says the same of a dict key. To key a dictionary by a pair, use a tuple:{" "}
          <Code>grid[(0, 1)]</Code>, which can be written <Code>grid[0, 1]</Code>. And <Code>frozenset(xs)</Code> is a
          set that can never change, so it is hashable: a frozenset can be a key, or a member of another set.
        </p>
      </Principle>
      <Gap>
        <p>
          Equal values are one member, even of different types: <Code>1 == 1.0 == True</Code>, and the three have the
          same hash, so <Code>{`{1, 1.0, True}`}</Code> has one member, the one that came first. A dictionary with the
          keys <Code>1</Code> and <Code>True</Code> has one key.
        </p>
      </Gap>
      <Slot id="hs-hashable" />
      <Principle name="Why looking up is fast">
        <p>
          <Code>x in xs</Code> for a list compares <Code>x</Code> with each item from the start until one is equal, so
          it may compare with every item: a million for a list of a million. <Code>x in s</Code> for a set goes to one
          slot, or a few, so it takes about as long for a million members as for ten. For a million members, a set
          answers <Code>in</Code> tens of thousands of times quicker than a list, or more.
        </p>
      </Principle>
      <Example name="The first repeat">
        <CodeBlock>{`def first_repeat(xs):
    seen = set()
    for x in xs:
        if x in seen:
            return x
        seen.add(x)
    return None`}</CodeBlock>
        <p>
          <Code>seen</Code> holds every value met so far, and each <Code>in</Code> looks in a slot or two. With a list
          for <Code>seen</Code> the function gives the same answers, but each <Code>in</Code> compares with everything
          met so far.
        </p>
      </Example>
      <Slot id="hs-lookup" />
      <Check>
        <p>
          A dictionary <Code>d</Code> is made with <Code>d = {`{}`}</Code>, then <Code>d[(2, 3)] = &quot;x&quot;</Code>{" "}
          and <Code>d[2, 3] = &quot;y&quot;</Code>. How many keys does it have, and what is <Code>d[(2, 3)]</Code>?
        </p>
        <Answer>
          <p>
            One key, and its value is <Code>&quot;y&quot;</Code>. <Code>d[2, 3]</Code> is <Code>d[(2, 3)]</Code> written
            without the brackets, so the second line changes the value of the same key.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Counting and grouping</h2>
      <p>
        Counting with a plain dictionary needs a check before each new key, as <Code>counts[w] += 1</Code> stops with
        KeyError the first time <Code>w</Code> is met. The <Code>collections</Code> module has two dictionaries that
        need no check, both keyed by hash as every dictionary is.
      </p>
      <Definition term="Counter">
        <p>
          <Code>Counter(xs)</Code> counts the items of a list, a string or anything a <Code>for</Code> loop can go over,
          and is a dictionary from each item to how many times it came. A key never seen counts 0: <Code>c[x]</Code> is
          0 for a missing <Code>x</Code>, and reading it adds nothing. <Code>c.update(ys)</Code> counts more items into
          the same counter, and <Code>c.most_common(k)</Code> gives the <Code>k</Code> commonest as pairs of item and
          count, commonest first, with equal counts in the order the items were first seen.
        </p>
      </Definition>
      <Example name="The commonest words">
        <CodeBlock>{`from collections import Counter

words = "the cat and the dog and the bird".split()
counts = Counter(words)
print(counts["the"], counts["fish"], counts.most_common(2))`}</CodeBlock>
        <p>
          This prints <Code>{`3 0 [('the', 3), ('and', 2)]`}</Code>. The counter has six keys, one for each different
          word, and asking for a word it has never seen gives 0 without adding a key.
        </p>
      </Example>
      <Principle name="Counters add and subtract">
        <p>
          <Code>c + d</Code> adds the counts key by key, and <Code>c - d</Code> subtracts them and keeps only the keys
          whose count is still above 0, as a stock of items does once some are taken. <Code>c &amp; d</Code> keeps the
          smaller count of each key, and <Code>c | d</Code> the larger. A Counter prints its keys commonest first.
        </p>
      </Principle>
      <Slot id="ct-count" />
      <Definition term="defaultdict">
        <p>
          <Code>defaultdict(make)</Code> is a dictionary that, when a missing key is read, calls <Code>make()</Code>{" "}
          with no arguments, stores what it returns under that key, and hands it back. <Code>defaultdict(list)</Code>{" "}
          starts each key with an empty list, ready to append to; <Code>defaultdict(int)</Code> starts each with{" "}
          <Code>int()</Code>, which is 0; <Code>defaultdict(set)</Code> with an empty set. Pass the type itself, not a
          call of it: <Code>defaultdict(list)</Code>, never <Code>defaultdict([])</Code>.
        </p>
      </Definition>
      <Example name="Grouping by length">
        <CodeBlock>{`from collections import defaultdict

by_length = defaultdict(list)
for word in ["ox", "cat", "emu", "yak", "ibis"]:
    by_length[len(word)].append(word)
print(dict(by_length))`}</CodeBlock>
        <p>
          This prints <Code>{`{2: ['ox'], 3: ['cat', 'emu', 'yak'], 4: ['ibis']}`}</Code>. The first word of each length
          finds no key, so a new empty list is made for it, and the words after it append to that list.
        </p>
      </Example>
      <Gap>
        <p>
          Only reading a missing key with square brackets makes it. So <Code>if d[k]:</Code> on a defaultdict adds{" "}
          <Code>k</Code> with an empty value just by asking, and the dictionary grows. To ask without adding, use{" "}
          <Code>k in d</Code> or <Code>d.get(k)</Code>, which never call <Code>make</Code>.
        </p>
      </Gap>
      <Slot id="ct-group" />
      <Check>
        <p>
          How many keys does <Code>Counter(&quot;mississippi&quot;)</Code> have, and what is its count for{" "}
          <Code>&quot;s&quot;</Code> once <Code>Counter(&quot;sss&quot;)</Code> has been taken away from it?
        </p>
        <Answer>
          <p>
            Four keys, m, i, s and p, and a count of 1 for s: mississippi has four s&rsquo;s, and taking three away
            leaves one.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="se-write" />

      <Next>
        <NextLesson id="py-first-class">
          A function passed to another function, as <Code>key=</Code> is to <Code>sorted</Code>, and functions that take
          any number of arguments.
        </NextLesson>
        <p>
          <strong className="font-medium">Sets in mathematics.</strong> After this module, Discrete maths and proof
          writes sets as mathematics does: set-builder notation, subsets, the power set, and laws such as De
          Morgan&rsquo;s for union and intersection, with proofs.
        </p>
        <p>
          <strong className="font-medium">Deduplication.</strong> Training data is full of repeated documents, and a
          repeated document is learnt as if it mattered more. Pipelines remove them by hashing each document and keeping
          a set of the hashes seen, as <Code>first_repeat</Code> keeps a set of the values.
        </p>
      </Next>
    </>
  );
}

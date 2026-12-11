import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { SpecialMethods } from "@/components/viz/lazy";

/** Python in depth, lesson 6: special methods, containers of your own, and dataclasses. */
export default function Body() {
  return (
    <>
      <p>
        A class of your own starts as a stranger to Python: printing one shows only its type and an address,{" "}
        <Code>==</Code> asks whether two names are the same object, and <Code>len</Code>, <Code>[]</Code> and{" "}
        <Code>for</Code> refuse it. A few methods with two underscores either side of their names change that, so your
        objects print, compare, sort and hold things as readily as Python&rsquo;s own. Then a decorator writes most of
        them for you.
      </p>

      <h2 className="text-h4">Printing and comparing</h2>
      <Definition term="Special method">
        <p>
          A special method has two underscores either side of its name, and Python calls it itself, for an operator or a
          built-in function. <Code>__init__</Code> runs when the class is called. <Code>__repr__</Code> gives{" "}
          <Code>repr(x)</Code>, the text a programmer wants, ideally the code that would make the object;{" "}
          <Code>__str__</Code> gives <Code>str(x)</Code> and what <Code>print</Code> shows, and falls back to{" "}
          <Code>__repr__</Code> when a class has none. <Code>__eq__</Code> gives <Code>==</Code>, <Code>__lt__</Code>{" "}
          gives <Code>&lt;</Code>, <Code>__len__</Code> gives <Code>len(x)</Code>, <Code>__add__</Code> gives{" "}
          <Code>+</Code>, and <Code>__mul__</Code> gives <Code>*</Code>.
        </p>
      </Definition>
      <TryIt id="sm-try-money">
        <p>
          Run it: <Code>+</Code> calls <Code>__add__</Code>, and <Code>print</Code> shows the total by its{" "}
          <Code>__str__</Code>, while the list shows the same object by its <Code>__repr__</Code>. Then add{" "}
          <Code>__mul__</Code>, so that <Code>Money(250) * 3</Code> is <Code>Money(750)</Code>.
        </p>
      </TryIt>
      <Principle name="Equality and hashing">
        <p>
          With no <Code>__eq__</Code>, <Code>==</Code> is <Code>is</Code>: an object equals itself and nothing else.
          Define <Code>__eq__</Code> to compare what matters, and <Code>!=</Code> follows, as Python inverts it. But a
          set or a dictionary finds a member by its hash and only then confirms it with <Code>==</Code>, so equal
          objects must have equal hashes. Python cannot know how to hash what your <Code>__eq__</Code> compares, so
          defining <Code>__eq__</Code> sets <Code>__hash__</Code> to None, and the objects can no longer go in a set.
          Define <Code>__hash__</Code> to hash a tuple of the same fields, and only fields that never change, or a
          member could be lost in its own set.
        </p>
      </Principle>
      <Interactive name="Special methods at work">
        <p className="text-body text-ink-secondary">
          Give the class <Code>Version</Code> any of four special methods, and see what printing, <Code>==</Code>, a set
          and <Code>sorted</Code> make of its objects. Try <Code>__eq__</Code> on its own, then add{" "}
          <Code>__hash__</Code>.
        </p>
        <SpecialMethods />
      </Interactive>
      <Slot id="sm-print" />
      <Principle name="Sorting your own objects">
        <p>
          <Code>sorted</Code> and <Code>min</Code> compare with <Code>&lt;</Code>, and <Code>max</Code> compares with{" "}
          <Code>&gt;</Code>, which Python answers with the other object&rsquo;s <Code>__lt__</Code>. So a class with{" "}
          <Code>__lt__</Code> can be sorted, and Python&rsquo;s sort is still stable. Comparing tuples of fields, as{" "}
          <Code>(self.major, self.minor) &lt; (other.major, other.minor)</Code> does, orders by the first field and
          breaks ties with the next. A class without <Code>__lt__</Code> can still be sorted with a key:{" "}
          <Code>sorted(points, key=lambda p: p.x)</Code>. And <Code>@functools.total_ordering</Code> above a class with{" "}
          <Code>__eq__</Code> and <Code>__lt__</Code> writes <Code>&lt;=</Code>, <Code>&gt;</Code> and{" "}
          <Code>&gt;=</Code> from them.
        </p>
      </Principle>
      <Slot id="sm-compare" />

      <h2 className="text-h4">Containers of your own</h2>
      <Definition term="Container protocol">
        <p>
          A protocol is a set of special methods that Python&rsquo;s own syntax calls. Define them and your object works
          with that syntax: <Code>len(x)</Code> calls <Code>__len__</Code>, <Code>x[k]</Code> calls{" "}
          <Code>__getitem__</Code> with <Code>k</Code>, whether an index, a slice or any other key, such as a tuple,{" "}
          <Code>x[k] = v</Code> calls <Code>__setitem__</Code>, <Code>v in x</Code> calls <Code>__contains__</Code>, and
          a <Code>for</Code> loop calls <Code>__iter__</Code>.
        </p>
      </Definition>
      <Example name="A shelf of books">
        <CodeBlock>{`class Shelf:
    def __init__(self, *titles):
        self.titles = list(titles)

    def __len__(self):
        return len(self.titles)

    def __getitem__(self, i):
        return self.titles[i]

    def __contains__(self, title):
        return title.lower() in (t.lower() for t in self.titles)

shelf = Shelf("Dune", "Emma", "Kim")
print(len(shelf), shelf[-1], "emma" in shelf, [t[0] for t in shelf])`}</CodeBlock>
        <p>
          This prints <Code>3 Kim True [&apos;D&apos;, &apos;E&apos;, &apos;K&apos;]</Code>. The shelf decides what
          membership means, here ignoring case. It has no <Code>__iter__</Code>, yet the loop works: Python falls back
          on <Code>__getitem__</Code>, asking for 0, 1, 2 and on until the list raises IndexError.
        </p>
      </Example>
      <Principle name="Fallbacks">
        <p>
          Python fills some gaps itself. With no <Code>__contains__</Code>, <Code>in</Code> loops over the object
          looking for the value. With no <Code>__bool__</Code>, an object with <Code>__len__</Code> is false when its
          length is 0, so <Code>if shelf:</Code> skips an empty shelf, as it would an empty list. With none of these,
          Python stops with TypeError, such as object of type &lsquo;Shelf&rsquo; has no len().
        </p>
      </Principle>
      <Gap>
        <p>
          <Code>__iter__</Code> must return an iterator, not a list: <Code>return self.titles</Code> there stops a loop
          with TypeError: iter() returned non-iterator of type &lsquo;list&rsquo;. <Code>iter(self.titles)</Code> gives
          the list&rsquo;s own iterator, a fresh one for each loop.
        </p>
      </Gap>
      <Slot id="cp-container" />
      <Check>
        <p>
          A <Code>Matrix</Code> class stores its numbers in a dictionary keyed by (row, column). What does{" "}
          <Code>m[1, 2]</Code> pass to its <Code>__getitem__</Code>?
        </p>
        <Answer>
          <p>
            One argument, the tuple <Code>(1, 2)</Code>. The comma makes a tuple inside the brackets, as it does
            anywhere, so <Code>__getitem__(self, key)</Code> can look the tuple up in the dictionary as it is.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Dataclasses</h2>
      <Definition term="Dataclass">
        <p>
          <Code>@dataclass</Code>, from <Code>dataclasses</Code>, is a decorator that reads the fields listed in a class
          body with their types, as <Code>major: int</Code>, and writes <Code>__init__</Code>, <Code>__repr__</Code> and{" "}
          <Code>__eq__</Code> from them. <Code>order=True</Code> also writes <Code>__lt__</Code> and the other
          comparisons, comparing the fields as a tuple in the order they are listed, and <Code>frozen=True</Code> stops
          any assignment to a field and writes <Code>__hash__</Code>.
        </p>
      </Definition>
      <Example name="A version number, written for you">
        <CodeBlock>{`from dataclasses import dataclass

@dataclass(order=True, frozen=True)
class Version:
    major: int
    minor: int

releases = {Version(1, 10), Version(1, 2), Version(1, 10)}
print(sorted(releases))`}</CodeBlock>
        <p>
          This prints <Code>[Version(major=1, minor=2), Version(major=1, minor=10)]</Code>. The two Version(1, 10)s are
          equal and hash alike, so the set keeps one, and 2 comes before 10 because the minors are compared as numbers,
          not text.
        </p>
      </Example>
      <Principle name="Defaults, and work after __init__">
        <p>
          A field can have a default, written after its type, and fields with defaults come after those without. A list
          or dictionary as a default would be one object shared by every instance, the trap of a list as a default
          argument, so dataclass refuses it with ValueError; <Code>field(default_factory=list)</Code> makes a fresh list
          for each object. A method <Code>__post_init__</Code> runs at the end of the <Code>__init__</Code> that
          dataclass writes, to check the fields or work out others, and <Code>dataclasses.replace(obj, x=…)</Code> makes
          a copy with some fields changed, the way to change a frozen object.
        </p>
      </Principle>
      <Gap>
        <p>
          A plain <Code>@dataclass</Code> writes <Code>__eq__</Code> but not <Code>__hash__</Code>, so its objects
          cannot go in a set or be dictionary keys: TypeError, unhashable type. That is deliberate, as its fields can be
          changed. Use <Code>frozen=True</Code> for a value that should never change, and assigning to a field then
          stops with FrozenInstanceError.
        </p>
      </Gap>
      <Slot id="dc-dataclass" />
      <Check>
        <p>
          A <Code>@dataclass(order=True)</Code> class <Code>Card</Code> lists <Code>suit: str</Code> and then{" "}
          <Code>rank: int</Code>. Which card is smallest of <Code>Card(&quot;spades&quot;, 2)</Code>,{" "}
          <Code>Card(&quot;clubs&quot;, 12)</Code> and <Code>Card(&quot;clubs&quot;, 9)</Code>?
        </p>
        <Answer>
          <p>
            <Code>Card(&quot;clubs&quot;, 9)</Code>. The suits are compared first, as strings, and{" "}
            <Code>&quot;clubs&quot;</Code> comes before <Code>&quot;spades&quot;</Code>; the ranks only break the tie
            between the two clubs. To order by rank first, list <Code>rank</Code> first.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="sm-write" />

      <Next>
        <NextLesson id="py-inheritance">
          Classes built on other classes: a subclass that inherits its parent&rsquo;s methods and overrides some, the
          order Python looks through them, and protocols, which ask only that an object has the right methods.
        </NextLesson>
        <p>
          <strong className="font-medium">Datasets and configurations.</strong> A PyTorch dataset is a container of your
          own: the training loop asks it for <Code>len(dataset)</Code> and <Code>dataset[i]</Code>, and nothing else.
          Training settings are often a frozen dataclass, so a run&rsquo;s configuration can be printed, compared, kept
          as a dictionary key and never changed by accident.
        </p>
      </Next>
    </>
  );
}

import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { SpecialMethods } from "@/components/viz/lazy";

/** Python in depth, lesson 4: classes and objects, and the special methods that make them work with Python. */
export default function Body() {
  return (
    <>
      <p>
        So far every value has been of a kind Python already had: numbers, strings, lists, dictionaries. A class makes a
        new kind. Its objects hold their own data, and the class gives them functions, its methods, that work on that
        data. With a few special methods, Python then prints your objects, compares them, keeps them in sets and sorts
        them as readily as its own.
      </p>

      <h2 className="text-h4">Classes</h2>
      <Definition term="Class">
        <p>
          A class is a new type of value. <Code>class Name:</Code> starts it, and the functions written inside it are
          its methods. Calling the class makes a new object of that type, an instance, and runs its{" "}
          <Code>__init__</Code> method with the new object as the first argument, named <Code>self</Code> by custom,
          followed by the arguments given. Assigning <Code>self.x = …</Code> gives the object an attribute{" "}
          <Code>x</Code>, its own and no other object&rsquo;s.
        </p>
      </Definition>
      <Example name="A point">
        <CodeBlock>{`class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def moved(self, dx, dy):
        return Point(self.x + dx, self.y + dy)

    def distance_to(self, other):
        return ((self.x - other.x) ** 2 + (self.y - other.y) ** 2) ** 0.5

p = Point(3, 4)
q = p.moved(1, -1)
print(q.x, q.y, p.distance_to(Point(0, 0)))`}</CodeBlock>
        <p>
          This prints <Code>4 3 5.0</Code>. <Code>p</Code> and <Code>q</Code> are two Points, each with its own{" "}
          <Code>x</Code> and <Code>y</Code>. <Code>moved</Code> leaves <Code>p</Code> as it was and returns a new Point.
        </p>
      </Example>
      <Principle name="Methods and self">
        <p>
          <Code>p.distance_to(o)</Code> is <Code>Point.distance_to(p, o)</Code>: Python passes the object before the dot
          as the first argument. So every method needs <Code>self</Code> as its first parameter, and reaches the
          object&rsquo;s data through it. Leave <Code>self</Code> out of a method&rsquo;s parameters and calling it
          stops with TypeError, as it is given one argument more than it takes. A method is a value like any function:{" "}
          <Code>step = p.moved</Code> keeps the method with <Code>p</Code> bound to it, and <Code>step(1, 1)</Code>{" "}
          returns <Code>p</Code> moved by (1, 1), as <Code>p.moved(1, 1)</Code> does.
        </p>
      </Principle>
      <Principle name="Objects are shared, as lists are">
        <p>
          Assigning one name to another, as <Code>same = mine</Code> does in the Try it below, makes a second name for
          the same object, not a copy. Assigning to an attribute changes the object, so every name for it sees the
          change, and a function given an object can change it for the caller. Calling the class again is the way to
          make a second object.
        </p>
      </Principle>
      <Slot id="cl-objects" />
      <TryIt id="cl-try-account">
        <p>
          Run it: <Code>same</Code> sees the deposit made through <Code>mine</Code>, and Ravi&rsquo;s new account starts
          empty. Then give each account a list of the deposits made into it, started in <Code>__init__</Code>, and a
          method <Code>largest()</Code> that returns the largest of them.
        </p>
      </TryIt>
      <Gap>
        <p>
          A name assigned in the class body, outside any method, belongs to the class, and every object reads it there.
          A list made there is one list shared by every object: with <Code>items = []</Code> in the class body,
          appending to <Code>self.items</Code> in one object shows up in all of them. Make each object&rsquo;s list in{" "}
          <Code>__init__</Code>, with <Code>self.items = []</Code>. Assigning <Code>self.name = …</Code> never changes
          the class&rsquo;s name: it gives this one object a name of its own, which hides the class&rsquo;s.
        </p>
      </Gap>
      <Slot id="cl-state" />
      <Example name="A closure, or a class">
        <CodeBlock>{`class Counter:
    def __init__(self):
        self.count = 0

    def tick(self):
        self.count += 1
        return self.count

c = Counter()
c.tick()
print(c.tick(), c.count)`}</CodeBlock>
        <p>
          This prints <Code>2 2</Code>. It does what the counter made by a closure did, with two differences.{" "}
          <Code>self.count += 1</Code> changes an attribute, not a local name, so it needs no <Code>nonlocal</Code>. And
          the count is in plain view as <Code>c.count</Code>, with room for as many methods as the counter needs: a
          reset, a step size, a limit.
        </p>
      </Example>
      <Check>
        <p>
          With <Code>Point</Code> as above and <Code>p = Point(3, 4)</Code>, what does{" "}
          <Code>print(p.moved(0, 0) == p)</Code> show?
        </p>
        <Answer>
          <p>
            <Code>False</Code>, though the two have the same <Code>x</Code> and <Code>y</Code>. <Code>moved</Code>{" "}
            returns a new Point, and Point has no way yet to say when two points are equal, so <Code>==</Code> asks
            whether they are the same object, as <Code>is</Code> does. The next part gives a class its own{" "}
            <Code>==</Code>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Special methods</h2>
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
      <Example name="Money">
        <CodeBlock>{`class Money:
    def __init__(self, paise):
        self.paise = paise

    def __add__(self, other):
        return Money(self.paise + other.paise)

    def __str__(self):
        return f"₹{self.paise // 100}.{self.paise % 100:02d}"

    def __repr__(self):
        return f"Money({self.paise})"

total = Money(250) + Money(1999)
print(total, [total])`}</CodeBlock>
        <p>
          This prints <Code>₹22.49 [Money(2249)]</Code>. <Code>+</Code> calls <Code>__add__</Code>, and{" "}
          <Code>print</Code> shows the total by its <Code>__str__</Code>. A list shows each of its items by its{" "}
          <Code>__repr__</Code>, so the same object shows the other way inside a list.
        </p>
      </Example>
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
          <Code>sorted(points, key=lambda p: p.x)</Code>.
        </p>
      </Principle>
      <Slot id="sm-compare" />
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
      <Gap>
        <p>
          A plain <Code>@dataclass</Code> writes <Code>__eq__</Code> but not <Code>__hash__</Code>, so its objects
          cannot go in a set or be dictionary keys: TypeError, unhashable type. That is deliberate, as its fields can be
          changed. Use <Code>frozen=True</Code> for a value that should never change, and assigning to a field then
          stops with FrozenInstanceError.
        </p>
      </Gap>
      <Slot id="sm-dataclass" />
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
      <Slot id="cl-write" />

      <Next>
        <p>
          <strong className="font-medium">Bézout and congruences.</strong> Next in maths, arithmetic on remainders made
          exact: when two numbers count as equal modulo n, which is an equivalence relation, and when a number can be
          divided by in that arithmetic.
        </p>
        <p>
          <strong className="font-medium">Iterators and generators.</strong> Next in Python, the special methods behind
          every <Code>for</Code> loop, <Code>__iter__</Code> and <Code>__next__</Code>, and generators, which write them
          for you with <Code>yield</Code>.
        </p>
        <p>
          <strong className="font-medium">Models as objects.</strong> A PyTorch model is a class: its{" "}
          <Code>__init__</Code> makes its layers and keeps them as attributes, and calling the model runs its{" "}
          <Code>forward</Code> method through the special method <Code>__call__</Code>. Training settings are often a
          frozen dataclass, so a run&rsquo;s configuration can be printed, compared and never changed by accident.
        </p>
      </Next>
    </>
  );
}

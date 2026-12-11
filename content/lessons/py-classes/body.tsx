import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { AttributeLookup } from "@/components/viz/lazy";

/** Python in depth, lesson 5: classes and objects, class attributes, and properties. */
export default function Body() {
  return (
    <>
      <p>
        So far every value has been of a kind Python already had: numbers, strings, lists, dictionaries. A class makes a
        new kind. Its objects hold their own data, and the class gives them functions, its methods, that work on that
        data. The class can also hold data of its own, shared by all its objects, and attributes that run code when
        they are read or set.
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
      <Principle name="Attributes appear when assigned">
        <p>
          An object has the attributes that have been assigned to it so far, and no others. One assigned only in a
          method that has not run yet is not there: reading it stops with AttributeError. So give every attribute a
          value in <Code>__init__</Code>, even if only <Code>None</Code>, and every object of the class has the same
          ones from the start.
        </p>
      </Principle>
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
            whether they are the same object, as <Code>is</Code> does. The next lesson gives a class its own{" "}
            <Code>==</Code>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Class attributes</h2>
      <Definition term="Class attribute">
        <p>
          A name assigned in the class body, outside any method, belongs to the class itself: a class attribute. Every
          object of the class can read it, and there is one of it, however many objects there are. It suits what is
          the same for all of them, such as a rate, a limit or a count of objects made.
        </p>
      </Definition>
      <Principle name="The object first, then its class">
        <p>
          To read <Code>obj.name</Code>, Python looks in the object&rsquo;s own attributes first, which{" "}
          <Code>vars(obj)</Code> shows as a dictionary, and only then in its class. Assigning{" "}
          <Code>obj.name = …</Code> always gives the object an attribute of its own, which hides the class&rsquo;s from
          then on, and leaves the class&rsquo;s alone. To change the class&rsquo;s, assign through the class:{" "}
          <Code>Lamp.watts = 40</Code>.
        </p>
      </Principle>
      <Interactive name="Where an attribute is found">
        <p className="text-body text-ink-secondary">
          Run the lines one at a time, and watch which objects have a <Code>watts</Code> of their own and where each
          read finds its value. Look closely at <Code>+=</Code>: it reads from one place and assigns to another.
        </p>
        <AttributeLookup />
      </Interactive>
      <Gap>
        <p>
          A list made in the class body is one list shared by every object: with <Code>items = []</Code> there,
          appending to <Code>self.items</Code> in one object shows up in all of them, as appending does not assign. Make
          each object&rsquo;s list in <Code>__init__</Code>, with <Code>self.items = []</Code>.
        </p>
      </Gap>
      <Principle name="Class methods">
        <p>
          <Code>@classmethod</Code> above a method makes Python pass it the class, named <Code>cls</Code> by custom,
          instead of an object. Its commonest use is another way to make an object: <Code>Date.from_text(&quot;…&quot;)</Code>{" "}
          works out the arguments and returns <Code>cls(…)</Code>, so the parsing lives with the class and{" "}
          <Code>__init__</Code> stays simple.
        </p>
      </Principle>
      <Slot id="ca-shared" />
      <Check>
        <p>
          A class <Code>Box</Code> has <Code>size = 10</Code> in its body. After <Code>b = Box()</Code> and{" "}
          <Code>b.size = b.size * 2</Code>, what are <Code>b.size</Code> and <Code>Box.size</Code>?
        </p>
        <Answer>
          <p>
            20 and 10. The right side reads <Code>b.size</Code>, found in the class as 10, and the assignment gives{" "}
            <Code>b</Code> a size of its own, 20. The class&rsquo;s is never assigned to.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Properties</h2>
      <Definition term="Property">
        <p>
          <Code>@property</Code> above a method that takes only <Code>self</Code> makes it read as an attribute:{" "}
          <Code>sq.perimeter</Code>, with no brackets, runs the method and gives its answer. The value is worked out each time
          it is read, so it is never out of date, and the class decides how it is found.
        </p>
      </Definition>
      <Example name="A perimeter, always up to date">
        <CodeBlock>{`class Square:
    def __init__(self, side):
        self.side = side

    @property
    def perimeter(self):
        return 4 * self.side

sq = Square(3)
sq.side = 4
print(sq.perimeter)`}</CodeBlock>
        <p>
          This prints 16. Had <Code>__init__</Code> stored <Code>self.perimeter = 4 * side</Code>, the perimeter would
          still be 12 after the side changed.
        </p>
      </Example>
      <Principle name="Setters">
        <p>
          A property with no setter can be read but not assigned. To allow assignment, define a second method with the
          same name under <Code>@perimeter.setter</Code>, or whatever the property is called: Python runs it with the value
          on every assignment, <Code>+=</Code> and the one in <Code>__init__</Code> included. A setter can check the
          value and raise <Code>ValueError</Code>, or change it, before storing it under another name, such as{" "}
          <Code>self._side</Code>; a leading underscore tells other programmers not to touch it. Storing it under the
          property&rsquo;s own name would call the setter again, without end.
        </p>
      </Principle>
      <Example name="A checked side">
        <CodeBlock>{`class Square:
    def __init__(self, side):
        self.side = side

    @property
    def side(self):
        return self._side

    @side.setter
    def side(self, value):
        if value < 0:
            raise ValueError("a side cannot be negative")
        self._side = value

sq = Square(3)
sq.side += 2
print(sq.side)
Square(-1)`}</CodeBlock>
        <p>
          This prints 5, then stops with ValueError: a side cannot be negative. Code that uses <Code>Square</Code> reads
          and sets <Code>side</Code> as if it were a plain attribute, and cannot get round the check.
        </p>
      </Example>
      <Slot id="pr-props" />
      <Check>
        <p>
          A class begins with a plain attribute <Code>self.price</Code>, and a year later needs every price checked. Why
          does a property make that change easy for the code that already uses the class?
        </p>
        <Answer>
          <p>
            Reading and setting a property look exactly like reading and setting an attribute, so every{" "}
            <Code>item.price</Code> elsewhere stays as it is, and now runs the check. Without properties the class would
            need methods such as <Code>set_price</Code>, and every use of it would have to change.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="cl-write" />

      <Next>
        <NextLesson id="py-special-methods">
          The special methods that let Python print your objects, compare them, put them in sets, sort them and loop
          over them, and dataclasses, which write most of them for you.
        </NextLesson>
        <p>
          <strong className="font-medium">Models as objects.</strong> A PyTorch model is a class: its{" "}
          <Code>__init__</Code> makes its layers and keeps them as attributes, and its parameters are found by looking
          through those attributes. Properties are how a library shows a value worked out from others, such as a
          tensor&rsquo;s <Code>shape</Code>, without making you call a method.
        </p>
      </Next>
    </>
  );
}

import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { MethodOrder } from "@/components/viz/lazy";

/** Python in depth, lesson 7: inheritance, the method resolution order, and protocols. */
export default function Body() {
  return (
    <>
      <p>
        Two classes often share most of what they do: a manager is an employee with a bonus, a savings account is an
        account with interest. Inheritance lets one class be built on another, taking its methods and changing only what
        differs. Python also shares behaviour without any family at all: a function that calls <Code>.read()</Code>{" "}
        works with anything that has a <Code>read</Code> method. This lesson is about both, and when to use which.
      </p>

      <h2 className="text-h4">Inheritance</h2>
      <Definition term="Subclass">
        <p>
          <Code>class Manager(Employee):</Code> makes <Code>Manager</Code> a subclass of <Code>Employee</Code>, its
          parent or base class. A Manager has every method an Employee has. Defining a method of the same name in the
          subclass overrides the parent&rsquo;s for the subclass&rsquo;s objects, and <Code>super().name(…)</Code>{" "}
          inside it calls the parent&rsquo;s version, so the override can add to it rather than repeat it.
        </p>
      </Definition>
      <TryIt id="ih-try-staff">
        <p>
          Run it. <Code>summary</Code> is written once, in Employee, yet for Ravi it calls Manager&rsquo;s{" "}
          <Code>yearly</Code>, because <Code>self.yearly()</Code> is looked up on the object. Then add a subclass{" "}
          <Code>Intern(Employee)</Code> whose <Code>yearly</Code> is half an employee&rsquo;s.
        </p>
      </TryIt>
      <Principle name="Looked up on the object, every time">
        <p>
          <Code>self.method()</Code> looks in the object&rsquo;s own class first, then its parent, then the
          parent&rsquo;s parent. So a method written in the parent can call a method that a subclass overrides, and gets
          the subclass&rsquo;s: the parent writes the outline, and each subclass fills in its parts.{" "}
          <Code>isinstance(m, Employee)</Code> is True for a Manager, as a Manager is an Employee too;{" "}
          <Code>type(m)</Code> is exactly Manager.
        </p>
      </Principle>
      <Gap>
        <p>
          A subclass&rsquo;s <Code>__init__</Code> replaces its parent&rsquo;s entirely. If it never calls{" "}
          <Code>super().__init__(…)</Code>, the attributes the parent&rsquo;s sets are never made, and the first method
          that reads one stops with AttributeError.
        </p>
      </Gap>
      <Slot id="ih-inherit" />
      <Definition term="Method resolution order">
        <p>
          A class can have more than one base: <Code>class D(B, C):</Code>. Python then needs one order in which to look
          through the family, the method resolution order, <Code>D.__mro__</Code>. It puts each class before its bases,
          keeps the bases in the order they are listed, and ends with <Code>object</Code>, the base of every class. And{" "}
          <Code>super()</Code> means the next class in the order of the object&rsquo;s own class, which is not always
          the parent written in the class statement.
        </p>
      </Definition>
      <Interactive name="The order Python looks">
        <p className="text-body text-ink-secondary">
          B and C are both built on A, and D on both. Choose which of B, C and D define <Code>hello</Code>, and whether
          each one calls <Code>super()</Code>. Turn all of them on with <Code>super()</Code> and see where B&rsquo;s{" "}
          <Code>super()</Code> goes.
        </p>
        <MethodOrder />
      </Interactive>
      <Slot id="ih-order" />
      <Check>
        <p>
          Why does Python put A after both B and C in D&rsquo;s order, rather than straight after B, B&rsquo;s own
          parent?
        </p>
        <Answer>
          <p>
            So that A comes once, and after every class built on it. If A came straight after B, a method that C
            overrides would be found in A first, and C&rsquo;s version would never run for a D.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Protocols</h2>
      <Definition term="Duck typing">
        <p>
          Python never checks a value&rsquo;s class before calling a method on it: <Code>t.sound()</Code> works for
          anything with a <Code>sound</Code> method, and stops with AttributeError when it meets something without one.
          If it walks like a duck and quacks like a duck, it is treated as a duck. A set of methods that code relies on
          in this way is a protocol: <Code>len</Code>, <Code>in</Code> and <Code>for</Code> are protocols you have
          already written for.
        </p>
      </Definition>
      <Principle name="Abstract base classes">
        <p>
          A class that inherits from <Code>ABC</Code>, from <Code>abc</Code>, can mark methods{" "}
          <Code>@abstractmethod</Code>: a subclass must define every one of them, or Python refuses to make its objects,
          with TypeError, as soon as one is made rather than when the method is first called. The abstract class itself
          cannot be made either. It can still give its subclasses ordinary methods built on the abstract ones.
        </p>
      </Principle>
      <Example name="An exporter">
        <CodeBlock>{`from abc import ABC, abstractmethod

class Exporter(ABC):
    @abstractmethod
    def line(self, row):
        pass

    def export(self, rows):
        return "\\n".join(self.line(r) for r in rows)

class CSV(Exporter):
    def line(self, row):
        return ",".join(str(x) for x in row)

print(CSV().export([(1, 2), (3, 4)]))
Exporter()`}</CodeBlock>
        <p>
          This prints <Code>1,2</Code> and <Code>3,4</Code> on two lines, then stops with TypeError: Can&rsquo;t
          instantiate abstract class Exporter without an implementation for abstract method &lsquo;line&rsquo;.
        </p>
      </Example>
      <Principle name="typing.Protocol">
        <p>
          A class that inherits from <Code>Protocol</Code>, from <Code>typing</Code>, lists methods with{" "}
          <Code>...</Code> for their bodies, and any class with those methods fits it, without naming it as a base: duck
          typing, written down. It matters most to a type checker, which comes in Type hints. With{" "}
          <Code>@runtime_checkable</Code> above it, <Code>isinstance</Code> checks for the methods too. The abstract
          classes in <Code>collections.abc</Code> work the same way for Python&rsquo;s own protocols: any class with{" "}
          <Code>__len__</Code> is a <Code>Sized</Code>, any with <Code>__iter__</Code> an <Code>Iterable</Code>, and any
          with <Code>__contains__</Code> a <Code>Container</Code>, whatever the methods do.
        </p>
      </Principle>
      <Slot id="pt-protocols" />
      <Check>
        <p>
          A training loop needs something it can call <Code>len()</Code> on and index with <Code>[i]</Code>. Should your
          dataset class inherit from a base class to be accepted?
        </p>
        <Answer>
          <p>
            No. The loop only calls <Code>__len__</Code> and <Code>__getitem__</Code>, so any class with those two
            methods is accepted. Inheriting from an abstract base class adds a check when the object is made, and a name
            for the protocol, but the loop never asks for it.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="ih-write" />

      <Next>
        <NextLesson id="py-generators">
          The protocol behind every <Code>for</Code> loop, <Code>__iter__</Code> and <Code>__next__</Code>, and
          generators, which write it for you with <Code>yield</Code>.
        </NextLesson>
        <p>
          <strong className="font-medium">Modules and datasets.</strong> Every PyTorch model is a subclass of{" "}
          <Code>nn.Module</Code>: its <Code>__init__</Code> calls the parent&rsquo;s through <Code>super()</Code> first,
          and it overrides <Code>forward</Code>. Its datasets go the other way: a dataset is anything with{" "}
          <Code>__len__</Code> and <Code>__getitem__</Code>, a protocol, whatever its class.
        </p>
      </Next>
    </>
  );
}

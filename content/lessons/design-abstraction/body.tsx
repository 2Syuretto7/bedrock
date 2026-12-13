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
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { TallySwap } from "@/components/viz/lazy";

/** Software design and code review, lesson 1: interfaces that hide decisions, then coupling, cohesion and deep modules. */
export default function Body() {
  return (
    <>
      <p>
        Testing, profiling and debugging checked code that already worked. This module is about the shape code is given
        before any test runs, so that someone else, or you in six months, can change one part without breaking three
        others. It begins with the oldest idea in software design: split a program so that each decision it makes lives
        in one place, behind a wall that the rest of the program cannot see through.
      </p>

      <h2 className="text-h4">Interface and implementation</h2>
      <Definition term="Interface">
        <p>
          Everything a caller of a module, a class or a function may rely on: its names, its parameters, what it
          returns, the errors it raises, and any promise it makes about order or time. The <em>implementation</em> is
          everything else: the data it keeps, the helpers it calls, the algorithm it uses. An <em>abstraction</em> is an
          interface that lets a caller think about what a thing does and forget how.
        </p>
      </Definition>
      <Principle name="Hide each decision that may change">
        <p>
          In 1972 David Parnas compared two ways of splitting the same program into modules. One split it into the steps
          it takes: read, sort, print. The other split it by its decisions: how the lines are stored, how they are
          sorted, how they are shown. When a decision changed, the first design had to change in several modules and the
          second in one. His rule: find the decisions likely to change, a data format, a storage choice, an algorithm,
          and hide each one inside one module whose interface does not mention it.
        </p>
      </Principle>
      <Example name="Training examples in a file">
        <p>
          A training script, an evaluation script and a report all read examples from a CSV file, each with its own{" "}
          <Code>line.split(&quot;,&quot;)</Code> and each knowing that the label is the fourth column. Moving to JSON
          lines means changing all three, and missing one is a silent bug. Hidden behind one function, the format is one
          module&rsquo;s business:
        </p>
        <CodeBlock>
          {
            'def load_examples(path):\n    """Yield (text, label) pairs, whatever format the file is in."""\n    with open(path) as f:\n        for line in f:\n            fields = line.rstrip("\\n").split(",")\n            yield fields[0], fields[3]'
          }
        </CodeBlock>
        <p>
          The scripts loop over <Code>load_examples(path)</Code>. When the format changes, only its body does.
        </p>
      </Example>
      <Check>
        <p>
          A <Code>Playlist</Code> class keeps its songs in a list attribute, <Code>songs</Code>, and callers all over
          the program write <Code>len(p.songs)</Code> and <Code>p.songs[0]</Code>. You want to keep the songs in a
          dictionary by title instead. Why is that now expensive, and what should the class have offered?
        </p>
        <Answer>
          <p>
            The list was part of the interface, since callers used it directly, so every one of them must change.
            Methods such as <Code>count()</Code> and <Code>first()</Code>, or <Code>__len__</Code>, with the list kept
            as <Code>_songs</Code>, would have kept the choice of container inside the class.
          </p>
        </Answer>
      </Check>
      <Slot id="ab-interface" />

      <h2 className="text-h4">Interfaces in Python</h2>
      <Principle name="Python marks the wall, it does not build one">
        <p>
          Nothing in Python is truly private, so the interface is marked by convention, and readers and tools respect
          it. A name with a leading underscore, <Code>_counts</Code> or <Code>_parse_row</Code>, is implementation.{" "}
          <Code>__all__</Code>, a list of names at the top of a module, says which are its interface; it is also the
          list <Code>from module import *</Code> brings in, and without it that import brings every name not starting
          with an underscore. A name inside a class with two leading underscores, <Code>__balance</Code>, is renamed to{" "}
          <Code>_Account__balance</Code>, so a subclass cannot clash with it by accident.
        </p>
      </Principle>
      <Principle name="An attribute can become a computation">
        <p>
          A property looks like an attribute to its callers and runs a method when read or set. So a class may start
          with a plain attribute and, when the decision behind it changes, turn it into a property computed from
          something else, with no caller changed. That is why plain attributes are fine in Python, where in other
          languages every field hides behind a getter from the start.
        </p>
      </Principle>
      <TryIt id="ab-try-temperature">
        <p>
          Run it. Then make <Code>Reading</Code> store the temperature in kelvin, in an attribute <Code>_kelvin</Code>,
          with <Code>celsius</Code> as a property with a setter, and leave the last four lines untouched. They should
          print the same.
        </p>
      </TryIt>
      <p>
        The visual below holds one interface steady while the inside changes. Choose what <Code>Tally</Code> keeps and
        which caller runs, and watch which callers survive the change.
      </p>
      <Interactive name="Swap the implementation">
        <p className="text-body text-ink-secondary">
          Three implementations of the same four methods, and three callers. Only the caller that keeps to the interface
          prints the same whatever is inside.
        </p>
        <TallySwap />
      </Interactive>
      <Gap>
        <p>
          The third caller broke nothing the interface promised: <Code>most_common</Code> promised the highest count
          first and said nothing about ties. Yet a caller that once saw tea before coffee came to rely on it. This is{" "}
          <em>Hyrum&rsquo;s law</em>: with enough callers, every behaviour anyone can observe is relied on by somebody.
          Say what is not promised, in the docstring, and where you can, make it vary early, so nobody can rely on it.
        </p>
      </Gap>
      <Slot id="ab-python" />

      <h2 className="text-h4">Coupling and cohesion</h2>
      <Definition term="Coupling and cohesion">
        <p>
          <em>Coupling</em> is how much one module must know about another to work with it. <em>Cohesion</em> is how
          closely the parts inside one module belong together. Good designs have low coupling and high cohesion: each
          module does one kind of thing, and knows little about the rest.
        </p>
      </Definition>
      <Principle name="Count what two modules share">
        <p>
          Coupling is made of everything two modules must agree on: the names one imports from the other, the format of
          the data they pass, the order in which calls must happen, a global variable both read. A module depends on
          every module it imports, and on everything those import in turn, so a change to one module can reach every
          module above it in the graph of imports. When <Code>a</Code> imports <Code>b</Code> and <Code>b</Code> imports{" "}
          <Code>a</Code>, the cycle ties them into one: neither can be understood, tested or reused without the other,
          and Python may fail to import them at all.
        </p>
      </Principle>
      <Example name="A low-cohesion module">
        <p>
          A file called <Code>utils.py</Code> holds a date parser, a retry decorator, a colour palette and a function
          that uploads checkpoints. Its parts have nothing in common but the file, so every module imports it, and every
          change to it, whatever for, touches all of them. Split it by what each part is about.
        </p>
      </Example>
      <Slot id="ab-coupling" />

      <h2 className="text-h4">Deep modules</h2>
      <Definition term="Deep and shallow modules">
        <p>
          A module&rsquo;s cost to its callers is its interface: everything they must learn to use it. Its benefit is
          what it does for them. A <em>deep</em> module hides a great deal behind a small interface. A <em>shallow</em>{" "}
          one&rsquo;s interface is nearly as complicated as what it does, so using it saves little.
        </p>
      </Definition>
      <Example name="Files, deep and shallow">
        <p>
          Five calls, <Code>open</Code>, <Code>read</Code>, <Code>write</Code>, <Code>seek</Code> and <Code>close</Code>
          , hide disks, caches, directories, permissions and file systems from every program ever written: a deep
          module. A class whose methods each wrap one line, <Code>get_name()</Code> returning <Code>self.name</Code>, is
          shallow: it adds names to learn and hides nothing.
        </p>
      </Example>
      <Picture>
        <p>
          Draw a module as a rectangle whose top edge is its interface and whose area is what it does. A deep module is
          tall and narrow: little to learn, much done. A shallow one is wide and flat.
        </p>
      </Picture>
      <Gap>
        <p>
          Two signs of a shallow design. <em>Information leakage</em>: one decision known in two modules, such as a file
          format that one writes by hand and the other parses by hand, so both must change together. A{" "}
          <em>pass-through method</em>: one that only calls another with the same arguments, adding a name and hiding
          nothing. Many tiny classes, each passing work to the next, make a program harder to follow, not easier.
        </p>
      </Gap>
      <Check>
        <p>
          A <Code>Model</Code> class has a method <Code>save(path)</Code> that writes its weights in a format of your
          own, and <Code>serve.py</Code> reads the same file by opening it and parsing the bytes itself. What is the
          problem, and where should the reading go?
        </p>
        <Answer>
          <p>
            The file format is known in two modules, so changing it means changing both: information leakage. The
            reading belongs beside the writing, as <Code>Model.load(path)</Code>, so the format lives in one place.
          </p>
        </Answer>
      </Check>
      <Slot id="ab-deep" />

      <Next>
        <NextLesson id="design-readability">
          Readable code: names that say what a thing is, functions small enough to do one job, and comments that say why
          the code is as it is.
        </NextLesson>
        <p>
          <strong className="font-medium">Abstraction at a lab.</strong> A training codebase hides its data format
          behind a dataset class, its model behind a module with a forward method, and its cluster behind a launcher, so
          that a researcher can swap a tokenizer, an architecture or a machine without touching the rest. Where those
          walls are missing, a change that should take an hour takes a week.
        </p>
      </Next>
    </>
  );
}

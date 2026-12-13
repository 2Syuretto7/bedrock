import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { ScheduleStrategy } from "@/components/viz/lazy";

/** Software design and code review, lesson 4: strategy, factory and observer, dependency injection, and pure functions. */
export default function Body() {
  return (
    <>
      <p>
        Some problems come back in every codebase: choosing one of several ways of doing a thing, making an object whose
        class is named in a settings file, telling several parts of a program that something happened. A{" "}
        <em>design pattern</em> is a named answer to one of them, so that a reviewer who reads &ldquo;a registry of
        schedules&rdquo; knows the shape of the code before reading it. In Python, many of the classic patterns are
        smaller than the books that named them, because a function is a value and a dictionary is always to hand.
      </p>

      <h2 className="text-h4">Strategy</h2>
      <Definition term="Strategy">
        <p>
          A behaviour passed in, so that the code using it need not know which one it has. In Python a strategy is
          usually a function: <Code>sorted(rows, key=len)</Code> takes its rule for ordering as an argument, and a
          training loop can take its learning-rate schedule the same way, as a function from the step to the rate.
        </p>
      </Definition>
      <p>
        The visual below runs one loop with four schedules, written first as an <Code>if</Code> and <Code>elif</Code>{" "}
        chain inside the loop and then as functions handed to it. Choose a schedule, then switch the form.
      </p>
      <Interactive name="Strategy">
        <p className="text-body text-ink-secondary">
          The marked line works out the rate. Both forms print the same rates; they differ in what must be edited to add
          a fifth schedule.
        </p>
        <ScheduleStrategy />
      </Interactive>
      <Principle name="A strategy keeps the loop closed">
        <p>
          With the chain, every new schedule is an edit to <Code>train</Code>, the function every run depends on, and
          its tests must be run again. With strategies, <Code>train</Code> never changes: a new schedule is a new
          function, tested on its own. The loop is closed to edits and open to new schedules: the{" "}
          <em>open-closed principle</em>.
        </p>
      </Principle>
      <Slot id="pt-strategy" />

      <h2 className="text-h4">Factory and observer</h2>
      <Definition term="Factory">
        <p>
          Code that makes an object whose class is chosen while the program runs, often from a name in a settings file.
          The Python form is a <em>registry</em>: a dictionary from names to classes, filled by a decorator as each
          class is defined, so that adding a class never means editing the factory.
        </p>
      </Definition>
      <Example name="A registry of optimisers">
        <CodeBlock>
          {
            'OPTIMISERS = {}\n\n\ndef optimiser(name):\n    def decorate(cls):\n        OPTIMISERS[name] = cls\n        return cls\n    return decorate\n\n\n@optimiser("sgd")\nclass SGD:\n    def __init__(self, lr):\n        self.lr = lr\n\n\ndef make_optimiser(name, **settings):\n    return OPTIMISERS[name](**settings)'
          }
        </CodeBlock>
        <p>
          <Code>make_optimiser(&quot;sgd&quot;, lr=0.1)</Code> makes an <Code>SGD</Code>. A new optimiser is a new class
          with the decorator above it; nothing else changes.
        </p>
      </Example>
      <Definition term="Observer">
        <p>
          One object tells any number of others that something happened, without knowing who they are. It keeps a list
          of callbacks, and calls each in turn. A trainer that calls every callback after each step lets a logger, a
          checkpointer and an early-stopping rule each be written, and switched off, on its own:
        </p>
        <CodeBlock>
          {
            "class Trainer:\n    def __init__(self):\n        self._callbacks = []\n\n    def on_step(self, callback):\n        self._callbacks.append(callback)\n\n    def step(self, number, loss):\n        for callback in self._callbacks:\n            callback(number, loss)"
          }
        </CodeBlock>
      </Definition>
      <Gap>
        <p>
          A pattern costs something: another name to learn, another place to look. It earns its place when it removes a
          real repetition, or makes room for a change that is coming. A factory with one class, an abstract base with
          one subclass, an observer with one listener, each added for a change that never comes, is cost with no return.
          Programmers call the rule YAGNI: you aren&rsquo;t gonna need it. Add the pattern when the second case arrives.
        </p>
      </Gap>
      <Check>
        <p>
          A script writes its results as CSV. A colleague suggests a registry of writers, so that other formats can be
          added later. No one has asked for another format. Should the registry be added now?
        </p>
        <Answer>
          <p>
            No. One writer needs no registry; a plain function is simpler and just as easy to replace. When a second
            format is asked for, the registry can be added then, with two real cases to shape it.
          </p>
        </Answer>
      </Check>
      <Slot id="pt-registry" />

      <h2 className="text-h4">Dependency injection</h2>
      <Definition term="Dependency injection">
        <p>
          Handing a function or class what it depends on, as an argument, rather than letting it make the thing or reach
          for a global. A class that calls <Code>time.time()</Code> inside can only be tested by waiting, or by patching
          the <Code>time</Code> module; a class handed a clock can be handed a fake one that returns whatever the test
          says.
        </p>
      </Definition>
      <Principle name="Inject with a default, and build the real things in one place">
        <p>
          A default argument keeps ordinary callers simple: they pass nothing, and get the real clock. A test passes a
          fake. The real objects, the database client, the clock, the random generator with its seed, are built in one
          place near <Code>main</Code>, the <em>composition root</em>, and handed down from there, so a reader can see
          everything the program touches in one function.
        </p>
      </Principle>
      <TryIt id="pt-try-timer">
        <p>
          The test hands the timer a clock that reads 10.0 and then 12.5. Run it, then make a <Code>Timer()</Code> with
          no clock, start it, and print its elapsed time: it reads the real clock instead.
        </p>
      </TryIt>
      <Gap>
        <p>
          The default must be the callable, <Code>clock=time.perf_counter</Code>, not a call,{" "}
          <Code>now=time.time()</Code>: a default is worked out once, when the <Code>def</Code> runs, so the call would
          freeze the time at the moment the module was imported. And a mutable default, such as{" "}
          <Code>cache=&#123;&#125;</Code>, is one object shared by every instance that did not pass its own.
        </p>
      </Gap>
      <Slot id="pt-injection" />

      <h2 className="text-h4">Pure functions</h2>
      <Definition term="Pure function">
        <p>
          A function whose result depends only on its arguments, and whose call changes nothing else. It reads no clock,
          no global, no file, and no random generator; it prints nothing, writes nothing, and mutates none of its
          arguments. <Code>sorted(xs)</Code> is pure; <Code>xs.sort()</Code> is not, since it changes the list it was
          given.
        </p>
      </Definition>
      <Principle name="Why purity pays">
        <p>
          A pure function is tested with a call and a comparison, with no set-up and no fakes. Its result can be cached,
          since the same arguments always give the same answer. Calls can run in any order, or in parallel, since none
          can disturb another. And a call can be replaced by its value when reading the code, which is most of what
          understanding code means.
        </p>
      </Principle>
      <Slot id="pt-pure" />

      <Principle name="A functional core in an imperative shell">
        <p>
          Every useful program reads and writes something, so not everything can be pure. Keep the decisions in pure
          functions, the <em>functional core</em>, and the reading, writing and printing in a thin layer around them,
          the <em>imperative shell</em>, that has no decisions worth testing:
        </p>
        <CodeBlock>
          {
            'import json\n\n\ndef lr_at(step, base, warmup):\n    return base * min(1, step / warmup)\n\n\ndef main():\n    with open("run.json") as f:\n        settings = json.load(f)\n    for step in range(settings["steps"]):\n        print(step, lr_at(step, settings["lr"], settings["warmup"]))'
          }
        </CodeBlock>
        <p>
          The shell, <Code>main</Code>, opens a file and prints; the rule for the rate is a pure function a test can
          call directly with any step.
        </p>
      </Principle>
      <Check>
        <p>
          A function reads a log file, finds the step with the lowest validation loss, and copies that step&rsquo;s
          checkpoint to a folder called best. Which part belongs in the functional core, and what are its arguments and
          result?
        </p>
        <Answer>
          <p>
            Finding the best step: a pure function from the log&rsquo;s lines, or the parsed losses, to the step number.
            Reading the file and copying the checkpoint are the shell, and take that step number from the core.
          </p>
        </Answer>
      </Check>
      <Slot id="pt-shell" />

      <Next>
        <NextLesson id="design-refactoring">
          Refactoring: changing the shape of working code in small steps, each one kept safe by tests, and the code
          smells that say which step to take.
        </NextLesson>
        <p>
          <strong className="font-medium">Patterns at a lab.</strong> Training frameworks are built from these three:
          schedules, losses and optimisers chosen by name from a registry, and callbacks for logging, checkpoints and
          evaluation. Evaluation code is kept pure wherever it can be, so that a score can be computed again, from the
          same outputs, and come out the same.
        </p>
      </Next>
    </>
  );
}

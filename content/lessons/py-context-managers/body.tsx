import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { WithTrace } from "@/components/viz/lazy";

/** Python in depth, lesson 9: context managers, and exceptions of your own. */
export default function Body() {
  return (
    <>
      <p>
        Much of what a program uses must be given back: a file must be closed, a lock released, a setting changed for a
        test put back. A <Code>try</Code> with a <Code>finally</Code> does it, but must be written out every time, and
        forgetting once leaks. A <Code>with</Code> statement puts the giving back inside the thing itself. Then, since
        errors are what make the giving back hard, this lesson ends with errors of your own.
      </p>

      <h2 className="text-h4">Context managers</h2>
      <Definition term="Context manager">
        <p>
          A context manager is an object with two special methods, used by <Code>with</Code>. <Code>with m as x:</Code>{" "}
          calls <Code>m.__enter__()</Code> and names what it returns <Code>x</Code>, runs the block, and then calls{" "}
          <Code>m.__exit__(kind, value, tb)</Code>, however the block ends: at its last line, at a <Code>return</Code>{" "}
          or <Code>break</Code>, or with an error. A file is one: its <Code>__exit__</Code> closes it.
        </p>
      </Definition>
      <TryIt id="cm-try-file">
        <p>
          Run it: the file is open inside the block and closed after it, though nothing called <Code>close</Code>. Then
          put <Code>1 / 0</Code> on the line after the write, and see that the first line was still written and the file
          closed.
        </p>
      </TryIt>
      <Principle name="What __exit__ is told">
        <p>
          When the block ran cleanly, <Code>__exit__</Code> is given three Nones. When it raised, it is given the
          error&rsquo;s class, the error itself and its traceback. If <Code>__exit__</Code> returns something true, the
          error is swallowed, and the program carries on after the <Code>with</Code>; otherwise, as when it returns{" "}
          <Code>None</Code>, the error goes on as if there were no <Code>with</Code>. <Code>contextlib.suppress</Code>{" "}
          is a ready-made manager that swallows the kinds of error it is given.
        </p>
      </Principle>
      <Example name="A manager that reports">
        <CodeBlock>{`class Report:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("begin", self.name)
        return self

    def __exit__(self, kind, value, tb):
        print("end", self.name, "with", kind.__name__ if kind else "no error")

with Report("load"), Report("parse"):
    print("working")`}</CodeBlock>
        <p>
          This prints begin load, begin parse, working, end parse with no error, end load with no error. Several
          managers in one <Code>with</Code> are entered in order and left in reverse, as if each were inside the one
          before it.
        </p>
      </Example>
      <Interactive name="A with statement, traced">
        <p className="text-body text-ink-secondary">
          Use one manager or two, let the body raise, and let <Code>__exit__</Code> swallow the error. Watch which{" "}
          <Code>__exit__</Code> sees the error, and whether the line after the <Code>with</Code> runs.
        </p>
        <WithTrace />
      </Interactive>
      <Principle name="Managers from generators">
        <p>
          <Code>@contextmanager</Code>, from <Code>contextlib</Code>, makes a context manager from a generator function
          with one <Code>yield</Code>. The code before the <Code>yield</Code> is the entering, the value yielded is what{" "}
          <Code>as</Code> names, and the code after it is the leaving. An error in the block is raised inside the
          generator, at the <Code>yield</Code>, so the leaving must sit in a <Code>finally</Code> round it, or an error
          skips it.
        </p>
      </Principle>
      <Example name="A change put back">
        <CodeBlock>{`from contextlib import contextmanager

@contextmanager
def indent(lines):
    lines.append("<")
    try:
        yield len(lines)
    finally:
        lines.append(">")

out = []
with indent(out) as depth:
    out.append(f"inside at {depth}")
print(out)`}</CodeBlock>
        <p>
          This prints <Code>[&apos;&lt;&apos;, &apos;inside at 1&apos;, &apos;&gt;&apos;]</Code>. Had the block raised,
          the <Code>finally</Code> would still have added the closing mark.
        </p>
      </Example>
      <Gap>
        <p>
          A <Code>with</Code> closes the file, but leaves its name: <Code>f</Code> still names the closed file after the
          block, and reading or writing through it stops with ValueError: I/O operation on closed file. Do the work
          inside the block.
        </p>
      </Gap>
      <Slot id="cm-with" />
      <Check>
        <p>
          A test changes a setting with a manager that puts it back in its <Code>__exit__</Code>. The test fails halfway
          with an AssertionError. Is the setting put back, and does the test still fail?
        </p>
        <Answer>
          <p>
            Yes to both. <Code>__exit__</Code> runs however the block ends, so the setting is put back, and unless it
            returns something true, the AssertionError goes on, so the test still fails, as it should.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Exceptions of your own</h2>
      <Definition term="Exception class">
        <p>
          An exception is an object of a class built on <Code>Exception</Code>, so a class of your own,{" "}
          <Code>class NotFound(Exception): pass</Code>, is a new kind of error. An <Code>except</Code> clause catches
          the class it names and every subclass of it. So a library defines one base class for all its errors and
          subclasses for each kind: a caller can catch one kind, or all of the library&rsquo;s at once, and nothing
          else.
        </p>
      </Definition>
      <Principle name="Messages and fields">
        <p>
          What an error prints is the message passed to <Code>Exception</Code>&rsquo;s <Code>__init__</Code>. An
          exception class can take arguments of its own, keep them as attributes for the code that catches it, such as a
          status code or a line number, and pass a finished message on with <Code>super().__init__(…)</Code>. Python
          tries <Code>except</Code> clauses in order and runs the first that matches, so a subclass must come before its
          parent.
        </p>
      </Principle>
      <Principle name="raise ... from">
        <p>
          Raising a new error inside an <Code>except</Code> keeps the one being handled as the new error&rsquo;s{" "}
          <Code>__context__</Code>, and a traceback shows both, saying the second happened during the handling of the
          first. <Code>raise New(…) from e</Code> says the first caused the second: it sets <Code>__cause__</Code>, and
          the traceback says so. This is how a library turns a low-level error into one of its own without losing the
          detail.
        </p>
      </Principle>
      <Example name="A missing setting">
        <CodeBlock>{`class ConfigError(Exception):
    pass

def setting(config, name):
    try:
        return config[name]
    except KeyError as e:
        raise ConfigError(f"missing setting {name!r}") from e

try:
    setting({"rate": 0.1}, "steps")
except ConfigError as e:
    print(e, "|", repr(e.__cause__))`}</CodeBlock>
        <p>
          This prints <Code>missing setting &apos;steps&apos; | KeyError(&apos;steps&apos;)</Code>. The caller catches
          the library&rsquo;s own error, which says what went wrong in its terms, and the KeyError is kept for whoever
          debugs it.
        </p>
      </Example>
      <Slot id="ce-errors" />
      <Check>
        <p>
          Why build a library&rsquo;s errors on a base class of its own rather than raise plain <Code>Exception</Code>{" "}
          with a message?
        </p>
        <Answer>
          <p>
            A caller can then catch exactly the library&rsquo;s errors, with <Code>except LibraryError</Code>, or one
            kind of them, without also catching bugs such as a TypeError in their own code. Catching plain Exception
            catches everything.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="cm-write" />

      <Next>
        <NextLesson id="py-typing">
          Type hints: writing down what each name and function takes and gives, and a type checker that reads them and
          finds mistakes before the program runs.
        </NextLesson>
        <p>
          <strong className="font-medium">No grad and clean shutdowns.</strong> PyTorch&rsquo;s{" "}
          <Code>with torch.no_grad():</Code> turns off gradient tracking for a block and turns it back on however the
          block ends. Training scripts open log files and checkpoints in <Code>with</Code> blocks, so a crash halfway
          through an epoch still leaves them closed and readable.
        </p>
      </Next>
    </>
  );
}

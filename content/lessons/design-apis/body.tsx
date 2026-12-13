import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { VersionBump } from "@/components/viz/lazy";

/** Software design and code review, lesson 6: interfaces that are small and hard to misuse, and changing them by semantic versioning. */
export default function Body() {
  return (
    <>
      <p>
        Inside a program, a bad interface costs its author. A library&rsquo;s interface, its <em>API</em>, costs every
        program that calls it, and once those programs exist it can barely change. So a library is designed from the
        caller&rsquo;s side: what is the shortest correct call, and what is the easiest mistake?
      </p>

      <h2 className="text-h4">Small and hard to misuse</h2>
      <Principle name="Make the common case one short call">
        <p>
          Few functions, each doing a lot, with defaults that suit most callers. <Code>open(path)</Code> reads text in
          the platform&rsquo;s encoding with no other argument; the options are there when needed and invisible when
          not. Every function, parameter and class added to an interface is one more thing every caller must read about
          and every later version must keep.
        </p>
      </Principle>
      <Principle name="Options by keyword, and names that may change by position">
        <p>
          Parameters after a bare <Code>*</Code> are <em>keyword-only</em>: a caller must name them, so{" "}
          <Code>save(model, path, overwrite=True)</Code> says what it means, and a stray <Code>True</Code> can never
          land in the wrong option. Parameters before a <Code>/</Code> are <em>positional-only</em>: a caller cannot
          name them, so the library may rename them freely.
        </p>
        <CodeBlock>{"def clip(x, /, low, high, *, inclusive=True): ..."}</CodeBlock>
        <p>
          Here <Code>x</Code> is passed by position alone, <Code>low</Code> and <Code>high</Code> either way, and{" "}
          <Code>inclusive</Code> by keyword alone.
        </p>
      </Principle>
      <TryIt id="ap-try-keywords">
        <p>
          Run it and read the error the second call raises. Then remove the <Code>*</Code> and run it again: the call
          now runs, with <Code>True</Code> landing silently in <Code>overwrite</Code>. Which would you rather a caller
          met?
        </p>
      </TryIt>
      <Slot id="ap-small" />

      <Principle name="Make wrong calls fail, and right answers one type">
        <p>
          A fixed set of choices is an <Code>Enum</Code>, not a string: <Code>Split.TRAIN</Code> cannot be misspelt
          without an error, and the strings a caller may still pass are turned into members at the boundary, where a
          wrong one raises at once with the allowed values in its message. An answer is always one type: a function that
          returns a list, or <Code>None</Code> when there is nothing, makes every caller check; one that returns{" "}
          <Code>False</Code> for &ldquo;not found&rdquo; and <Code>0</Code> for a real price of zero cannot be read at
          all.
        </p>
      </Principle>
      <Gap>
        <p>
          Least surprise: a library&rsquo;s functions should agree with each other and with Python. If{" "}
          <Code>copy(src, dst)</Code> takes the source first, so must <Code>move</Code>; if one function calls it{" "}
          <Code>path</Code>, none should call it <Code>filename</Code>. A caller who has learnt one function should be
          able to guess the next.
        </p>
      </Gap>
      <Check>
        <p>
          A loading function takes <Code>(name, split, streaming, cache_dir, revision)</Code>, all by position. Callers
          write <Code>load(&quot;wiki&quot;, &quot;train&quot;, True, None, &quot;v2&quot;)</Code>. Redesign the
          signature for its callers.
        </p>
        <Answer>
          <p>
            Keep <Code>name</Code> positional, make <Code>split</Code> an <Code>Enum</Code> with a default, and put the
            rest after a <Code>*</Code> with defaults:{" "}
            <Code>load(name, split=Split.TRAIN, *, streaming=False, cache_dir=None, revision=None)</Code>. The common
            call is then <Code>load(&quot;wiki&quot;)</Code>, and the rare one names what it changes.
          </p>
        </Answer>
      </Check>
      <Slot id="ap-misuse" />

      <h2 className="text-h4">Changing an API</h2>
      <Definition term="Semantic versioning">
        <p>
          A version number <Code>MAJOR.MINOR.PATCH</Code> that says what changed. A <em>patch</em> fixes bugs, a{" "}
          <em>minor</em> release adds something that every existing call survives, and a <em>major</em> release makes a
          change some existing caller could notice. Each resets the numbers after it: after <Code>1.4.2</Code> come{" "}
          <Code>1.4.3</Code>, <Code>1.5.0</Code> and <Code>2.0.0</Code>. While the major number is 0, the library is
          still finding its shape, and anything may change.
        </p>
      </Definition>
      <Table
        label="What a change calls for"
        columns={["Change", "Release"]}
        rows={[
          ["A bug fixed, nothing added", "patch"],
          ["A new function, or a new parameter with a default", "minor"],
          ["A function or parameter removed or renamed", "major"],
          ["A default changed, or a different type returned", "major"],
          ["Positional parameters reordered, or made keyword-only", "major"],
          ["A new error raised for calls that used to work", "major"],
        ]}
      />
      <p>
        The visual below gives version 1.4.0 of a small library three callers, and six changes its maintainer might
        make. Choose each change and watch the callers.
      </p>
      <Interactive name="Versioning">
        <p className="text-body text-ink-secondary">
          The changed line is marked. Each caller shows what it prints after the change, or the error it stops with.
        </p>
        <VersionBump />
      </Interactive>
      <Slot id="vr-semver" />

      <Principle name="Deprecate before removing">
        <p>
          To rename or remove something, keep the old name working for at least one minor release and warn the callers
          who still use it. The warning is a <Code>DeprecationWarning</Code>, raised with <Code>stacklevel=2</Code> so
          that it names the caller&rsquo;s line, the one that needs changing, rather than the library&rsquo;s own. The
          next major release removes the old name.
        </p>
      </Principle>
      <Example name="A function renamed, with its old name kept for a while">
        <CodeBlock>
          {
            'import warnings\n\n\ndef read_rows(path):\n    ...\n\n\ndef load_rows(path):\n    """Deprecated since 1.6, removed in 2.0: use read_rows."""\n    warnings.warn("load_rows is deprecated, use read_rows", DeprecationWarning, stacklevel=2)\n    return read_rows(path)'
          }
        </CodeBlock>
        <p>
          A caller pins the range it was written for, <Code>mylib&gt;=1.6,&lt;2</Code>, so that it gets every fix and
          addition and no break.
        </p>
      </Example>
      <Check>
        <p>
          A maintainer changes a function so that it raises <Code>ValueError</Code> on an empty list, where it used to
          return 0. They call it a bug fix and release a patch. What might go wrong, and what should they have done?
        </p>
        <Answer>
          <p>
            Callers that relied on 0 for an empty list now crash after a routine upgrade, inside a range they pinned as
            safe. A new error for calls that used to work is a break: release it in a major version, or first warn, then
            change.
          </p>
        </Answer>
      </Check>
      <Slot id="vr-deprecate" />

      <Next>
        <NextLesson id="design-review">
          Code review: reading someone else&rsquo;s change for correctness first, then design, then style, and writing
          your own changes so that they are easy to review.
        </NextLesson>
        <p>
          <strong className="font-medium">APIs at a lab.</strong> A model served to the world is an API, and so is the
          internal library every researcher imports. A changed default in either, a temperature or a tokeniser setting,
          shifts results in experiments nobody knew were affected, which is why such changes ship behind version numbers
          and deprecation warnings rather than quietly.
        </p>
      </Next>
    </>
  );
}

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
import { TypeNarrowing } from "@/components/viz/lazy";

/** Networking and web APIs, lesson 4: TypeScript. */
export default function Body() {
  return (
    <>
      <p>
        In JavaScript a misspelt property is <Code>undefined</Code>, and the page breaks somewhere else, later, for
        someone else. TypeScript reads the program first and refuses to run it. You have met the idea in mypy and
        Python&rsquo;s type hints; here the types say more, and the checker is part of the language.
      </p>

      <h2 className="text-h4">Types, checked and then erased</h2>
      <Definition term="Type annotation">
        <p>
          The type of a name, a parameter or a result, after a colon:{" "}
          <Code>{"function label(name: string, price: number): string { }"}</Code>. Parameters always need one.
          Elsewhere TypeScript usually works it out from the value, so <Code>const price = 250;</Code> needs nothing.
        </p>
      </Definition>
      <Table
        label="Types as Python and TypeScript write them"
        columns={["Python", "TypeScript"]}
        rows={[
          [<Code key="p">int, float</Code>, <Code key="t">number</Code>],
          [<Code key="p">str, bool</Code>, <Code key="t">string, boolean</Code>],
          [<Code key="p">list[int]</Code>, <Code key="t">number[]</Code>],
          [<Code key="p">dict[str, int]</Code>, <Code key="t">{"Record<string, number>"}</Code>],
          [<Code key="p">str | None</Code>, <Code key="t">string | null</Code>],
          [<Code key="p">Callable[[str], int]</Code>, <Code key="t">{"(text: string) => number"}</Code>],
          [<Code key="p">Literal[&quot;up&quot;, &quot;down&quot;]</Code>, <Code key="t">{'"up" | "down"'}</Code>],
          [
            <Code key="p">class Kite(TypedDict): name: str</Code>,
            <Code key="t">{"type Kite = { name: string };"}</Code>,
          ],
        ]}
      />
      <Definition term="Object type">
        <p>
          The properties an object must have, and the type of each:{" "}
          <Code>{"type Kite = { name: string; price: number; colour?: string };"}</Code>. The question mark says that{" "}
          <Code>colour</Code> may be missing, so its type is <Code>string | undefined</Code>. An <Code>interface</Code>{" "}
          says the same in another way.
        </p>
      </Definition>
      <Example name="What the checker says">
        <CodeBlock label="label.ts">{`type Kite = { name: string; price: number };

function label(kite: Kite): string {
  return \`\${kite.name}: \${kite.price}\`;
}

console.log(label({ name: "Dart", price: "250" }));`}</CodeBlock>
        <p>
          Line 7 is reported as TS2322,{" "}
          <Code>Type &apos;string&apos; is not assignable to type &apos;number&apos;.</Code> Read it from the left: what
          you have, then what is wanted there. Nothing runs, not even line 1, until every error is gone.
        </p>
      </Example>
      <TryIt id="nt-try-types">
        <p>
          It runs, and prints 3 and then 33. Change <Code>count: 2</Code> to <Code>cuont: 2</Code> and the checker names
          the line. It said nothing about the second total, though: <Code>as Order</Code> told it to take our word for
          what the text holds, and the text holds <Code>&quot;3&quot;</Code>.
        </p>
      </TryIt>
      <Principle name="Types are gone when the program runs">
        <p>
          The compiler checks the types and then removes them. What runs is plain JavaScript, so a type never converts a
          value or checks one that arrives while the program is running. <Code>JSON.parse</Code> gives the type{" "}
          <Code>any</Code>, which lets everything through, and <Code>as</Code> is a claim, not a check. The next section
          has the honest way.
        </p>
      </Principle>
      <Slot id="ty-types" />

      <h2 className="text-h4">Types fit by shape</h2>
      <Principle name="Structural typing">
        <p>
          An object fits a type when it has the properties the type asks for, whatever else it has and whatever it is
          called. <Code>{'const reel = { name: "Reel", price: 40, metres: 100 };'}</Code> may be passed wherever a{" "}
          <Code>Kite</Code> is wanted. It is how Protocols work in Python, for every type.
        </p>
      </Principle>
      <Gap>
        <p>
          There is one exception, and it is there to help. An object written out on the spot, where a <Code>Kite</Code>{" "}
          is wanted, may not have a property that <Code>Kite</Code> lacks, since nobody could ever read it and it is
          probably a misspelling.
        </p>
      </Gap>
      <Definition term="Literal type">
        <p>
          <Code>&quot;open&quot;</Code> is also a type, with one value in it. So{" "}
          <Code>{'type Status = "open" | "closed";'}</Code> allows two texts and no others. A <Code>const</Code> keeps
          its literal type, but a <Code>let</Code> may change, so <Code>{'let s = "open";'}</Code> is only a{" "}
          <Code>string</Code>, and does not fit <Code>Status</Code>.
        </p>
      </Definition>
      <Slot id="ty-shape" />

      <h2 className="text-h4">Unions, and narrowing them</h2>
      <Definition term="Union and narrowing">
        <p>
          A value of type <Code>string | number</Code> may be either, so you may do with it only what both allow. Ask
          which it is, and inside the branch the type is <strong className="font-medium">narrowed</strong> to the
          answer. After a branch that returns or throws, what it dealt with is gone from the type.
        </p>
      </Definition>
      <Table
        label="Checks that narrow"
        columns={["Check", "Tells apart"]}
        rows={[
          [<Code key="c">{'typeof x === "string"'}</Code>, "text, numbers, booleans, functions and objects"],
          [<Code key="c">x === null</Code>, "one value from the rest"],
          [<Code key="c">x instanceof Date</Code>, "objects made by a class"],
          [<Code key="c">Array.isArray(x)</Code>, "arrays from everything else"],
          [<Code key="c">{'"name" in x'}</Code>, "objects that have a property from those that do not"],
          [<Code key="c">{'x.kind === "ok"'}</Code>, "the members of a discriminated union"],
        ]}
      />
      <Definition term="Discriminated union">
        <p>
          Object types that share one property, often called <Code>kind</Code> or <Code>type</Code>, with a different
          literal in each. Each case has only the properties that make sense in it, so a reply that failed has no items
          to read by mistake, and one check of <Code>kind</Code> settles all of them.
        </p>
      </Definition>
      <p>The visual below steps through three functions and shows what the checker knows of one name at each line.</p>
      <Interactive name="A union, narrowed line by line">
        <p className="text-body text-ink-secondary">
          Step through each function. For every step, say the type before you look, and name the check that took the
          rest away.
        </p>
        <TypeNarrowing />
      </Interactive>
      <Slot id="na-narrow" />

      <TryIt id="nt-try-union">
        <p>
          Add a third member to <Code>Reply</Code>, <Code>{'| { kind: "waiting"; seconds: number }'}</Code>, and run it.
          The error is at <Code>missed</Code>: the new case can reach that line, and nothing fits <Code>never</Code>.
        </p>
      </TryIt>
      <Principle name="Let the compiler find the missing case">
        <p>
          <Code>never</Code> is the type with no values: what is left when every case has been dealt with. Assign what
          is left to a <Code>never</Code>, and the day someone adds a case, the compiler points at every{" "}
          <Code>switch</Code> that has not heard of it.
        </p>
      </Principle>
      <Definition term="unknown">
        <p>
          The type of a value about which nothing is known yet. Anything fits it, as with <Code>any</Code>, but nothing
          may be done with it until a check has narrowed it. Give it to whatever comes from outside, and check the shape
          once, where it comes in.
        </p>
      </Definition>
      <Gap>
        <p>
          <Code>typeof null</Code> is <Code>&quot;object&quot;</Code>, a slip from 1995 that can never be put right. So
          a check for an object is two: <Code>{'typeof x === "object" && x !== null'}</Code>. And narrowing with{" "}
          <Code>if (count)</Code> takes away 0 as well as <Code>undefined</Code>.
        </p>
      </Gap>
      <Check>
        <p>
          A colleague types a reply as <Code>{"{ ok: boolean; items?: string[]; error?: string }"}</Code>. What can go
          wrong that a discriminated union would rule out?
        </p>
        <Answer>
          <p>
            It allows replies that make no sense: one that is not ok and has no error, or one with both. And checking{" "}
            <Code>reply.ok</Code> tells the checker nothing about <Code>items</Code>, so every use of it needs another
            check. With <Code>{"{ ok: true; items: string[] } | { ok: false; error: string }"}</Code>, asking{" "}
            <Code>ok</Code> settles both.
          </p>
        </Answer>
      </Check>
      <Slot id="na-unions" />

      <h2 className="text-h4">Generics</h2>
      <p>
        What does a function that gives the last item of an array return? With <Code>any[]</Code> it returns{" "}
        <Code>any</Code>, and the checking stops there. With <Code>string[]</Code> it works for text alone.
      </p>
      <Definition term="Type parameter">
        <p>
          A name in angle brackets that stands for a type, filled in at each call:{" "}
          <Code>{"function last<T>(items: T[]): T | undefined"}</Code>. Called with a <Code>string[]</Code>,{" "}
          <Code>T</Code> is <Code>string</Code>, worked out from the argument, and the result is{" "}
          <Code>string | undefined</Code>. What goes in comes out with its type kept.
        </p>
      </Definition>
      <TryIt id="nt-try-generic">
        <p>
          <Code>pluck</Code> takes the name of a property and gives an array of whatever type that property has. Change{" "}
          <Code>&quot;price&quot;</Code> to <Code>&quot;name&quot;</Code>, and then to <Code>&quot;size&quot;</Code>,
          and read the two errors.
        </p>
      </TryIt>
      <Principle name="extends sets a condition">
        <p>
          <Code>T</Code> could be anything, so nothing may be done with it.{" "}
          <Code>{"T extends { length: number }"}</Code> accepts only types with a length, and then <Code>length</Code>{" "}
          may be read. <Code>keyof T</Code> is the union of <Code>T</Code>&rsquo;s property names, so{" "}
          <Code>K extends keyof T</Code> is one of those names, and <Code>T[K]</Code> is the type of that property.
        </p>
      </Principle>
      <Table
        label="Types that take types"
        columns={["Type", "What it is"]}
        rows={[
          [<Code key="t">{"Map<string, number>"}</Code>, "a Map from text to numbers"],
          [<Code key="t">{"Promise<Order>"}</Code>, "an Order that will arrive later, as the next lesson explains"],
          [<Code key="t">{'Record<"up" | "down", number>'}</Code>, "an object with both of these keys, each a number"],
          [<Code key="t">{"Partial<Order>"}</Code>, "an Order in which any property may be missing"],
          [<Code key="t">{'Pick<Order, "item">'}</Code>, "only these properties of an Order"],
          [<Code key="t">{'Omit<Order, "note">'}</Code>, "an Order without these"],
        ]}
      />
      <Example name="A result that says whether it worked">
        <CodeBlock label="result.ts">{`type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function parsePort(text: string): Result<number> {
  const port = Number(text);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return { ok: false, error: \`\${text} is not a port\` };
  }
  return { ok: true, value: port };
}`}</CodeBlock>
        <p>
          One type for the results of every function that may fail. A caller cannot reach <Code>value</Code> without
          first asking <Code>ok</Code>, and then <Code>value</Code> is a <Code>number</Code> here and whatever{" "}
          <Code>T</Code> is elsewhere.
        </p>
      </Example>
      <Gap>
        <p>
          A type parameter used once does nothing: <Code>{"function log<T>(x: T): void"}</Code> is{" "}
          <Code>function log(x: unknown): void</Code> with more to read. Use one to tie two places together, an argument
          to the result or to another argument.
        </p>
      </Gap>
      <Slot id="ge-generics" />

      <Next>
        <NextLesson id="net-async-ts">
          Promises and <Code>fetch</Code>: how a page waits for the network without stopping, and what a reply&rsquo;s
          type can and cannot promise.
        </NextLesson>
        <p>
          <strong className="font-medium">Checking at the boundary.</strong> The types on the two sides of an API are
          written by different people, and nothing compares them. The server lesson checks every request as it comes in,
          with Pydantic, for the reason that <Code>unknown</Code> exists here.
        </p>
      </Next>
    </>
  );
}

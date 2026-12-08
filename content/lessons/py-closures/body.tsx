import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { DecoratorTrace } from "@/components/viz/lazy";

/** Python in depth, lesson 3: closures, and decorators built from them. */
export default function Body() {
  return (
    <>
      <p>
        A function&rsquo;s local names usually last only as long as its call. But a function can make another function
        and return it, and the inner one can use the outer one&rsquo;s names. Python keeps those names alive for as long
        as the inner function lives. That one rule gives functions that remember, and decorators, which change what a
        function does without touching its code.
      </p>

      <h2 className="text-h4">Closures</h2>
      <Definition term="Closure">
        <p>
          A closure is a function defined inside another function that uses names from the outer one. When the outer
          function returns the inner one, the inner one keeps the outer names themselves, and reads whatever values they
          hold when it runs. Each call of the outer function makes a fresh inner function, with fresh names of its own.
        </p>
      </Definition>
      <Example name="A factor remembered">
        <CodeBlock>{`def make_multiplier(k):
    def times(x):
        return x * k
    return times

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(5), triple(5), double(triple(1)))`}</CodeBlock>
        <p>
          This prints <Code>10 15 6</Code>. The call <Code>make_multiplier(2)</Code> has returned by the time{" "}
          <Code>double(5)</Code> runs, but <Code>double</Code> still has its own <Code>k</Code>, which is 2, and{" "}
          <Code>triple</Code> has another, which is 3.
        </p>
      </Example>
      <Principle name="Changing an outer name: nonlocal">
        <p>
          A closure can read an outer name freely. But assigning to a name inside a function makes it local to that
          function, so <Code>total += x</Code> in the inner function refers to an inner <Code>total</Code> that has no
          value yet. <Code>nonlocal total</Code> at the top of the inner function says the name is the outer one, and
          assignments then change it.
        </p>
      </Principle>
      <Example name="A running total">
        <CodeBlock>{`def make_total():
    total = 0
    def add(x):
        nonlocal total
        total += x
        return total
    return add

add = make_total()
add(5)
print(add(3))`}</CodeBlock>
        <p>
          This prints 8: the first call makes <Code>total</Code> 5, and the second adds 3 to the same <Code>total</Code>
          . Without the <Code>nonlocal</Code> line, the first call stops with UnboundLocalError: cannot access local
          variable &lsquo;total&rsquo; where it is not associated with a value.
        </p>
      </Example>
      <Slot id="cz-closures" />
      <TryIt id="cz-try-counter">
        <p>
          Run it. The two counters count apart, because each call of <Code>make_counter</Code> made a fresh{" "}
          <Code>count</Code>. Then give <Code>make_counter</Code> a parameter <Code>start</Code>, so a counter can start
          from any number.
        </p>
      </TryIt>
      <Gap>
        <p>
          A closure keeps the name, not the value the name had when the closure was made. Functions made in a loop all
          share the loop&rsquo;s name, and see its last value:{" "}
          <Code>{`[f() for f in [lambda: i for i in range(3)]]`}</Code> is <Code>[2, 2, 2]</Code>. A default value is
          worked out when the function is made, so <Code>lambda i=i: i</Code> keeps each value, giving{" "}
          <Code>[0, 1, 2]</Code>.
        </p>
      </Gap>
      <Slot id="cz-late" />
      <Check>
        <p>
          After <Code>fs = [make_multiplier(k) for k in range(1, 4)]</Code>, what is <Code>[f(10) for f in fs]</Code>?
          Does it fall into the loop trap above?
        </p>
        <Answer>
          <p>
            <Code>[10, 20, 30]</Code>, and no. Each call of <Code>make_multiplier</Code> has its own <Code>k</Code>,
            fixed when the call is made, so the three functions keep 1, 2 and 3. The trap needs one name shared by every
            function.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Decorators</h2>
      <Definition term="Decorator">
        <p>
          A decorator is a function that takes a function and returns a function, usually a new one wrapped around the
          old. Writing <Code>@d</Code> on the line above <Code>def f</Code> means <Code>f = d(f)</Code> straight after
          the <Code>def</Code>: the name <Code>f</Code> then stands for what <Code>d</Code> returned.
        </p>
      </Definition>
      <Example name="Shouting">
        <CodeBlock>{`def shout(f):
    def wrapper(*args, **kwargs):
        return f(*args, **kwargs).upper()
    return wrapper

@shout
def greet(name, greeting="hello"):
    return f"{greeting}, {name}"

print(greet("asha"), greet("ravi", greeting="hi"))`}</CodeBlock>
        <p>
          This prints <Code>HELLO, ASHA HI, RAVI</Code>. <Code>greet</Code> is now <Code>wrapper</Code>, a closure that
          keeps the old <Code>greet</Code> as <Code>f</Code>. Its <Code>*args</Code> and <Code>**kwargs</Code> take
          whatever arguments it is given and pass them on unchanged, so one decorator fits any function.
        </p>
      </Example>
      <Principle name="Several decorators">
        <p>
          The decorator nearest the <Code>def</Code> is applied first. <Code>@a</Code> above <Code>@b</Code> above{" "}
          <Code>def f</Code> means <Code>f = a(b(f))</Code>: a call goes through <Code>a</Code>&rsquo;s wrapper first,
          then <Code>b</Code>&rsquo;s, then the function. Swapping the two lines can change what happens.
        </p>
      </Principle>
      <Interactive name="A traced call">
        <p className="text-body text-ink-secondary">
          <Code>traced</Code> prints every call that reaches its wrapper, indented by how deep the calls go. Change{" "}
          <Code>n</Code>, and add a cache under <Code>traced</Code> or over it. Under it, every call is still printed,
          but the cache answers a repeated one without going deeper; over it, a repeated call never reaches{" "}
          <Code>traced</Code> at all.
        </p>
        <DecoratorTrace />
      </Interactive>
      <Slot id="dk-decorators" />
      <Principle name="functools.cache">
        <p>
          <Code>@cache</Code>, from <Code>functools</Code>, keeps a dictionary from each call&rsquo;s arguments to its
          answer, and answers a repeated call from it. The arguments are its keys, so they must be hashable: a list
          argument stops with TypeError: unhashable type: &lsquo;list&rsquo;. <Code>@lru_cache(maxsize=128)</Code> keeps
          only the 128 answers used most recently. Cache only a function whose answer depends on its arguments alone: a
          cached function that reads the time, or a file, returns old answers.
        </p>
      </Principle>
      <Gap>
        <p>
          A wrapper takes the place of the function, name and all: after <Code>@shout</Code>,{" "}
          <Code>greet.__name__</Code> is <Code>&apos;wrapper&apos;</Code>, which makes tracebacks and test reports
          harder to read. Putting <Code>@functools.wraps(f)</Code> above <Code>def wrapper</Code> copies the name and
          docstring of <Code>f</Code> across.
        </p>
      </Gap>
      <Slot id="dk-cache" />
      <Check>
        <p>
          A decorator <Code>twice</Code> returns a wrapper that calls <Code>f</Code> two times and returns the second
          answer. With <Code>@twice</Code> above <Code>@twice</Code> above a function that prints{" "}
          <Code>&quot;hi&quot;</Code>, how many times does one call print it?
        </p>
        <Answer>
          <p>
            Four. The function is <Code>twice(twice(f))</Code>: the outer wrapper calls the inner wrapper two times, and
            each of those calls <Code>f</Code> two times.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="cz-write" />

      <Next>
        <p>
          <strong className="font-medium">Induction.</strong> Next in maths, how to prove a statement for every natural
          number, as recursion computes for every one: a base case, and a step from each case to the next.
        </p>
        <p>
          <strong className="font-medium">Classes and objects.</strong> Next in Python, a closure&rsquo;s idea grown up:
          data and the functions that work on it kept together, as classes, with special methods that let your own
          values be printed, compared and sorted.
        </p>
        <p>
          <strong className="font-medium">Callbacks and compiled functions.</strong> Training libraries are handed
          callbacks, functions to call after each step, and closures carry the state each callback needs.{" "}
          <Code>@torch.compile</Code> is a decorator: it takes a model&rsquo;s function and returns a faster one that
          does the same.
        </p>
      </Next>
    </>
  );
}

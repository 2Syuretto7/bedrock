import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { DecoratorTrace } from "@/components/viz/lazy";

/** Python in depth, lesson 4: decorators, and the tools functools gives for them. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson ended with functions that make functions. Their commonest use has a line of its own in Python:
        an <Code>@</Code> above a <Code>def</Code>, which hands the new function to another function and keeps whatever
        comes back. That is a decorator. Python&rsquo;s own library has many, every framework you will meet uses them,
        and you have used some already: <Code>@pytest.fixture</Code> and <Code>@pytest.mark.parametrize</Code> are
        decorators.
      </p>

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
      <TryIt id="dk-try-traced">
        <p>
          Run it: <Code>traced</Code> prints each call that reaches it and the answer that comes back. Then put{" "}
          <Code>@traced</Code> above a recursive function, such as a factorial, and watch every call on the way down and
          every answer on the way back.
        </p>
      </TryIt>
      <Principle name="A decorator runs once, at the def">
        <p>
          The decorator itself runs a single time, when Python runs the <Code>def</Code>, before anything calls the
          function. Its wrapper is what runs on every call. So a decorator can also do its work once and return the
          function unchanged, with no wrapper at all.
        </p>
      </Principle>
      <Example name="A table of commands">
        <CodeBlock>{`commands = {}

def command(f):
    commands[f.__name__] = f
    return f

@command
def hello(name):
    return "hello " + name

@command
def bye(name):
    return "bye " + name

print(sorted(commands), commands["bye"]("ravi"))`}</CodeBlock>
        <p>
          This prints <Code>[&apos;bye&apos;, &apos;hello&apos;] bye ravi</Code>. Each <Code>def</Code> put its function
          in the table as it ran, before either was called. A program can then look a command up by the name a user
          types, and adding a command is one <Code>@command</Code> on a new function.
        </p>
      </Example>
      <Principle name="Several decorators">
        <p>
          The decorator nearest the <Code>def</Code> is applied first. <Code>@a</Code> above <Code>@b</Code> above{" "}
          <Code>def f</Code> means <Code>f = a(b(f))</Code>: a call goes through <Code>a</Code>&rsquo;s wrapper first,
          then <Code>b</Code>&rsquo;s, then the function. Swapping the two lines can change what happens.
        </p>
      </Principle>
      <Gap>
        <p>
          A decorator must return something to call. One that builds its wrapper and never returns it returns{" "}
          <Code>None</Code>, so the decorated name becomes <Code>None</Code>. The <Code>def</Code> runs without
          complaint; the first call is what fails.
        </p>
      </Gap>
      <Slot id="dk-decorators" />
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

      <h2 className="text-h4">Tools from functools</h2>
      <Principle name="functools.wraps">
        <p>
          A wrapper takes the place of the function, name and all: after <Code>@shout</Code>,{" "}
          <Code>greet.__name__</Code> is <Code>&apos;wrapper&apos;</Code>, which makes tracebacks and test reports hard
          to read. Putting <Code>@wraps(f)</Code>, from <Code>functools</Code>, on the line above{" "}
          <Code>def wrapper</Code> copies the name and docstring of <Code>f</Code> onto the wrapper. Every decorator
          that returns a wrapper should use it.
        </p>
      </Principle>
      <Principle name="functools.cache">
        <p>
          <Code>@cache</Code> keeps a dictionary from each call&rsquo;s arguments to its answer, and answers a repeated
          call from it without running the body. The arguments are its keys, so they must be hashable: a list argument
          stops with TypeError: unhashable type: &lsquo;list&rsquo;. They are keyed as they were passed, so{" "}
          <Code>f(2, 3)</Code> and <Code>f(2, h=3)</Code> are two keys even when they mean the same.{" "}
          <Code>f.cache_info()</Code> reports the hits, calls answered from the cache, and the misses, calls that ran.
        </p>
        <p>
          <Code>@lru_cache(maxsize=128)</Code> keeps only the 128 answers used most recently; a new one pushes out the
          one used longest ago. Cache only a function whose answer depends on its arguments alone: a cached function
          that reads the time, or a file, returns old answers.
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
      <Slot id="dk-cache" />
      <Definition term="Decorator that takes arguments">
        <p>
          In <Code>@lru_cache(maxsize=2)</Code>, Python first calls <Code>lru_cache(maxsize=2)</Code>, and what that
          returns is the decorator. So a decorator of your own that takes arguments is three functions deep: one that
          takes the arguments and returns the decorator, the decorator, which takes the function, and the wrapper.
        </p>
      </Definition>
      <Example name="A prefix">
        <CodeBlock>{`from functools import wraps

def prefix(text):
    def decorate(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            return text + f(*args, **kwargs)
        return wrapper
    return decorate

@prefix("> ")
def quote(line):
    return line.strip()

print(quote("  to be  "), quote.__name__)`}</CodeBlock>
        <p>
          This prints <Code>&gt; to be quote</Code>. Each <Code>@prefix(...)</Code> is a fresh call of{" "}
          <Code>prefix</Code>, so each function it decorates keeps a <Code>text</Code> of its own, fixed as its{" "}
          <Code>def</Code> runs. That is why decorating functions in a loop is safe here, unlike the functions made in a
          loop in the last lesson: nothing is shared.
        </p>
      </Example>
      <Gap>
        <p>
          Leave the brackets off, <Code>@prefix</Code> on its own, and Python calls <Code>prefix(quote)</Code>: the
          function becomes <Code>text</Code>, and <Code>quote</Code> becomes <Code>decorate</Code>. Again nothing fails
          at the <Code>def</Code>, only later, far from the mistake.
        </p>
      </Gap>
      <Slot id="dk-args" />
      <Check>
        <p>
          Why is it <Code>@wraps(f)</Code>, with brackets and an argument, when <Code>@cache</Code> has neither?
        </p>
        <Answer>
          <p>
            <Code>wraps</Code> takes arguments: <Code>wraps(f)</Code> returns the decorator that copies the name of{" "}
            <Code>f</Code> onto whatever it decorates, so it needs to be told which function to copy from.{" "}
            <Code>cache</Code> is a decorator itself, applied to the function as it is.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="dk-write" />

      <Next>
        <NextLesson id="py-classes">
          Data and the functions that work on it kept together, as classes: objects with attributes and methods,
          attributes shared by every object of a class, and properties, which are made with a decorator.
        </NextLesson>
        <p>
          <strong className="font-medium">Compiled functions and routes.</strong> <Code>@torch.compile</Code> takes a
          model&rsquo;s function and returns a faster one that does the same, and a web framework&rsquo;s{" "}
          <Code>@app.get(&quot;/models&quot;)</Code> is a decorator that takes an argument and records the function in a
          table of addresses, as <Code>@command</Code> did.
        </p>
      </Next>
    </>
  );
}

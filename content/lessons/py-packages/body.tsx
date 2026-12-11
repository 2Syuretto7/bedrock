import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { ImportTrace } from "@/components/viz/lazy";

/** Python in depth, lesson 11: modules, packages and environments. */
export default function Body() {
  return (
    <>
      <p>
        A program soon outgrows one file, and soon needs code that other people wrote. This lesson is about both: how
        Python finds and runs the files a program imports, how files are grouped into packages, and how each project
        keeps the libraries it installs, in the versions it needs, apart from every other project&rsquo;s.
      </p>

      <h2 className="text-h4">Modules</h2>
      <Definition term="Module">
        <p>
          Every <Code>.py</Code> file is a module. <Code>import config</Code> looks for <Code>config.py</Code> in the
          folders listed in <Code>sys.path</Code>: the running program&rsquo;s own folder first, then the standard
          library, then the folder of installed packages, called <Code>site-packages</Code>. It runs the file from top
          to bottom in a namespace of its own, makes a module object whose attributes are that namespace&rsquo;s names,
          keeps it in the dictionary <Code>sys.modules</Code>, and names it <Code>config</Code>. A later import of
          config finds it in <Code>sys.modules</Code> and runs nothing: a module runs once, however often it is
          imported.
        </p>
      </Definition>
      <TryIt id="pk-try-modules">
        <p>
          Run it. A module is an object like any other, and importing it again, under another name, gives the same
          object. Then import <Code>random</Code> and print its <Code>__file__</Code> to see where the standard library
          lives.
        </p>
      </TryIt>
      <Principle name="import, and from ... import">
        <p>
          <Code>import config</Code> names the module, and <Code>config.RATE</Code> reads the module&rsquo;s RATE as it
          is now. <Code>from config import RATE</Code> runs the module in the same way, then gives the importing file a
          name of its own, RATE, for the value the module&rsquo;s RATE had at that moment; if the module later rebinds
          its RATE, the copy does not follow. <Code>import numpy as np</Code> names the module np.{" "}
          <Code>from config import *</Code> takes every name the module lists in <Code>__all__</Code>, or, without one,
          every name that does not start with an underscore. It hides where names come from, so keep it for trying
          things at the interpreter.
        </p>
      </Principle>
      <Principle name="A file that is also a program">
        <p>
          While a module runs, <Code>__name__</Code> holds its name, such as <Code>config</Code>; in the file Python was
          asked to run, it holds <Code>&quot;__main__&quot;</Code>. So the lines under{" "}
          <Code>if __name__ == &quot;__main__&quot;:</Code>, as in a command-line program, run when the file is the
          program, and are skipped when another file, or a test, imports it for its functions.
        </p>
      </Principle>
      <Slot id="mp-modules" />
      <Check>
        <p>
          A module loads a large data file at its top level, outside any function. A test imports the module only to
          call one small function in it. What happens, and how should the module be written instead?
        </p>
        <Answer>
          <p>
            Importing runs the whole top level, so the test waits for the data to load, and fails if the file is not
            there. Put the loading in a function, called by the code that needs the data, or under the{" "}
            <Code>__main__</Code> guard when only the program needs it.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Packages</h2>
      <Definition term="Package">
        <p>
          A package is a folder of modules with an <Code>__init__.py</Code>, which may be empty. Its modules have dotted
          names: <Code>shop/prices.py</Code> is <Code>shop.prices</Code>, and folders nest, so{" "}
          <Code>shop/data/load.py</Code> is <Code>shop.data.load</Code>. Importing <Code>shop.prices</Code> runs{" "}
          <Code>shop/__init__.py</Code> first, then <Code>shop/prices.py</Code>, each once, and makes prices an
          attribute of the package. A package often keeps its exceptions in a module of their own, such as{" "}
          <Code>shop.errors</Code>, with one base class for all of them, so a caller can catch the package&rsquo;s
          errors and nothing else.
        </p>
      </Definition>
      <Principle name="Relative imports, and -m">
        <p>
          Inside a package, a module can import its neighbours relative to itself: in <Code>shop/report.py</Code>,{" "}
          <Code>from .prices import TAX</Code> means <Code>shop.prices</Code>, and in <Code>shop/data/load.py</Code>,{" "}
          <Code>from .. import errors</Code> means <Code>shop.errors</Code>. One dot is the module&rsquo;s own package,
          and each further dot one step up. A relative import needs the module to be part of a package, which a file run
          by its path is not. Run it as a module instead: <Code>python3 -m shop.report</Code>, from the folder that
          holds shop, imports shop first and then runs report with <Code>__name__</Code> set to{" "}
          <Code>&quot;__main__&quot;</Code>.
        </p>
      </Principle>
      <p>
        The questions on packages build one in a terminal session.{" "}
        <Code>cat &gt; shop/prices.py &lt;&lt;&apos;END&apos;</Code> writes every line after it, up to the line{" "}
        <Code>END</Code>, into the file, as an editor would. The visual below builds a small package and imports from it
        a line at a time.
      </p>
      <Interactive name="What an import runs">
        <p className="text-body text-ink-secondary">
          Run main.py a line at a time, and watch which files each import runs, what sys.modules holds, and which names
          main gains. Then run report.py as a program, by -m and by its path.
        </p>
        <ImportTrace />
      </Interactive>
      <Gap>
        <p>
          Never name a file after a module you import. The program&rsquo;s own folder comes first on{" "}
          <Code>sys.path</Code>, so a <Code>random.py</Code> of your own is what <Code>import random</Code> finds, in
          the program and in every module it imports. Python 3.13 and later suggest renaming it in the error.
        </p>
      </Gap>
      <Slot id="mp-packages" />
      <Check>
        <p>
          A package shop has an empty <Code>__init__.py</Code> and a module <Code>prices.py</Code> that sets TAX. A
          program runs <Code>import shop</Code>, then reads <Code>shop.prices.TAX</Code>. What happens, and what are two
          ways to fix it?
        </p>
        <Answer>
          <p>
            AttributeError: module &apos;shop&apos; has no attribute &apos;prices&apos;. Importing a package runs its{" "}
            <Code>__init__.py</Code> and nothing more, so prices was never loaded. Import it with{" "}
            <Code>import shop.prices</Code>, or have the package load it for everyone by putting{" "}
            <Code>from . import prices</Code> in its <Code>__init__.py</Code>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Environments</h2>
      <Definition term="Virtual environment">
        <p>
          A virtual environment is a folder, by custom <Code>.venv</Code> inside the project, with a Python of its own
          and a <Code>site-packages</Code> of its own. <Code>python3 -m venv .venv</Code> makes one. Its python,{" "}
          <Code>.venv/bin/python</Code>, imports what is installed in the environment and nothing installed anywhere
          else, so two projects can need different versions of one library without a quarrel. Inside one,{" "}
          <Code>sys.prefix</Code> is the environment&rsquo;s folder and <Code>sys.base_prefix</Code> the Python it was
          made from.
        </p>
      </Definition>
      <Principle name="Activating">
        <p>
          <Code>source .venv/bin/activate</Code> puts <Code>.venv/bin</Code> first on the shell&rsquo;s PATH, so that{" "}
          <Code>python</Code> and <Code>pip</Code> mean the environment&rsquo;s own, and sets <Code>VIRTUAL_ENV</Code>{" "}
          to its folder; <Code>deactivate</Code> undoes both. It is run with <Code>source</Code>, inside the shell
          itself, because a script run as a command could change only its own copy of PATH. The folder is never
          committed: it is listed in <Code>.gitignore</Code>, and made again from the project&rsquo;s list of what it
          needs.
        </p>
      </Principle>
      <Slot id="env-envs" />
      <Principle name="pip">
        <p>
          <Code>python -m pip install requests</Code> downloads from the Python Package Index, PyPI, the newest version
          of requests that fits, with every package it needs in turn, into the active environment. Running pip through{" "}
          <Code>python -m</Code> makes sure it installs for the Python you mean. <Code>pip list</Code> shows what is
          installed, and <Code>pip freeze</Code> prints a line <Code>name==version</Code> for each, which{" "}
          <Code>pip install -r requirements.txt</Code> installs again elsewhere. Install tools such as mypy in each
          project&rsquo;s environment too, so every machine checks the hints with the same version.
        </p>
      </Principle>
      <Principle name="Version specifiers">
        <p>
          A requirement names a package and the versions it accepts. <Code>==2.31.0</Code> is exactly one;{" "}
          <Code>&gt;=1.26,&lt;2</Code> is a range, the comma meaning both; <Code>!=1.4.1</Code> rules one out; and{" "}
          <Code>==1.4.*</Code> is 1.4 with any last number. <Code>~=</Code> is the compatible release:{" "}
          <Code>~=1.4.2</Code> means at least 1.4.2 and still 1.4.anything, and <Code>~=1.4</Code> at least 1.4 and
          still 1.anything. Versions compare part by part, as numbers, so 1.10 is newer than 1.9. Most packages number
          their versions <Code>major.minor.patch</Code>, and a new major version may break code written for the old one,
          which is why a range usually stops below the next.
        </p>
      </Principle>
      <Example name="pyproject.toml">
        <CodeBlock>{`[project]
name = "shop"
version = "0.3.1"
requires-python = ">=3.12"
dependencies = [
    "requests>=2.31,<3",
    "rich~=13.7",
]

[project.optional-dependencies]
test = ["pytest>=8", "mypy"]

[project.scripts]
shop = "shop.cli:main"

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"`}</CodeBlock>
        <p>
          A project describes itself in <Code>pyproject.toml</Code>, a TOML file of tables in square brackets.{" "}
          <Code>dependencies</Code> is what it needs to run, <Code>optional-dependencies</Code> what it needs for extras
          such as its tests, and <Code>scripts</Code> makes a command, <Code>shop</Code>, that calls <Code>main</Code>{" "}
          in <Code>shop/cli.py</Code>. <Code>pip install -e &quot;.[test]&quot;</Code> installs the project itself into
          the environment, with its test extras, linked to its folder so that edits count at once. A program reads the
          file with <Code>tomllib</Code>, which needs it opened in binary, in a <Code>with</Code> block:{" "}
          <Code>open(&quot;pyproject.toml&quot;, &quot;rb&quot;)</Code>.
        </p>
      </Example>
      <TryIt id="pk-try-toml">
        <p>
          Run it to see the file as Python sees it: tables become dictionaries, and each list of requirements a list of
          strings.
        </p>
      </TryIt>
      <Principle name="Ranges and locks">
        <p>
          The ranges in <Code>pyproject.toml</Code> say which versions the project works with. A lock file says which
          exact versions were installed and tested: <Code>pip freeze</Code>&rsquo;s output kept in a file, or the{" "}
          <Code>uv.lock</Code> that the tool uv writes. Installing from the lock gives every machine, and every run of
          the tests, the same packages.
        </p>
      </Principle>
      <Slot id="env-pins" />
      <Check>
        <p>
          Code that works on a teammate&rsquo;s machine fails on yours with an AttributeError inside a library. What do
          you compare first, and how?
        </p>
        <Answer>
          <p>
            The library&rsquo;s version in each environment: run <Code>python -m pip freeze</Code> in both and compare
            its line. A different major version may have renamed or removed what the code uses. Installing from the
            project&rsquo;s lock file stops it happening again.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="pk-write" />

      <Next>
        <NextLesson id="dm-sets">
          Discrete maths and proof starts here: sets as mathematics writes them, the language every later proof is
          written in.
        </NextLesson>
        <p>
          <strong className="font-medium">Research code.</strong> A lab&rsquo;s training code is a package, installed
          into its environment with <Code>pip install -e</Code>, its experiments started with <Code>python -m</Code>,
          and the exact versions of PyTorch and the libraries under it kept in a lock file: a run that cannot be
          repeated with the same packages cannot be trusted.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Python in depth ends in programs that use all of
          it together: sets and dictionaries keyed by hashable values, functions passed as values, decorators, classes
          with special methods, inheritance and properties, generators, context managers and exceptions of their own,
          and type hints.
        </p>
      </Next>
    </>
  );
}

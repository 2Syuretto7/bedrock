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
  Table,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { BuildSteps } from "@/components/viz/lazy";

/** Computer systems, lesson 10: the four steps from source files to a program, and the linker that joins them. */
export default function Body() {
  return (
    <>
      <p>
        Every C program so far has been one file, built with one command, <Code>gcc prog.c</Code>. Real programs are
        hundreds of files and lean on libraries written by others, and that one command hides four steps, each with
        errors of its own. This lesson opens the command up: how each file becomes machine code on its own, and how the
        pieces are joined into a program that runs.
      </p>

      <h2 className="text-h4">From source to program</h2>
      <Definition term="Building a C program">
        <p>
          The <em>preprocessor</em> works on the text alone: it pastes in the file named by each <Code>#include</Code>,
          replaces each macro, and keeps or drops lines, knowing nothing of C&rsquo;s types. The <em>compiler</em> turns
          the preprocessed file into assembly for the processor. The <em>assembler</em> turns that into an{" "}
          <em>object file</em> of machine code, with the names it uses from other files still to be filled in. The{" "}
          <em>linker</em> joins the object files and libraries into one program. gcc runs all four, and an option stops
          it early:
        </p>
        <Table
          label="Options that stop gcc early, and one that names its output"
          columns={["Option", "Stops after", "Leaves"]}
          rows={[
            [<Code key="e">-E</Code>, "preprocessing", "the preprocessed text, printed"],
            [<Code key="s">-S</Code>, "compiling", <Code key="sf">prog.s</Code>],
            [<Code key="c">-c</Code>, "assembling", <Code key="cf">prog.o</Code>],
            [<Code key="o">-o name</Code>, "nothing: it names the file gcc writes", "the file named"],
          ]}
        />
      </Definition>
      <Example name="Two files, built apart">
        <CodeBlock label="A terminal">{`$ gcc -c util.c
$ gcc -c main.c
$ gcc main.o util.o -o prog
$ ./prog
49`}</CodeBlock>
        <p>
          Each <Code>-c</Code> makes one object file, and the last command only links. When <Code>util.c</Code> changes,
          only it is compiled again before linking, which is how a large program builds in seconds rather than hours,
          and what build tools such as <Code>make</Code> arrange.
        </p>
      </Example>
      <Principle name="Declarations and headers">
        <p>
          The compiler sees one file at a time, so to compile a call to a function defined in another file it needs the
          function&rsquo;s <em>declaration</em>: its return type, name and parameters, ending with a semicolon instead
          of a body. A <em>header</em>, a file ending in <Code>.h</Code>, holds the declarations a <Code>.c</Code> file
          offers, and every file that calls them includes it. The <em>definition</em>, with the body, is in exactly one{" "}
          <Code>.c</Code> file. <Code>#include &quot;util.h&quot;</Code> is looked for next to the file first, and{" "}
          <Code>#include &lt;stdio.h&gt;</Code> among the system&rsquo;s headers only.
        </p>
      </Principle>
      <Check>
        <p>
          After <Code>gcc -E main.c</Code>, is the line <Code>#include &lt;stdio.h&gt;</Code> still in what it prints?
        </p>
        <Answer>
          <p>
            No. The preprocessor replaced it with the text of <Code>stdio.h</Code>, hundreds of lines of declarations,
            <Code> printf</Code>&rsquo;s among them. What the compiler sees holds no <Code>#include</Code> or{" "}
            <Code>#define</Code> at all.
          </p>
        </Answer>
      </Check>
      <Slot id="cp-steps" />

      <Principle name="Macros are text">
        <p>
          <Code>#define NAME text</Code> makes the preprocessor replace <Code>NAME</Code> with <Code>text</Code>{" "}
          wherever it appears as a whole word, but never inside a string. A macro with parameters,{" "}
          <Code>#define NEXT(x) x + 1</Code>, pastes each argument in place of its parameter, as text, before anything
          is worked out. So brackets go round each parameter and round the whole: <Code>#define NEXT(x) ((x) + 1)</Code>
          .
        </p>
      </Principle>
      <Gap>
        <p>
          With the first <Code>NEXT</Code>, <Code>NEXT(4) * 2</Code> becomes <Code>4 + 1 * 2</Code>, which is 6, not 10.
          The compiler never sees <Code>NEXT</Code> at all, so nothing warns you: the bug is in the text the
          preprocessor wrote.
        </p>
      </Gap>
      <Principle name="Keeping and dropping lines">
        <p>
          <Code>#ifdef NAME</Code> keeps the lines up to its <Code>#else</Code> or <Code>#endif</Code> only if{" "}
          <Code>NAME</Code> is defined, and the lines after <Code>#else</Code> only if it is not; <Code>#ifndef</Code>{" "}
          is the other way round. <Code>gcc -DDEBUG</Code> defines <Code>DEBUG</Code> from the command line, so one
          source builds with or without its debugging lines. Every header uses the same trick, an <em>include guard</em>
          , so that a file included twice, directly and through another header, is pasted in once:
        </p>
        <CodeBlock label="geo.h">{`#ifndef GEO_H
#define GEO_H

int square(int x);

#endif`}</CodeBlock>
      </Principle>
      <Slot id="cp-macros" />

      <h2 className="text-h4">Linking</h2>
      <Definition term="Object files and symbols">
        <p>
          An object file holds machine code and a <em>symbol table</em>: each name it defines, and each name it uses but
          does not define. <Code>nm</Code> lists them, one letter each: <Code>T</Code> for a function defined here,
          whose code is in the file&rsquo;s <em>text</em> section; <Code>D</Code> for a global defined with a value;{" "}
          <Code>B</Code> for a global that starts at zero, whose bytes the file only counts; and <Code>U</Code> for{" "}
          <em>undefined</em>, a name used here and defined somewhere else. A small letter marks a name kept to its own
          file.
        </p>
        <CodeBlock label="nm main.o">{`0000000000000000 T main
                 U printf
                 U square`}</CodeBlock>
      </Definition>
      <Interactive name="A build, step by step">
        <p className="text-body text-ink-secondary">
          Choose a project and step through its build: the source files, main.c after the preprocessor, each object
          file&rsquo;s symbols as nm lists them, and what the linker makes of them, a program or an error.
        </p>
        <BuildSteps />
      </Interactive>
      <Principle name="The linker">
        <p>
          The linker matches every undefined symbol with exactly one definition among the object files and libraries it
          is given, then fills in the addresses and writes the program. A name defined nowhere stops it with{" "}
          <Code>undefined reference</Code>, and a name defined twice with <Code>multiple definition</Code>, even though
          every file compiled. <Code>static</Code> before a function or global keeps its name to its own file, so two
          files&rsquo; helpers never clash, and <Code>extern int total;</Code> declares a global that another file
          defines.
        </p>
      </Principle>
      <Check>
        <p>
          Why does <Code>util.h</Code> hold <Code>int square(int x);</Code> rather than the whole function, body and
          all?
        </p>
        <Answer>
          <p>
            Every file that includes the header would then define <Code>square</Code>, and linking any two of them would
            stop with a multiple definition. The declaration lets each file compile its calls; the one definition lives
            in <Code>util.c</Code>.
          </p>
        </Answer>
      </Check>
      <Slot id="ln-symbols" />

      <Principle name="Libraries">
        <p>
          A <em>static library</em>, such as <Code>libgeo.a</Code>, is an archive of object files made with{" "}
          <Code>ar</Code>. The linker copies in only the object files that define a name still needed, and then whatever
          those need in turn. A <em>shared library</em>, such as <Code>libm.so</Code>, is not copied: the program
          records its name, and the loader maps it into memory each time the program starts, so every program shares one
          copy, and a fixed library needs no program linked again. <Code>-lgeo</Code> links <Code>libgeo</Code>,{" "}
          <Code>-L dir</Code> adds a directory to look in, and <Code>ldd ./prog</Code> lists the shared libraries a
          program needs. The C library, where <Code>printf</Code> lives, is linked every time.
        </p>
      </Principle>
      <Gap>
        <p>
          The linker reads its inputs from left to right and takes from a library only what is needed so far. So{" "}
          <Code>gcc -lm main.c</Code> fails with an undefined reference to <Code>sqrt</Code>, while{" "}
          <Code>gcc main.c -lm</Code> works: a library goes after the files that use it.
        </p>
      </Gap>
      <Picture>
        <p>
          Each object file is a jigsaw piece with tabs, the names it defines, and holes, the names it needs. The linker
          fits every hole to exactly one tab: a hole with no tab, or two tabs for one hole, and the picture cannot be
          finished.
        </p>
      </Picture>
      <TryIt id="cp-try-late">
        <p>
          Run it. Python looks a name up only when the line using it runs, so the first call fails with{" "}
          <Code>NameError</Code> and the second, after <Code>helper</Code> is defined, works. C&rsquo;s linker joins
          every name before the program starts, and refuses to make a program with one missing.
        </p>
      </TryIt>
      <Slot id="ln-libraries" />

      <Next>
        <NextLesson id="sys-virtual-memory">
          Virtual memory: where the program the linker wrote goes when it runs, in an address space each process has to
          itself, mapped a page at a time onto the computer&rsquo;s real memory.
        </NextLesson>
        <p>
          <strong className="font-medium">Build systems.</strong> make, CMake and Bazel record which files depend on
          which, and run only the steps a change needs, the same steps as here, for projects of thousands of files.
        </p>
      </Next>
    </>
  );
}

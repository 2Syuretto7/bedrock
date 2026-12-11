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
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { CmakeTargets } from "@/components/viz/lazy";

/** C and C++ for performance, lesson 9: CMake's targets and incremental builds, then build types and link-time optimisation. */
export default function Body() {
  return (
    <>
      <p>
        One file builds with one command. A real project, PyTorch or a training framework, has thousands of source
        files, a dozen libraries, programs, tests and Python modules, each built with the right flags, in the right
        order, and built again only when something it depends on has changed. Nobody writes those commands by hand. They
        are worked out by a build system, and in C++ that is almost always CMake.
      </p>

      <h2 className="text-h4">CMake</h2>
      <Definition term="A target">
        <p>
          CMake reads a file called <Code>CMakeLists.txt</Code> that describes <em>targets</em>: libraries, made with{" "}
          <Code>add_library</Code>, and programs, made with <Code>add_executable</Code>, each from its source files. A
          library is <Code>STATIC</Code>, a <Code>.a</Code> archive of object files copied into each program that links
          it, or <Code>SHARED</Code>, a <Code>.so</Code> loaded when the program starts, as in Compiling and linking.{" "}
          <Code>target_link_libraries</Code> says what a target links, and CMake works out the rest: the order to build
          in, every compile command and every link command.
        </p>
      </Definition>
      <CodeBlock label="CMakeLists.txt">{`cmake_minimum_required(VERSION 3.20)
project(nets CXX)
set(CMAKE_CXX_STANDARD 20)

add_library(tensor STATIC tensor/tensor.cpp)
target_include_directories(tensor PUBLIC tensor)

add_executable(train train.cpp)
target_link_libraries(train PRIVATE tensor)`}</CodeBlock>
      <Definition term="Configure, then build">
        <p>
          CMake does not build anything itself. <Code>cmake -S . -B build</Code> <em>configures</em>: it reads{" "}
          <Code>CMakeLists.txt</Code> in the source folder, <Code>.</Code>, finds the compiler, and writes the files of
          a build tool into the build folder, Makefiles by default, or Ninja&rsquo;s with <Code>-G Ninja</Code>.{" "}
          <Code>cmake --build build</Code> then runs that tool, which compiles and links. Everything the build makes
          stays in <Code>build</Code>, so the source tree is never cluttered, and deleting the folder starts afresh.
        </p>
      </Definition>
      <CodeBlock label="In a terminal">{`cmake -S . -B build
cmake --build build -j 8
./build/train`}</CodeBlock>
      <Principle name="Describe targets, not commands">
        <p>
          A <Code>CMakeLists.txt</Code> never names a compiler flag it does not need to. It says what each target is
          made of and what it uses, and the same file then builds with g++ or Clang, on Linux or a Mac, with Make or
          Ninja. With <Code>-DCMAKE_EXPORT_COMPILE_COMMANDS=ON</Code>, CMake also writes{" "}
          <Code>compile_commands.json</Code>, the exact command for every source file, which editors and tools such as
          clangd read to understand the code as the compiler does.
        </p>
      </Principle>
      <Check>
        <p>
          A project&rsquo;s <Code>CMakeLists.txt</Code> declares two libraries and four programs, and you configure it
          into <Code>build</Code>. Where do the object files go, and what must you run after editing a source file?
        </p>
        <Answer>
          <p>
            Into the build folder, under <Code>build/CMakeFiles</Code>, never beside the sources. After an edit, only{" "}
            <Code>cmake --build build</Code>: the configure step is needed once, and the build runs CMake again by
            itself if <Code>CMakeLists.txt</Code> changes.
          </p>
        </Answer>
      </Check>
      <Slot id="cm-targets" />

      <Definition term="Usage requirements">
        <p>
          A target&rsquo;s include directories, compile options and links are its <em>usage requirements</em>, and each
          is marked with who needs it. <Code>PRIVATE</Code> is for the target&rsquo;s own files alone;{" "}
          <Code>INTERFACE</Code> is for whatever links the target, and not the target itself, as in a header-only
          library; <Code>PUBLIC</Code> is both. Whatever is <Code>PUBLIC</Code> or <Code>INTERFACE</Code> passes along
          each link, so a program that links <Code>ops</Code> gets <Code>ops</Code>&rsquo;s public include directory,
          and through it those of whatever <Code>ops</Code> links publicly.
        </p>
      </Definition>
      <Table
        label="Who a usage requirement reaches"
        columns={["Keyword", "The target's own files", "Targets that link it"]}
        rows={[
          [<Code key="k">PRIVATE</Code>, "yes", "no"],
          [<Code key="k">INTERFACE</Code>, "no", "yes"],
          [<Code key="k">PUBLIC</Code>, "yes", "yes"],
        ]}
      />
      <Example name="When a header shows a dependency">
        <p>
          <Code>ops.h</Code> declares <Code>Tensor relu(const Tensor&amp; t);</Code>, so it includes{" "}
          <Code>tensor.h</Code>, and every file that includes <Code>ops.h</Code> reads <Code>tensor.h</Code> too. So{" "}
          <Code>ops</Code> must link <Code>tensor</Code> <Code>PUBLIC</Code>: a program linking <Code>ops</Code> needs{" "}
          <Code>tensor</Code>&rsquo;s include directory to compile. Had <Code>ops</Code> used <Code>tensor</Code> only
          inside <Code>ops.cpp</Code>, <Code>PRIVATE</Code> would be right, and its users would not see{" "}
          <Code>tensor</Code> at all.
        </p>
      </Example>
      <Principle name="Build only what is out of date">
        <p>
          Make and Ninja compare each output with what it was made from. Editing a source file compiles its one object
          file again, then archives again the library it belongs to, or links again the program, and links again every
          program that links that library. Editing a header compiles again every source file that includes it, directly
          or through another header. Changing a compile command, as a new build type does, compiles everything again.
        </p>
      </Principle>
      <Interactive name="CmakeTargets">
        <p className="text-body text-ink-secondary">
          Here is a project, fully built: two static libraries and three programs. Change a file, the way{" "}
          <Code>ops</Code> links <Code>tensor</Code>, or the build type, and see what the next build compiles, archives
          and links again, and the flags each object file is compiled with.
        </p>
        <CmakeTargets />
      </Interactive>
      <Gap>
        <p>
          A header that every file includes is the most expensive file in a project to touch: a change to it compiles
          everything again, and a large project takes many minutes. Keep headers small, include in a header only what
          the header itself needs, and put the rest in the <Code>.cpp</Code> file.
        </p>
      </Gap>
      <p>
        CMake finds libraries installed elsewhere with <Code>find_package</Code>, and the targets they define are linked
        like your own. pybind11 brings <Code>pybind11_add_module</Code>, which builds a Python module from C++ with the
        flags and file name Python expects, and <Code>add_test</Code> registers a program as a test, run with{" "}
        <Code>ctest</Code>.
      </p>
      <CodeBlock label="CMakeLists.txt">{`find_package(pybind11 CONFIG REQUIRED)
pybind11_add_module(fast fast.cpp)
target_link_libraries(fast PRIVATE ops)

enable_testing()
add_test(NAME test_ops COMMAND test_ops)`}</CodeBlock>
      <Check>
        <p>
          In the project above, <Code>bench</Code> includes <Code>tensor.h</Code> and links <Code>tensor</Code>{" "}
          <Code>PRIVATE</Code>. If <Code>ops</Code> linked <Code>tensor</Code> <Code>PRIVATE</Code>, would{" "}
          <Code>bench</Code> still compile?
        </p>
        <Answer>
          <p>
            Yes. <Code>bench</Code> gets <Code>tensor</Code>&rsquo;s include directory from its own link to{" "}
            <Code>tensor</Code>. How <Code>ops</Code> links <Code>tensor</Code> matters only to targets that reach{" "}
            <Code>tensor</Code> through <Code>ops</Code>, as <Code>train</Code> and <Code>test_ops</Code> do.
          </p>
        </Answer>
      </Check>
      <Slot id="cm-usage" />

      <h2 className="text-h4">Debug and release</h2>
      <Definition term="Build types">
        <p>
          The same sources are built in different ways for different jobs. With Make or Ninja, CMake&rsquo;s{" "}
          <Code>CMAKE_BUILD_TYPE</Code>, set when configuring, picks the flags; with no build type, CMake adds none of
          these, so the code is not optimised at all.
        </p>
      </Definition>
      <Table
        label="CMake's build types, with g++"
        columns={["CMAKE_BUILD_TYPE", "Flags", "For"]}
        rows={[
          [<Code key="k">Debug</Code>, <Code key="f">-g</Code>, "stepping through in a debugger"],
          [<Code key="k">Release</Code>, <Code key="f">-O3 -DNDEBUG</Code>, "what you ship and benchmark"],
          [<Code key="k">RelWithDebInfo</Code>, <Code key="f">-O2 -g -DNDEBUG</Code>, "profiling optimised code"],
          [<Code key="k">MinSizeRel</Code>, <Code key="f">-Os -DNDEBUG</Code>, "the smallest program"],
        ]}
      />
      <Principle name="NDEBUG removes every assert">
        <p>
          <Code>assert(condition)</Code>, from <Code>&lt;cassert&gt;</Code>, stops the program with a message when the
          condition is false. When the macro <Code>NDEBUG</Code> is defined, as <Code>-DNDEBUG</Code> does in every
          build type but Debug, the preprocessor replaces each assert with nothing: the condition is not even evaluated.
          Whatever an assert&rsquo;s condition does, it does only in a debug build.
        </p>
      </Principle>
      <CodeBlock label="In C++">{`#include <cassert>

int next_id = 0;
int fresh() { return ++next_id; }

int main() {
    assert(fresh() == 1);   // with -DNDEBUG, fresh() is never called
    return next_id;         // 1 in a debug build, 0 in a release build
}`}</CodeBlock>
      <TryIt id="bd-try-optimize">
        <p>
          Python has the same switch. Run it: the source is compiled twice, as <Code>python</Code> and{" "}
          <Code>python -O</Code> would compile it. With optimisation on, <Code>__debug__</Code> is false and the assert,
          with the walrus inside it, is gone.
        </p>
      </TryIt>
      <Gap>
        <p>
          Never put work that must happen inside an assert, and never let tests depend on <Code>assert</Code> alone in a
          build that defines <Code>NDEBUG</Code>: built for release, such a test checks nothing and always passes.
        </p>
      </Gap>
      <p>
        Builds live side by side in folders of their own, so switching never compiles everything again:{" "}
        <Code>build-debug</Code>, <Code>build-release</Code>, and a sanitiser build, configured with{" "}
        <Code>-DCMAKE_CXX_FLAGS=&quot;-fsanitize=address,undefined&quot;</Code>. The tests run in that one, so the
        sanitisers met in Undefined behaviour report a bug the moment a test reaches it. Two more flags are common in
        release builds, and both have a price. <Code>-march=native</Code> uses every instruction of the machine doing
        the build, wider SIMD among them, and the program then dies with <Code>SIGILL</Code>, an illegal instruction, on
        an older processor. <Code>-ffast-math</Code> lets the compiler treat floating-point addition as associative, so
        it can vectorise a sum, and the sum then changes in its last digits.
      </p>
      <Check>
        <p>
          A training program is configured with <Code>-DCMAKE_BUILD_TYPE=RelWithDebInfo</Code>. Is it optimised, can a
          profiler name its source lines, and do its asserts run?
        </p>
        <Answer>
          <p>
            It is optimised, at <Code>-O2</Code>, and <Code>-g</Code> keeps the debugging information that maps machine
            code back to source lines. Its asserts do not run: <Code>-DNDEBUG</Code> removes them.
          </p>
        </Answer>
      </Check>
      <Slot id="bf-types" />

      <Definition term="Link-time optimisation">
        <p>
          The compiler sees one source file at a time, so a call to a function defined in another file stays a call:
          only the linker sees both, and it does not optimise. With <Code>-flto</Code>, each object file holds the
          compiler&rsquo;s own representation of the code as well, and at the link step the optimiser runs again over
          the whole program. It can then inline across files, propagate constants into them and drop functions nothing
          calls. In CMake, the target property <Code>INTERPROCEDURAL_OPTIMIZATION</Code> turns it on.
        </p>
      </Definition>
      <CodeBlock label="In a terminal">{`g++ -O2 -c square.cpp main.cpp          # main calls square, defined in square.cpp
g++ -O2 square.o main.o -o plain        # the call stays a call
g++ -O2 -flto -c square.cpp main.cpp
g++ -O2 -flto square.o main.o -o lto    # square is inlined into main, and gone`}</CodeBlock>
      <Picture>
        <p>
          Without LTO the optimiser is an editor given one chapter at a time, who can tidy each chapter but never notice
          that chapter three repeats chapter seven. With LTO the editor reads the whole book before the printing.
        </p>
      </Picture>
      <Check>
        <p>
          Without LTO, can g++ inline a function template, defined in a header, into callers in two different source
          files?
        </p>
        <Answer>
          <p>
            Yes. A template is defined in its header, so each source file that includes it has the whole body in front
            of the compiler, and each instantiation can be inlined where it is called. LTO matters for functions whose
            bodies live in another <Code>.cpp</Code> file.
          </p>
        </Answer>
      </Check>
      <Slot id="bf-lto" />

      <Next>
        <NextLesson id="la2-subspaces">
          Linear algebra II begins: spaces of vectors in general, and the subspaces inside them, the setting for rank,
          least squares, eigenvalues and the singular value decomposition that the fast code of this module computes.
        </NextLesson>
        <p>
          <strong className="font-medium">Building PyTorch.</strong> PyTorch&rsquo;s C++ core is built by CMake, with
          one build folder for each configuration, and a custom operator in C++ is built for it by{" "}
          <Code>torch.utils.cpp_extension</Code>, which runs g++ with the right flags as{" "}
          <Code>pybind11_add_module</Code> does.
        </p>
        <p>
          <strong className="font-medium">Reproducible builds.</strong> Large labs build with Bazel or Buck, which go
          one step further than CMake: every input to every command is declared, so a build on one machine can be cached
          and reused, unchanged, on all the others.
        </p>
      </Next>
    </>
  );
}

import "server-only";
import { cppMain, fenced } from "@/content/cpp";
import { cppProgram, shell } from "@/content/make";
import { written } from "@/engine/learn/items";

const session = (...parts: string[]) => parts.join("\n") + "\n";

/** A file written by a session, as a learner would type it at a terminal. */
const file = (name: string, text: string) => `cat > ${name} <<'EOF'\n${text.replace(/\n$/, "")}\nEOF`;

/** The questions written for Builds, each served as written. */
export const questions = [
  // CMake: targets and commands.
  written({
    id: "cm-add-library",
    concept: "cpp.cmake",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "cm-targets",
    prompt: "Which CMake command declares a library target, built from the source files it lists?",
    question: { kind: "word" },
    key: { kind: "word", expected: "add_library", accept: ["add_library()"] },
    wrong: ["add_executable", "target_link_libraries", "find_package"],
    explanation:
      "add_library(name STATIC a.cpp b.cpp) declares a library; add_executable declares a program, and target_link_libraries says what a target links.",
    hints: ["A program is declared with add_executable.", "The library's twin of that command."],
  }),
  written({
    id: "cm-build",
    concept: "cpp.cmake",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cm-targets",
    prompt:
      "A project has been configured into a folder called `build`. Which command compiles and links whatever is out of date, with whichever build tool was chosen?",
    question: { kind: "word" },
    key: { kind: "word", expected: "cmake --build build", accept: ["cmake --build build/", "cmake --build ./build"] },
    wrong: ["cmake -B build", "cmake --install build", "cmake --target build"],
    explanation:
      "cmake --build build runs the build tool, Make or Ninja, in the build folder. cmake -B build configures, which is needed only once.",
    hints: ["Configuring is the step before.", "The option is named after what it does."],
  }),
  written({
    id: "cm-configure",
    concept: "cpp.cmake",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "cm-targets",
    prompt:
      "You are in the folder that holds `CMakeLists.txt`. Which command configures the project into a new build folder called `build`, leaving out `-S .`, which is the folder you are in?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "cmake -B build",
      accept: ["cmake -S . -B build", "cmake -B build -S .", "cmake -Bbuild", "cmake -B build/"],
    },
    wrong: ["cmake --build build", "cmake --install build", "make -C build"],
    explanation:
      "cmake -B build configures: it reads CMakeLists.txt in the source folder, the current one unless -S says otherwise, and writes the build tool's files into build. cmake --build build is the build that follows.",
    hints: ["-S names the source folder.", "Another one-letter option names the build folder."],
  }),
  written({
    id: "cm-ninja",
    concept: "cpp.cmake",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "cm-targets",
    prompt: "Which option to `cmake`, given when configuring, makes it write Ninja's build files instead of Makefiles?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-G Ninja", accept: ["-GNinja", '-G "Ninja"'] },
    wrong: ["-B Ninja", "-D Ninja", "--build Ninja"],
    explanation:
      "-G chooses the generator, the build tool CMake writes files for: Makefiles by default on Linux, or Ninja's with -G Ninja. -B names the build folder.",
    hints: ["The letter stands for generator.", "It is followed by the build tool's name."],
  }),
  written({
    id: "cm-compile-commands",
    concept: "cpp.cmake",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cm-targets",
    prompt:
      "Which CMake variable, set to `ON`, makes CMake write `compile_commands.json`, every source file's exact compile command, for editors and tools such as clangd?",
    question: { kind: "word" },
    key: { kind: "word", expected: "CMAKE_EXPORT_COMPILE_COMMANDS" },
    wrong: ["CMAKE_BUILD_TYPE", "CMAKE_CXX_FLAGS", "CMAKE_CXX_STANDARD"],
    explanation:
      "cmake -B build -DCMAKE_EXPORT_COMPILE_COMMANDS=ON writes build/compile_commands.json, so an editor knows each file's include directories and flags.",
    hints: ["It exports something.", "What it exports is in the file's name."],
  }),
  written({
    id: "cm-session-touch",
    concept: "cpp.cmake",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cm-targets",
    ...shell(
      session(
        file(
          "CMakeLists.txt",
          "cmake_minimum_required(VERSION 3.20)\nproject(hello CXX)\nadd_executable(hello hello.cpp)\n",
        ),
        file("hello.cpp", '#include <cstdio>\nint main() { std::puts("hello"); }\n'),
        "cmake -S . -B build > /dev/null",
        "cmake --build build | grep -c Building",
        "cmake --build build | grep -c Building",
        "touch hello.cpp",
        "cmake --build build | grep -c Building",
        "./build/hello",
      ),
      "1\n0\n1\nhello",
      {
        explanation:
          "The first build compiles hello.cpp: one Building line. The second finds the object file newer than its source, so builds nothing: grep counts 0. touch makes hello.cpp newer again, so the third build compiles it once more.",
        hints: ["grep -c counts the lines that match.", "Make builds only what is older than what it is made from."],
      },
    ),
    wrong: ["1\n1\n1\nhello", "1\n0\n0\nhello", "0\n0\n1\nhello"],
  }),

  // CMake: usage requirements and incremental builds.
  written({
    id: "cm-public",
    concept: "cpp.cmake",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cm-usage",
    prompt:
      "`ops.h` includes `tensor.h`, so every file that includes `ops.h` needs `tensor`'s include directory. Which keyword goes in `target_link_libraries(ops ____ tensor)`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "PUBLIC" },
    wrong: ["PRIVATE", "INTERFACE", "STATIC"],
    explanation:
      "PUBLIC: ops needs tensor itself, and so does whatever links ops, since ops.h shows tensor's types. PRIVATE would stop tensor's include directory at ops.",
    hints: ["Who needs tensor: ops, its users, or both?", "Both is one keyword."],
  }),
  written({
    id: "cm-interface",
    concept: "cpp.cmake",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "cm-usage",
    prompt:
      "A header-only library has no source files of its own: `add_library(maths INTERFACE)`. Which keyword goes in `target_include_directories(maths ____ include)`, so that targets linking `maths` get the directory?",
    question: { kind: "word" },
    key: { kind: "word", expected: "INTERFACE" },
    wrong: ["PUBLIC", "PRIVATE", "SHARED"],
    explanation:
      "An INTERFACE library compiles nothing itself, so it has only usage requirements for its users, each marked INTERFACE; CMake refuses PUBLIC or PRIVATE on it.",
    hints: ["The library has no files of its own to compile.", "The keyword matches the kind of library."],
  }),
  written({
    id: "cm-pybind",
    concept: "cpp.cmake",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "cm-usage",
    prompt:
      "After `find_package(pybind11 CONFIG REQUIRED)`, which CMake command builds a Python extension module from C++ source files?",
    question: { kind: "word" },
    key: { kind: "word", expected: "pybind11_add_module" },
    wrong: ["add_library", "add_executable", "find_package"],
    explanation:
      "pybind11_add_module(fast fast.cpp) builds a shared library with the flags and the file name, such as fast.cpython-314-x86_64-linux-gnu.so, that Python's import expects.",
    hints: ["It comes with pybind11.", "It is named like add_library, for a module."],
  }),
  written({
    id: "cm-ctest",
    concept: "cpp.cmake",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "cm-usage",
    prompt: "Which program, installed with CMake, runs the tests a project registers with `add_test`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "ctest", accept: ["ctest --test-dir build"] },
    wrong: ["pytest", "gtest", "cmake --test"],
    explanation:
      "ctest, run in the build folder or with --test-dir build, runs every test registered with add_test and reports which passed.",
    hints: ["Its name is CMake's, for tests.", "It is a separate program from cmake."],
  }),
  written({
    id: "cm-session-header",
    concept: "cpp.cmake",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "cm-usage",
    ...shell(
      session(
        file(
          "CMakeLists.txt",
          "cmake_minimum_required(VERSION 3.20)\nproject(app CXX)\nadd_library(maths STATIC maths.cpp)\nadd_executable(app app.cpp)\ntarget_link_libraries(app PRIVATE maths)\n",
        ),
        file("maths.h", "int twice(int x);\n"),
        file("maths.cpp", '#include "maths.h"\nint twice(int x) { return 2 * x; }\n'),
        file("app.cpp", '#include <cstdio>\n#include "maths.h"\nint main() { std::printf("%d\\n", twice(21)); }\n'),
        "cmake -S . -B build > /dev/null",
        "cmake --build build > /dev/null",
        "touch maths.h",
        "cmake --build build | grep -c Building",
        "touch maths.cpp",
        "cmake --build build | grep -c Linking",
        "./build/app",
      ),
      "2\n2\n42",
      {
        explanation:
          "maths.h is included by both maths.cpp and app.cpp, so touching it compiles both again: 2. Touching maths.cpp compiles one object, then archives libmaths.a again and links app again, since app links it: 2 Linking lines. app prints twice(21).",
        hints: [
          "Which source files include maths.h?",
          "A library made again means every program linking it is linked again.",
        ],
      },
    ),
  }),
  written({
    id: "cm-relink",
    concept: "cpp.cmake",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cm-usage",
    prompt: [
      "Each target is built from one source file named after it, such as `io.cpp`, and none of them includes another's header.",
      fenced(
        [
          "add_library(io STATIC io.cpp)",
          "add_library(model STATIC model.cpp)",
          "target_link_libraries(model PUBLIC io)",
          "add_executable(train train.cpp)",
          "target_link_libraries(train PRIVATE model)",
          "add_executable(serve serve.cpp)",
          "target_link_libraries(serve PRIVATE model)",
          "add_executable(convert convert.cpp)",
          "target_link_libraries(convert PRIVATE io)",
          "add_executable(plot plot.cpp)",
        ].join("\n"),
      ),
      "The project is fully built, and you edit `io.cpp`. How many files does the next build write again, object files, libraries and programs together?",
    ].join("\n\n"),
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    check: "1 + 1 + len(['train', 'serve', 'convert'])",
    explanation:
      "io.cpp.o is compiled again and libio.a archived again. train and serve link model, which links io, and convert links io, so all three are linked again: 5. libmodel.a holds only model's object, so it is left alone, and plot links nothing.",
    hints: [
      "A static library is not made again when a library it links changes.",
      "Which programs have libio.a on their link line, directly or through model?",
    ],
  }),
  written({
    id: "cm-private-error",
    concept: "cpp.cmake",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "cm-usage",
    prompt:
      "`ops` is a static library whose header `ops.h` includes `tensor.h`, but `ops` links `tensor` `PRIVATE`. A program `train` links `ops` and includes `ops.h`. Building `train` fails. Does it fail while compiling or while linking?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "compiling",
      accept: ["compile", "while compiling", "compilation", "the compile step", "compiling train.cpp"],
    },
    explanation:
      "Compiling: PRIVATE keeps tensor's include directory from train, so g++ cannot find tensor.h, included by ops.h. Linking would work, since CMake still puts libtensor.a on the link line of whatever links a static library that needs it.",
    hints: ["What does train.cpp need to find, to compile?", "PRIVATE stops usage requirements at ops."],
  }),
  written({
    id: "cm-order-model",
    concept: "cpp.cmake",
    mode: "reasoning",
    difficulty: 1,
    slot: "cm-targets",
    prompt: [
      "Work out an order to build targets in, as CMake does. `links` maps each target to the list of targets it links. Write `build_order(links)`, which returns every target in a list in which each comes after everything it links. When several targets could come next, take them in alphabetical order.",
      "A target may appear only as something linked, with no entry of its own. If the links form a cycle, raise `ValueError`.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "order.py",
      starterCode: "def build_order(links):\n    return []\n",
      tests: `def test_chain():
    expect_equal(build_order({"train": ["ops"], "ops": ["tensor"], "tensor": []}), ["tensor", "ops", "train"])


def test_alphabetical_when_free():
    links = {"train": ["ops"], "bench": ["tensor"], "ops": ["tensor"], "tensor": []}
    expect_equal(build_order(links), ["tensor", "bench", "ops", "train"])


def test_linked_without_entry():
    expect_equal(build_order({"app": ["zlib", "fmt"]}), ["fmt", "zlib", "app"])


def test_cycle():
    with expect_raises(ValueError):
        build_order({"a": ["b"], "b": ["c"], "c": ["a"]})
`,
    },
    solution: `import heapq


def build_order(links):
    targets = set(links)
    for linked in links.values():
        targets.update(linked)
    waiting = {t: set(links.get(t, [])) for t in targets}
    users = {t: [] for t in targets}
    for t, linked in waiting.items():
        for l in linked:
            users[l].append(t)
    ready = [t for t, linked in waiting.items() if not linked]
    heapq.heapify(ready)
    order = []
    while ready:
        t = heapq.heappop(ready)
        order.append(t)
        for user in users[t]:
            waiting[user].discard(t)
            if not waiting[user]:
                heapq.heappush(ready, user)
    if len(order) < len(targets):
        raise ValueError("the links form a cycle")
    return order
`,
    hints: [
      "A target is ready when everything it links has been built.",
      "Keep the ready targets in a heap, so the smallest comes out first.",
      "If some targets are never ready, they wait on each other: a cycle.",
    ],
  }),
  written({
    id: "cm-rebuild-model",
    concept: "cpp.cmake",
    mode: "reasoning",
    difficulty: 1,
    slot: "cm-usage",
    prompt: [
      "Model what an incremental build makes again after one file is edited. `includes` maps a file to the files it includes with quotes, headers including headers too; a file with no entry includes none. `libraries` and `programs` map each target to its source files, and `links` maps a target to the libraries it links.",
      "Write `stale(includes, sources, edited)`, the set of those `sources` whose object files are compiled again: those that are the edited file or include it, directly or through other headers. Then write `remade(includes, libraries, programs, links, edited)`, the set of targets made again: a library when one of its sources is stale, and a program when one of its sources is stale or when it links, directly or through other libraries, a library made again. All libraries are static.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "rebuild.py",
      starterCode:
        "def stale(includes, sources, edited):\n    return set()\n\n\ndef remade(includes, libraries, programs, links, edited):\n    return set()\n",
      tests: `INCLUDES = {
    "tensor.cpp": ["tensor.h"],
    "ops.h": ["tensor.h"],
    "ops.cpp": ["ops.h"],
    "train.cpp": ["ops.h"],
    "bench.cpp": ["tensor.h"],
}
LIBRARIES = {"tensor": ["tensor.cpp"], "ops": ["ops.cpp"]}
PROGRAMS = {"train": ["train.cpp"], "bench": ["bench.cpp"]}
LINKS = {"ops": ["tensor"], "train": ["ops"], "bench": ["tensor"]}
SOURCES = ["tensor.cpp", "ops.cpp", "train.cpp", "bench.cpp"]


def test_stale_through_headers():
    expect_equal(stale(INCLUDES, SOURCES, "tensor.h"), {"tensor.cpp", "ops.cpp", "train.cpp", "bench.cpp"})
    expect_equal(stale(INCLUDES, SOURCES, "ops.h"), {"ops.cpp", "train.cpp"})
    expect_equal(stale(INCLUDES, SOURCES, "train.cpp"), {"train.cpp"})


def test_library_source():
    expect_equal(remade(INCLUDES, LIBRARIES, PROGRAMS, LINKS, "tensor.cpp"), {"tensor", "train", "bench"})


def test_header():
    expect_equal(remade(INCLUDES, LIBRARIES, PROGRAMS, LINKS, "ops.h"), {"ops", "train"})


def test_program_source():
    expect_equal(remade(INCLUDES, LIBRARIES, PROGRAMS, LINKS, "bench.cpp"), {"bench"})


def test_untouched_file():
    expect_equal(remade(INCLUDES, LIBRARIES, PROGRAMS, LINKS, "notes.txt"), set())
`,
    },
    solution: `def reaches(includes, start, target, seen=None):
    if start == target:
        return True
    seen = set() if seen is None else seen
    seen.add(start)
    return any(reaches(includes, f, target, seen) for f in includes.get(start, []) if f not in seen)


def stale(includes, sources, edited):
    return {s for s in sources if reaches(includes, s, edited)}


def linked_libraries(links, target):
    found = set()
    todo = list(links.get(target, []))
    while todo:
        lib = todo.pop()
        if lib not in found:
            found.add(lib)
            todo.extend(links.get(lib, []))
    return found


def remade(includes, libraries, programs, links, edited):
    made = {name for name, sources in libraries.items() if stale(includes, sources, edited)}
    for name, sources in programs.items():
        if stale(includes, sources, edited) or linked_libraries(links, name) & made:
            made.add(name)
    return made
`,
    hints: [
      "Follow includes from each source, keeping a set of files already seen.",
      "Work out the libraries first: a static library is not made again for a library it links.",
      "A program needs every library it reaches through links, not just the ones it names.",
    ],
  }),
  written({
    id: "cm-usage-model",
    concept: "cpp.cmake",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "cm-usage",
    prompt: [
      "Model how CMake passes include directories along links. `own` maps a target to its `target_include_directories`, a list of `(directory, keyword)` pairs, and `links` maps a target to its `target_link_libraries`, a list of `(target, keyword)` pairs; each keyword is `PUBLIC`, `PRIVATE` or `INTERFACE`, and a target with no entry has none.",
      "Write `include_dirs(target, own, links)`, the list of directories `target`'s own files are compiled with: first its own `PUBLIC` and `PRIVATE` directories, in order; then, for each target it links, in order, that target's usage directories. A target's usage directories are its own `PUBLIC` and `INTERFACE` directories, then the usage directories of each target it links `PUBLIC` or `INTERFACE`. Each directory appears once, where it is first met.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "usage.py",
      starterCode: "def include_dirs(target, own, links):\n    return []\n",
      tests: `OWN = {"tensor": [("tensor", "PUBLIC")], "ops": [("ops", "PUBLIC"), ("ops/detail", "PRIVATE")]}


def test_public_link_passes_on():
    links = {"ops": [("tensor", "PUBLIC")], "train": [("ops", "PRIVATE")]}
    expect_equal(include_dirs("ops", OWN, links), ["ops", "ops/detail", "tensor"])
    expect_equal(include_dirs("train", OWN, links), ["ops", "tensor"])


def test_private_link_stops():
    links = {"ops": [("tensor", "PRIVATE")], "train": [("ops", "PRIVATE")]}
    expect_equal(include_dirs("ops", OWN, links), ["ops", "ops/detail", "tensor"])
    expect_equal(include_dirs("train", OWN, links), ["ops"])


def test_interface_library():
    own = {"maths": [("maths/include", "INTERFACE")], "app": [("app", "PRIVATE")]}
    links = {"app": [("maths", "PRIVATE")]}
    expect_equal(include_dirs("maths", own, links), [])
    expect_equal(include_dirs("app", own, links), ["app", "maths/include"])


def test_each_once():
    own = {"a": [("a", "PUBLIC")], "b": [("b", "PUBLIC")]}
    links = {"b": [("a", "PUBLIC")], "app": [("a", "PRIVATE"), ("b", "PRIVATE")]}
    expect_equal(include_dirs("app", own, links), ["a", "b"])
`,
    },
    solution: `def usage(target, own, links):
    dirs = [d for d, keyword in own.get(target, []) if keyword != "PRIVATE"]
    for linked, keyword in links.get(target, []):
        if keyword != "PRIVATE":
            dirs.extend(usage(linked, own, links))
    return dirs


def include_dirs(target, own, links):
    dirs = [d for d, keyword in own.get(target, []) if keyword != "INTERFACE"]
    for linked, _ in links.get(target, []):
        dirs.extend(usage(linked, own, links))
    result = []
    for d in dirs:
        if d not in result:
            result.append(d)
    return result
`,
    hints: [
      "A target's own files use its PUBLIC and PRIVATE directories; its users get PUBLIC and INTERFACE.",
      "Usage directories are recursive: follow only links that are not PRIVATE.",
      "Drop repeats at the end, keeping the first of each.",
    ],
  }),

  // Build types.
  written({
    id: "bf-release",
    concept: "cpp.build-flags",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bf-types",
    prompt: "Which flags does CMake's `Release` build type give g++?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-O3 -DNDEBUG", accept: ["-DNDEBUG -O3"] },
    wrong: ["-O2 -g -DNDEBUG", "-O3 -g", "-Os -DNDEBUG"],
    explanation:
      "Release is -O3 -DNDEBUG: full optimisation, and NDEBUG to remove every assert. -O2 -g -DNDEBUG is RelWithDebInfo, and -Os -DNDEBUG is MinSizeRel.",
    hints: ["The highest of the usual optimisation levels.", "And the macro that switches assert off."],
  }),
  written({
    id: "bf-debug",
    concept: "cpp.build-flags",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "bf-types",
    prompt: "Which single flag does CMake's `Debug` build type give g++?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-g" },
    wrong: ["-O0", "-DDEBUG", "-Og"],
    explanation:
      "Debug adds only -g, the debugging information that maps machine code back to source lines and variables. With no -O flag, g++ does not optimise, and with no -DNDEBUG, asserts run.",
    hints: ["It is what a debugger needs.", "One letter."],
  }),
  written({
    id: "bf-relwithdebinfo",
    concept: "cpp.build-flags",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "bf-types",
    prompt:
      "Which CMake build type optimises at `-O2` and keeps the debugging information that a profiler needs to name source lines?",
    question: { kind: "word" },
    key: { kind: "word", expected: "RelWithDebInfo" },
    wrong: ["Release", "Debug", "MinSizeRel"],
    explanation:
      "RelWithDebInfo, release with debugging information, is -O2 -g -DNDEBUG: optimised code that perf and gdb can still map back to the source.",
    hints: ["Its name says release, with something added.", "The something is debugging information."],
  }),
  written({
    id: "bf-ndebug",
    concept: "cpp.build-flags",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "bf-types",
    prompt: "Which macro, defined by every CMake build type except `Debug`, makes each `assert` expand to nothing?",
    question: { kind: "word" },
    key: { kind: "word", expected: "NDEBUG", accept: ["-DNDEBUG"] },
    wrong: ["DEBUG", "RELEASE", "_DEBUG"],
    explanation:
      "When NDEBUG, no debugging, is defined, <cassert> defines assert(x) as nothing at all, so x is never evaluated.",
    hints: ["It means no debugging.", "Release builds pass it with -D."],
  }),
  written({
    id: "bf-sigill",
    concept: "cpp.build-flags",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "bf-types",
    prompt:
      "A program built with `-march=native` on a new machine is copied to an older one whose processor lacks AVX-512, and is stopped at its first AVX-512 instruction. Which signal stops it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "SIGILL", accept: ["illegal instruction", "sigill"] },
    wrong: ["SIGSEGV", "SIGFPE", "SIGABRT"],
    explanation:
      "The processor cannot decode the instruction at all, so the kernel sends SIGILL, illegal instruction. -march=native ties a program to processors at least as new as the one that built it.",
    hints: ["The instruction is not one the processor knows.", "The signal's name says illegal."],
  }),
  written({
    id: "bf-session-assert",
    concept: "cpp.build-flags",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bf-types",
    ...shell(
      session(
        file(
          "count.cpp",
          cppMain(
            ["cassert", "cstdio"],
            [
              "int checked = 0;",
              "for (int i = 0; i < 3; ++i)",
              "    assert(++checked > 0);",
              'std::printf("%d\\n", checked);',
            ],
          ),
        ),
        "g++ -g count.cpp -o debug",
        "g++ -O3 -DNDEBUG count.cpp -o release",
        "./debug",
        "./release",
      ),
      "3\n0",
      {
        explanation:
          "The debug build evaluates each assert's condition, adding 1 three times: 3. -DNDEBUG removes the assert, and the ++checked inside it with it, so the release build prints 0.",
        hints: ["What does -DNDEBUG do to assert?", "The increment is inside the assert."],
      },
    ),
    wrong: ["3\n3", "0\n0", "0\n3"],
  }),
  written({
    id: "bf-session-types",
    concept: "cpp.build-flags",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "bf-types",
    ...shell(
      session(
        file("CMakeLists.txt", "cmake_minimum_required(VERSION 3.20)\nproject(ids CXX)\nadd_executable(ids ids.cpp)\n"),
        file(
          "ids.cpp",
          cppMain(
            ["cassert", "cstdio"],
            ["int a = issue();", "assert(issue() == a + 1);", 'std::printf("%d %d\\n", a, issue());'],
            ["int issued = 0;", "int issue() { return ++issued; }"],
          ),
        ),
        "cmake -S . -B build-debug -DCMAKE_BUILD_TYPE=Debug > /dev/null",
        "cmake -S . -B build-release -DCMAKE_BUILD_TYPE=Release > /dev/null",
        "cmake --build build-debug > /dev/null",
        "cmake --build build-release > /dev/null",
        "./build-debug/ids",
        "./build-release/ids",
      ),
      "1 3\n1 2",
      {
        explanation:
          "In the Debug build the assert calls issue(), which returns 2, so the last call returns 3. Release passes -DNDEBUG, so the assert and its call vanish, and the last call returns 2.",
        hints: ["Which build defines NDEBUG?", "Count the calls to issue() in each build."],
      },
    ),
  }),
  written({
    id: "bf-ndebug-program",
    concept: "cpp.build-flags",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "bf-types",
    ...cppProgram(
      `#define NDEBUG\n${cppMain(
        ["cassert", "cstdio"],
        ["assert(ready());", "assert(ready() && ready());", 'if (ready()) std::printf("%d\\n", calls);'],
        ["int calls = 0;", "bool ready() { ++calls; return true; }"],
      )}`,
      "1",
      {
        explanation:
          "NDEBUG is defined before <cassert> is included, as -DNDEBUG would define it, so both asserts are nothing and ready() is called only in the if: calls is 1.",
        hints: ["NDEBUG is defined on the first line.", "Which calls to ready() survive?"],
      },
    ),
  }),

  // Link-time optimisation.
  written({
    id: "bf-flto",
    concept: "cpp.build-flags",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "bf-lto",
    prompt:
      "Which g++ flag, given when compiling and when linking, lets the optimiser inline a function defined in one source file into a caller in another?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-flto" },
    wrong: ["-O3", "-fPIC", "-finline-functions"],
    explanation:
      "-flto, link-time optimisation, keeps the compiler's representation of each file in its object file, and optimises the whole program again at the link step. No -O level reaches across files without it.",
    hints: ["The optimisation happens at link time.", "Its letters say so."],
  }),
  written({
    id: "bf-ipo",
    concept: "cpp.build-flags",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "bf-lto",
    prompt: "Which target property, set to `ON`, turns on link-time optimisation for a target in CMake?",
    question: { kind: "word" },
    key: { kind: "word", expected: "INTERPROCEDURAL_OPTIMIZATION" },
    wrong: ["POSITION_INDEPENDENT_CODE", "CMAKE_BUILD_TYPE", "LINK_OPTIONS"],
    explanation:
      "set_property(TARGET train PROPERTY INTERPROCEDURAL_OPTIMIZATION ON) makes CMake pass -flto when compiling and linking train, with whichever compiler it found. CMake spells it the American way.",
    hints: ["Optimisation across procedures, that is, functions.", "CMake spells it with a z."],
  }),
  written({
    id: "bf-session-lto",
    concept: "cpp.build-flags",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "bf-lto",
    ...shell(
      session(
        file("square.cpp", "int square(int x) { return x * x; }\n"),
        file("main.cpp", "int square(int x);\nint main(int argc, char**) { return square(argc + 2); }\n"),
        "g++ -O2 -c square.cpp main.cpp",
        "g++ -O2 square.o main.o -o plain",
        "g++ -O2 -flto -c square.cpp main.cpp",
        "g++ -O2 -flto square.o main.o -o lto",
        "nm plain | grep -c square",
        "nm lto | grep -c square",
        "./lto",
        "echo $?",
      ),
      "1\n0\n9",
      {
        explanation:
          "Without LTO, main.cpp is compiled without seeing square's body, so plain keeps square as a function, one symbol. With -flto the link step inlines it into main and drops it: no symbol. Run with no arguments, argc is 1, so main returns square(3), 9.",
        hints: ["Can the compiler see square's body while compiling main.cpp?", "argc counts the program's name."],
      },
    ),
    wrong: ["1\n1\n9", "0\n0\n9", "1\n0\n3"],
  }),
  written({
    id: "bf-lto-count",
    concept: "cpp.build-flags",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "bf-lto",
    prompt:
      "A program is built from `main.cpp` and `maths.cpp` and links the shared library `libz.so`. `main`, in `main.cpp`, calls `scale`, defined in `main.cpp`, `norm`, defined in `maths.cpp`, and `deflate`, from `libz.so`. Built with `-O2 -flto` throughout, how many of the three calls can g++ inline?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    check: "len(['scale', 'norm'])",
    explanation:
      "With LTO, the optimiser sees every source file of the program at the link step, so scale and norm can both be inlined. deflate's code is in a shared library, loaded when the program starts, and never in front of the optimiser: 2.",
    hints: [
      "Which functions' bodies does the optimiser see with LTO?",
      "A shared library is not part of the program's source.",
    ],
  }),
  written({
    id: "bf-flags-model",
    concept: "cpp.build-flags",
    mode: "reasoning",
    difficulty: 1,
    slot: "bf-types",
    prompt: [
      'Model CMake\'s build types. Write `cmake_flags(build_type, cxx_flags="")`, which returns, as a list, the flags CMake gives g++ with Make: the words of `CMAKE_CXX_FLAGS` first, then the build type\'s own, `Debug` `-g`, `Release` `-O3 -DNDEBUG`, `RelWithDebInfo` `-O2 -g -DNDEBUG` and `MinSizeRel` `-Os -DNDEBUG`, and none for `""`, no build type. Any other build type raises `ValueError`.',
      "Then write `asserts_on(flags)`. g++ reads `-DNDEBUG` (or `-DNDEBUG=` with a value) and `-UNDEBUG` in order, and the last one wins; asserts are on unless `NDEBUG` is defined at the end.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "flags.py",
      starterCode:
        'def cmake_flags(build_type, cxx_flags=""):\n    return []\n\n\ndef asserts_on(flags):\n    return True\n',
      tests: `def test_types():
    expect_equal(cmake_flags("Debug"), ["-g"])
    expect_equal(cmake_flags("RelWithDebInfo"), ["-O2", "-g", "-DNDEBUG"])
    expect_equal(cmake_flags(""), [])


def test_cxx_flags_first():
    expect_equal(cmake_flags("Release", "-march=native  -Wall"), ["-march=native", "-Wall", "-O3", "-DNDEBUG"])


def test_unknown_type():
    with expect_raises(ValueError):
        cmake_flags("Fast")


def test_asserts():
    expect_equal(asserts_on(cmake_flags("Debug")), True)
    expect_equal(asserts_on(cmake_flags("MinSizeRel")), False)
    expect_equal(asserts_on(["-DNDEBUG", "-O2", "-UNDEBUG"]), True)
    expect_equal(asserts_on(["-UNDEBUG", "-DNDEBUG=1"]), False)
    expect_equal(asserts_on(["-DNDEBUGGING"]), True)
`,
    },
    solution: `TYPES = {
    "": [],
    "Debug": ["-g"],
    "Release": ["-O3", "-DNDEBUG"],
    "RelWithDebInfo": ["-O2", "-g", "-DNDEBUG"],
    "MinSizeRel": ["-Os", "-DNDEBUG"],
}


def cmake_flags(build_type, cxx_flags=""):
    if build_type not in TYPES:
        raise ValueError(f"unknown build type {build_type!r}")
    return cxx_flags.split() + TYPES[build_type]


def asserts_on(flags):
    defined = False
    for flag in flags:
        if flag == "-DNDEBUG" or flag.startswith("-DNDEBUG="):
            defined = True
        elif flag == "-UNDEBUG":
            defined = False
    return not defined
`,
    hints: [
      "A dictionary from build type to its flags does most of the work.",
      "str.split() with no argument splits on any run of spaces.",
      "-DNDEBUGGING defines a different macro: match the name exactly.",
    ],
  }),
  written({
    id: "bf-lto-model",
    concept: "cpp.build-flags",
    mode: "reasoning",
    difficulty: 1,
    slot: "bf-lto",
    prompt: [
      "Model which calls the optimiser may inline. `defined_in` maps each function of the program to the source file that defines it; a function with no entry comes from a shared library. `calls` is a list of `(caller, callee)` pairs.",
      "Write `inlinable(defined_in, calls, lto)`, the set of pairs that can be inlined: without link-time optimisation, those whose caller and callee are defined in the same source file; with it, every call whose callee is defined in one of the program's source files.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "lto.py",
      starterCode: "def inlinable(defined_in, calls, lto):\n    return set()\n",
      tests: `DEFINED = {"main": "main.cpp", "scale": "main.cpp", "norm": "maths.cpp", "dot": "maths.cpp"}
CALLS = [("main", "scale"), ("main", "norm"), ("norm", "dot"), ("main", "deflate"), ("scale", "norm")]


def test_without_lto():
    expect_equal(inlinable(DEFINED, CALLS, False), {("main", "scale"), ("norm", "dot")})


def test_with_lto():
    expect_equal(
        inlinable(DEFINED, CALLS, True),
        {("main", "scale"), ("main", "norm"), ("norm", "dot"), ("scale", "norm")},
    )


def test_no_calls():
    expect_equal(inlinable(DEFINED, [], True), set())
`,
    },
    solution: `def inlinable(defined_in, calls, lto):
    result = set()
    for caller, callee in calls:
        if callee not in defined_in:
            continue
        if lto or defined_in[callee] == defined_in.get(caller):
            result.add((caller, callee))
    return result
`,
    hints: [
      "A callee with no entry is in a shared library: never inlined.",
      "Without LTO, compare the files that define the caller and the callee.",
    ],
  }),
];

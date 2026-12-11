import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cpp-builds",
  title: "Builds",
  dek: "A real C++ project is dozens of files, libraries and programs, built in more than one way. Learn CMake, which describes them as targets and works out every compile and link command, and what each change makes it build again; then the builds themselves: debug and release, what NDEBUG does to every assert, and link-time optimisation, which lets the optimiser see across files.",
  minutes: 50,
  teaches: [
    {
      id: "cpp.cmake",
      title:
        "CMake: a CMakeLists.txt with cmake_minimum_required, project and set(CMAKE_CXX_STANDARD 20); targets made with add_library (STATIC, SHARED or INTERFACE) and add_executable; target_link_libraries, target_include_directories and target_compile_options, each PUBLIC (for the target and whatever uses it), PRIVATE (for the target alone) or INTERFACE (for users alone), so that usage requirements pass along the links; configuring with cmake -S . -B build into a separate build folder, choosing a generator such as Make or Ninja with -G, and building with cmake --build build; incremental builds, where editing a source compiles one object again and relinks what uses it, and editing a header compiles again every source that includes it; find_package, pybind11_add_module for a Python module, add_test with ctest, and compile_commands.json",
    },
    {
      id: "cpp.build-flags",
      title:
        "Debug and release builds, and link-time optimisation: CMAKE_BUILD_TYPE and the flags each type adds, Debug (-g), Release (-O3 -DNDEBUG), RelWithDebInfo (-O2 -g -DNDEBUG) and MinSizeRel (-Os -DNDEBUG); NDEBUG, which makes every assert vanish, side effects and all; one build folder for each build, a sanitiser build among them; -march=native, which uses every instruction of the machine it is built on and crashes with SIGILL on an older one, and -ffast-math, which lets floating-point sums be reordered; and link-time optimisation (-flto, or CMake's INTERPROCEDURAL_OPTIMIZATION), which lets the optimiser inline a function defined in one source file into a caller in another",
    },
  ],
  requires: ["cpp.pybind11", "cpp.optimisation-levels", "cpp.ub-sanitiser", "sys.linking"],
  revisits: [
    "sys.compilation",
    "sys.signals",
    "cpp.ctypes",
    "cpp.vectorisation",
    "cpp.templates",
    "py.modules-packages",
  ],
  links: [
    {
      type: "applies",
      from: "sys.linking",
      to: "cpp.cmake",
      note: "CMake writes the compile and link commands of Compiling and linking for you, one for each object file and one for each library or program, from a description of the targets and what each links.",
    },
    {
      type: "applies",
      from: "cpp.optimisation-levels",
      to: "cpp.build-flags",
      note: "Link-time optimisation lets the inlining met in The optimiser cross from one source file to another, since the optimiser then sees the whole program at once.",
    },
    {
      type: "contrasts",
      from: "py.modules-packages",
      to: "cpp.cmake",
      note: "Python finds and compiles a module when it is imported, with nothing to build beforehand; a C++ project is built ahead of time, and CMake decides what must be built again after each change.",
    },
  ],
  tries: [
    {
      id: "bd-try-optimize",
      fileName: "debug.py",
      code: 'source = """\nchecks = 0\nassert (checks := checks + 1) > 0\nprint("checks", checks, "debug", __debug__)\n"""\n\nfor level in (0, 1):\n    exec(compile(source, "train.py", "exec", optimize=level))\n',
    },
  ],
});

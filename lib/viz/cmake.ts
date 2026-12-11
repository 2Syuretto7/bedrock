/**
 * A small CMake project, two static libraries and three programs, and what
 * `cmake --build build` does after each change to it: which object files
 * it compiles again, which libraries it archives again and which programs
 * it links again, the flags each object is compiled with, and which
 * objects fail. For the visual of the lesson on builds. Every answer is
 * worked out here from the project's targets, includes and links, as CMake
 * and make work it out, and tests/unit/viz-cpp.test.ts builds the real
 * project with CMake's Makefile generator and g++ to check each one.
 */

export type Visibility = "PUBLIC" | "PRIVATE" | "INTERFACE";

/** The project's files other than CMakeLists.txt, by path. */
export const SOURCES: Record<string, string[]> = {
  "tensor/tensor.h": [
    "#pragma once",
    "#include <vector>",
    "",
    "struct Tensor {",
    "    std::vector<float> data;",
    "};",
    "",
    "float total(const Tensor& t);",
  ],
  "tensor/tensor.cpp": [
    '#include "tensor.h"',
    "",
    "float total(const Tensor& t) {",
    "    float s = 0;",
    "    for (float x : t.data) s += x;",
    "    return s;",
    "}",
  ],
  "ops/ops.h": ["#pragma once", '#include "tensor.h"', "", "Tensor relu(const Tensor& t);"],
  "ops/ops.cpp": [
    '#include "ops.h"',
    "",
    "Tensor relu(const Tensor& t) {",
    "    Tensor out = t;",
    "    for (float& x : out.data) x = x > 0 ? x : 0;",
    "    return out;",
    "}",
  ],
  "train.cpp": [
    "#include <cstdio>",
    '#include "ops.h"',
    "",
    "int main() {",
    "    Tensor t{{-1, 2, -3, 4}};",
    '    std::printf("%g\\n", total(relu(t)));',
    "}",
  ],
  "test_ops.cpp": [
    "#include <cassert>",
    "#include <cstdio>",
    '#include "ops.h"',
    "",
    "int main() {",
    "    assert(total(relu(Tensor{{-5, 5}})) == 5);",
    '    std::printf("passed\\n");',
    "}",
  ],
  "bench.cpp": [
    "#include <cstdio>",
    '#include "tensor.h"',
    "",
    "int main() {",
    "    Tensor t{std::vector<float>(1000, 0.5f)};",
    '    std::printf("%g\\n", total(t));',
    "}",
  ],
};

/** What each program prints, in either build type: the test's assert holds. */
export const PRINTS: Record<string, string> = { train: "6", test_ops: "passed", bench: "500" };

type Target = {
  name: string;
  kind: "library" | "program";
  sources: string[];
  includes: [string, Visibility][];
  links: [string, Visibility][];
};

/** The targets, in the order CMakeLists.txt declares them; ops links tensor as `link` says. */
function targets(link: Visibility): Target[] {
  return [
    { name: "tensor", kind: "library", sources: ["tensor/tensor.cpp"], includes: [["tensor", "PUBLIC"]], links: [] },
    {
      name: "ops",
      kind: "library",
      sources: ["ops/ops.cpp"],
      includes: [["ops", "PUBLIC"]],
      links: [["tensor", link]],
    },
    { name: "train", kind: "program", sources: ["train.cpp"], includes: [], links: [["ops", "PRIVATE"]] },
    { name: "test_ops", kind: "program", sources: ["test_ops.cpp"], includes: [], links: [["ops", "PRIVATE"]] },
    { name: "bench", kind: "program", sources: ["bench.cpp"], includes: [], links: [["tensor", "PRIVATE"]] },
  ];
}

/** CMakeLists.txt, with ops linking tensor as `link` says. */
export function cmakeLists(link: Visibility): string[] {
  return [
    "cmake_minimum_required(VERSION 3.20)",
    "project(nets CXX)",
    "set(CMAKE_CXX_STANDARD 20)",
    "",
    "add_library(tensor STATIC tensor/tensor.cpp)",
    "target_include_directories(tensor PUBLIC tensor)",
    "",
    "add_library(ops STATIC ops/ops.cpp)",
    "target_include_directories(ops PUBLIC ops)",
    `target_link_libraries(ops ${link} tensor)`,
    "",
    "add_executable(train train.cpp)",
    "target_link_libraries(train PRIVATE ops)",
    "",
    "add_executable(test_ops test_ops.cpp)",
    "target_link_libraries(test_ops PRIVATE ops)",
    "",
    "add_executable(bench bench.cpp)",
    "target_link_libraries(bench PRIVATE tensor)",
  ];
}

/** The line of CMakeLists.txt, counted from 0, where ops links tensor. */
export const LINK_LINE = cmakeLists("PUBLIC").findIndex((l) => l.startsWith("target_link_libraries(ops"));

/** The flags each build type adds, as CMake gives g++ (CMAKE_CXX_FLAGS_<TYPE>). */
export const BUILD_TYPES = {
  Debug: "-g",
  Release: "-O3 -DNDEBUG",
  RelWithDebInfo: "-O2 -g -DNDEBUG",
  MinSizeRel: "-Os -DNDEBUG",
} as const;
export type BuildType = keyof typeof BUILD_TYPES;

/** The changes the visual offers, each made to a project that is fully built, Debug, with ops linking tensor PUBLIC. */
export const EDITS = [
  "tensor/tensor.h",
  "tensor/tensor.cpp",
  "ops/ops.h",
  "ops/ops.cpp",
  "train.cpp",
  "test_ops.cpp",
  "bench.cpp",
  "PRIVATE",
  "Release",
] as const;
export type Edit = (typeof EDITS)[number];

/** How a change is shown on its button. */
export function editLabel(edit: Edit): string {
  if (edit === "PRIVATE") return "link PRIVATE";
  if (edit === "Release") return "Release build";
  return edit.split("/").pop()!;
}

/** The include directories a target's own files are compiled with, its own first, then each link's in turn. */
function includeDirs(name: string, all: Target[]): string[] {
  const byName = new Map(all.map((t) => [t.name, t]));
  const usage = (t: Target): string[] => [
    ...t.includes.filter(([, v]) => v !== "PRIVATE").map(([d]) => d),
    ...t.links.filter(([, v]) => v !== "PRIVATE").flatMap(([l]) => usage(byName.get(l)!)),
  ];
  const t = byName.get(name)!;
  const dirs = [
    ...t.includes.filter(([, v]) => v !== "INTERFACE").map(([d]) => d),
    ...t.links.flatMap(([l]) => usage(byName.get(l)!)),
  ];
  return [...new Set(dirs)];
}

/** Every library a target links, directly or through another: static libraries pass on even PRIVATE links. */
function linkedLibraries(name: string, all: Target[]): string[] {
  const byName = new Map(all.map((t) => [t.name, t]));
  const out: string[] = [];
  const visit = (n: string) => {
    for (const [l] of byName.get(n)!.links) {
      if (!out.includes(l)) out.push(l);
      visit(l);
    }
  };
  visit(name);
  return out;
}

const dirOf = (path: string) => (path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "");
const quoted = (path: string) =>
  SOURCES[path].map((l) => /^#include "(.+)"$/.exec(l)?.[1]).filter((x): x is string => x !== undefined);

/**
 * The headers a source file reads, directly or through another header, as
 * g++ finds them: a quoted include is looked for first in the folder of the
 * file that includes it, then in each include directory in turn. A header
 * found nowhere is the error g++ stops at.
 */
function headersOf(source: string, dirs: string[]): { headers: string[]; missing: Missing | null } {
  const headers: string[] = [];
  const found: { missing: Missing | null } = { missing: null };
  const visit = (file: string) => {
    for (const name of quoted(file)) {
      if (found.missing) return;
      const path = [dirOf(file), ...dirs].map((d) => (d ? `${d}/${name}` : name)).find((p) => p in SOURCES);
      if (!path) found.missing = { in: file, name };
      else if (!headers.includes(path)) {
        headers.push(path);
        visit(path);
      }
    }
  };
  visit(source);
  return { headers, missing: found.missing };
}

type Missing = { in: string; name: string };

export type ObjectFile = {
  /** The object's name, as the visual shows it, such as ops.cpp.o. */
  name: string;
  /** Where make writes it in the build folder, as its Building line names it. */
  path: string;
  source: string;
  target: string;
  /** Include directories, in order, then the build type's flags. */
  includes: string[];
  flags: string;
};

export type Outcome = {
  /** Every object file, with the flags it is compiled with after the change. */
  objects: ObjectFile[];
  /** Object files compiled again, by path, in the order make builds them. */
  compiled: string[];
  /** Those of them that g++ refuses, with its error. */
  failed: { path: string; error: string }[];
  /** Libraries archived again and programs linked again, by file name. */
  linked: string[];
  libraries: string[];
  programs: string[];
};

/** What `cmake --build build` does after the change, to a project fully built as Debug with ops linking tensor PUBLIC. */
export function rebuild(edit: Edit): Outcome {
  const link: Visibility = edit === "PRIVATE" ? "PRIVATE" : "PUBLIC";
  const type: BuildType = edit === "Release" ? "Release" : "Debug";
  const before = targets("PUBLIC");
  const after = targets(link);
  const objects: ObjectFile[] = after.flatMap((t) =>
    t.sources.map((source) => ({
      name: `${source.split("/").pop()}.o`,
      path: `CMakeFiles/${t.name}.dir/${source}.o`,
      source,
      target: t.name,
      includes: includeDirs(t.name, after),
      flags: BUILD_TYPES[type],
    })),
  );

  const compiled: string[] = [];
  const failed: { path: string; error: string }[] = [];
  const rebuiltTargets = new Set<string>();
  for (const o of objects) {
    const old = includeDirs(o.target, before);
    const { headers } = headersOf(o.source, old);
    const commandChanged = edit === "Release" || old.join(" ") !== o.includes.join(" ");
    if (commandChanged || edit === o.source || headers.includes(edit)) {
      compiled.push(o.path);
      const { missing } = headersOf(o.source, o.includes);
      if (missing) {
        failed.push({
          path: o.path,
          error: `${missing.in}:${quotedLine(missing.in, missing.name)}:10: fatal error: ${missing.name}: No such file or directory`,
        });
      } else rebuiltTargets.add(o.target);
    }
  }

  // A target whose objects failed is not linked; one linking a library made again is, if its own objects are good.
  const failedTargets = new Set(failed.map((f) => objects.find((o) => o.path === f.path)!.target));
  const linked: string[] = [];
  for (const t of after) {
    if (failedTargets.has(t.name)) continue;
    const libs = linkedLibraries(t.name, after);
    if (rebuiltTargets.has(t.name) || (t.kind === "program" && libs.some((l) => linked.includes(fileOf(l, after)))))
      linked.push(fileOf(t.name, after));
  }
  return {
    objects,
    compiled,
    failed,
    linked,
    libraries: after.filter((t) => t.kind === "library").map((t) => fileOf(t.name, after)),
    programs: after.filter((t) => t.kind === "program").map((t) => t.name),
  };
}

function fileOf(name: string, all: Target[]): string {
  return all.find((t) => t.name === name)!.kind === "library" ? `lib${name}.a` : name;
}

/** The line, counted from 1, of the file's include of the header. */
function quotedLine(file: string, name: string): number {
  return SOURCES[file].findIndex((l) => l === `#include "${name}"`) + 1;
}

/** A sentence on why the change rebuilds what it does. */
export const NOTES: Record<Edit, string> = {
  "tensor/tensor.h":
    "Every source file reads tensor.h, ops.cpp, train.cpp and test_ops.cpp through ops.h, so all five objects are compiled again, both libraries archived again and all three programs linked again.",
  "tensor/tensor.cpp":
    "Only tensor.cpp.o is compiled again. libtensor.a changes, and every program has it on its link line, train and test_ops through ops, so all three are linked again.",
  "ops/ops.h":
    "ops.h is read by ops.cpp, train.cpp and test_ops.cpp, so their objects are compiled again. bench reads only tensor.h, and is left alone.",
  "ops/ops.cpp":
    "One object is compiled again, libops.a is archived again, and the two programs that link ops are linked again. Nothing that uses only tensor is touched.",
  "train.cpp": "One object compiled and one program linked: the cheapest change there is.",
  "test_ops.cpp": "One object compiled and one program linked: the cheapest change there is.",
  "bench.cpp": "One object compiled and one program linked: the cheapest change there is.",
  PRIVATE:
    "With PRIVATE, ops still compiles with tensor's include directory, but no longer passes it on. CMake runs again, and train.cpp and test_ops.cpp lose -I tensor, so they are compiled again and fail: ops.h, which they include, includes tensor.h, and g++ cannot find it.",
  Release:
    "A new build type changes every compile command, from -g to -O3 -DNDEBUG, so make builds everything again. A separate build folder for each type, build-debug and build-release, keeps both builds up to date.",
};

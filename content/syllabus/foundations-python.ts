/**
 * Foundations, Programming in Python: each module sized from its concepts.
 * Concept ids already taught are kept, so a learner's history stays with them.
 */
import { lesson, plan } from "./make";

export const FOUNDATIONS_PYTHON = [
  plan(
    "python-1",
    "Six lessons: a first program, arithmetic, names, text, error messages and the standard toolbox are six separate footholds, each three or four small concepts a beginner meets for the first time, and together about 50 minutes each.",
    [
      lesson(
        "py-first-program",
        "Your first program",
        ["py.program", "A program runs top to bottom, one line at a time"],
        ["py.print", "print shows a value as output"],
        ["py.literals", "Numbers and text written into a program"],
        ["py.comments", "Comments, which Python ignores"],
      ),
      lesson(
        "py-arithmetic",
        "Arithmetic in Python",
        ["py.operators", "The arithmetic operators, including // and %"],
        ["py.int-float", "Whole numbers and decimals: int and float"],
        ["py.precedence", "Which operation Python does first"],
      ),
      lesson(
        "py-variables",
        "Names and values",
        ["py.variables", "Variables: names for values"],
        ["py.assignment", "Assignment and reassignment"],
        ["py.tracing", "Tracing a program by hand"],
      ),
      lesson(
        "py-text",
        "Text and f-strings",
        ["py.strings", "Strings: quotes, escapes, joining, repeating and len"],
        ["py.conversion", "Converting between text and numbers"],
        ["py.f-strings", "f-strings and number formats"],
      ),
      lesson(
        "py-errors",
        "Reading error messages",
        ["py.tracebacks", "Reading a traceback: the error, the message and the line"],
        ["py.error-types", "The common errors: SyntaxError, NameError, TypeError, ValueError, ZeroDivisionError"],
        ["py.debugging", "From the crash to the cause, and bugs with no error"],
      ),
      lesson(
        "py-programs",
        "Whole programs and Python's toolbox",
        ["py.builtins", "Built-in functions: abs, round, min and max"],
        ["py.imports", "Importing a module from the standard library: math"],
        ["py.bases", "Binary and hex in Python: bin, hex, int with a base, and padded formats"],
      ),
    ],
  ),
  plan(
    "python-2",
    "Five lessons: truth and comparison, floats, indexing, methods, and types with None are five distinct ideas about values, each three concepts deep, and no two of them share a lesson without crowding it.",
    [
      lesson(
        "py-booleans",
        "True or false: comparisons and logic",
        ["py.comparisons", "Comparisons, and the bool type: True and False"],
        ["py.boolean-logic", "Combining conditions with and, or and not"],
        ["py.short-circuit", "Short-circuiting: and and or stop early and give back one of their operands"],
      ),
      lesson(
        "py-floats",
        "Floats, and numbers that stay exact",
        ["py.float-representation", "A float is a binary fraction with about 16 significant figures"],
        ["py.float-comparison", "Comparing floats with a tolerance: math.isclose"],
        ["py.exact-fractions", "Exact numbers: whole ints, and fractions.Fraction"],
      ),
      lesson(
        "py-indexing",
        "Taking text apart: indexing and slicing",
        ["py.indexing", "Indexing a string from the front and from the back"],
        ["py.slicing", "Slicing: s[start:stop:step]"],
        ["py.immutability", "Strings cannot be changed, only replaced"],
      ),
      lesson(
        "py-methods",
        "Methods: the tools a value carries",
        ["py.methods", "Methods: functions that belong to a value, called with a dot"],
        ["py.string-methods", "Everyday string methods: upper, strip, replace, count, find and more"],
        ["py.membership", "Testing whether text contains a piece with in"],
      ),
      lesson(
        "py-types",
        "Types, None and truth",
        ["py.types", "Every value has a type: type and isinstance"],
        ["py.none", "None, the value that means nothing"],
        ["py.truthiness", "Truthiness: which values count as false"],
      ),
    ],
    "True or false gains short-circuiting, the reason x or default and a and a.b work, with its own questions and generators.",
  ),
  plan(
    "python-3",
    "Five lessons: choosing, repeating while a condition holds, counting with for, stopping early and nesting are the five control structures a beginner needs separately, each two concepts a lesson can practise to fluency.",
    [
      lesson(
        "py-if",
        "Choosing a path: if, elif and else",
        ["py.if", "Running a block only when a condition holds: if, else and indentation"],
        ["py.elif", "Choosing one path of many with elif"],
      ),
      lesson(
        "py-while",
        "Repeating with while",
        ["py.while", "Repeating a block while a condition holds"],
        ["py.accumulator", "Counters and running totals: the accumulator pattern"],
      ),
      lesson(
        "py-for",
        "Counting with for and range",
        ["py.for", "for: one pass for each character of a string"],
        ["py.range", "range(start, stop, step): the numbers a loop counts through"],
      ),
      lesson(
        "py-loop-control",
        "Stopping early: break, continue and search",
        ["py.break-continue", "Leaving a loop with break, and skipping a pass with continue"],
        ["py.search", "Searching with a loop: whether any match, the first match, the best so far"],
      ),
      lesson(
        "py-nested-loops",
        "Loops inside loops",
        ["py.nested-loops", "Nested loops: the inner loop runs in full for each pass of the outer"],
        ["py.loop-counting", "Counting how many times a loop body runs"],
      ),
    ],
  ),
  plan(
    "python-4",
    "Four lessons: defining and calling with every way to pass an argument is one lesson of four linked concepts, then return values, scope, and recursion with the call stack. Defaults and keywords were too thin for a lesson of their own.",
    [
      lesson(
        "py-def",
        "Your own functions",
        ["py.def", "Defining a function with def, and calling it"],
        ["py.parameters", "Parameters and arguments: each call gives the parameters their values"],
        ["py.default-args", "Default values for parameters"],
        ["py.keyword-args", "Keyword arguments: naming the parameter in the call"],
      ),
      lesson(
        "py-return",
        "Return values",
        ["py.return", "return hands a value back to the call, unlike print"],
        ["py.early-return", "return ends the call at once, and a function without one returns None"],
      ),
      lesson(
        "py-scope",
        "Where names live",
        ["py.scope", "Local names belong to one call, and global names can be read inside a function"],
        ["py.composition", "Functions that call functions: a program built from small pieces"],
      ),
      lesson(
        "py-recursion",
        "Functions that call themselves",
        ["py.recursion", "Recursion: a base case, and a call on a smaller case"],
        ["py.call-stack", "The call stack: each call waits for the one it made, and RecursionError"],
      ),
    ],
    "Merge Defaults and keywords (py-arguments) into Your own functions, which then teaches all four ways in: def, parameters, defaults and keywords.",
  ),
  plan(
    "python-5",
    "Five lessons: lists, changing them, words and comprehensions, dictionaries, and tuples with nested data are five structures, each two concepts that need their own practice before they combine.",
    [
      lesson(
        "py-lists",
        "Lists",
        ["py.lists", "A list holds values in order: indexing, slicing, len, + and in"],
        ["py.list-loops", "Building a list with append in a loop, and sum, min, max and sorted"],
      ),
      lesson(
        "py-mutation",
        "Changing a list",
        ["py.list-methods", "Changing a list where it stands: item assignment, insert, pop, remove and sort"],
        ["py.aliasing", "Two names for one list: lists passed to functions, and copies"],
      ),
      lesson(
        "py-comprehensions",
        "Words and comprehensions",
        ["py.split-join", "Text to a list and back: split and join"],
        ["py.comprehensions", "List comprehensions: a new list from an old one, with a filter"],
      ),
      lesson(
        "py-dicts",
        "Dictionaries",
        ["py.dicts", "Dictionaries: keys and values, lookup, get and KeyError"],
        ["py.dict-loops", "Looping over a dictionary: keys, values and items, counting, remembering answers"],
      ),
      lesson(
        "py-tuples",
        "Tuples and nested data",
        ["py.tuples", "Tuples: fixed groups, unpacking, several return values, enumerate and zip"],
        ["py.nested", "Nested data: lists of lists, lists of dictionaries, and indexing twice"],
      ),
    ],
  ),
  plan(
    "python-6",
    "Five lessons: files, catching errors, raising them, reading records and saving data are five steps of handling data from outside a program. Reading records gains the csv module, since splitting on commas breaks on the first quoted field.",
    [
      lesson(
        "py-files",
        "Reading and writing files",
        ["py.files-write", "Writing files: open with w and a, write, and with closing the file"],
        ["py.files-read", "Reading files: read, readlines, a loop over the lines, and FileNotFoundError"],
      ),
      lesson(
        "py-try",
        "Catching errors",
        ["py.try-except", "try and except: catching an error by its name, and where the program goes on"],
        ["py.else-finally", "Several excepts, except ... as, else and finally"],
      ),
      lesson(
        "py-raise",
        "Raising errors",
        ["py.raise", "raise: stopping a function with an error and a message when its input cannot be used"],
        ["py.propagation", "How an error travels up the calls until a try catches it"],
      ),
      lesson(
        "py-parsing",
        "Data from files",
        ["py.parse-lines", "Parsing lines: fields, conversion, a header, and records as tuples"],
        ["py.bad-lines", "Bad lines: catching what they raise, counting them, and carrying on"],
        ["py.csv", "The csv module: reader, DictReader and writer, and fields with commas in quotes"],
      ),
      lesson(
        "py-json",
        "Saving data as JSON",
        ["py.json", "JSON: dumps, loads, dump and load, what it holds, and what comes back changed"],
        ["py.json-lines", "JSON lines: one record a line, appended as it goes and read back a line at a time"],
      ),
    ],
    "Data from files gains the csv module as a third concept, with its own questions and generators.",
  ),
  plan(
    "python-7",
    "Four lessons: a program's state with its invariants, off-by-one errors with edge cases, finding a bug by printing, asserting, halving and shrinking, and the bugs that raise no error. The four ways of finding a bug are one method and share a lesson.",
    [
      lesson(
        "py-state",
        "The state of a program",
        ["py.program-state", "The state at a line: what every name holds when a line is reached the nth time"],
        ["py.invariants", "A loop invariant: true at the start of every pass, it shows the loop is right"],
      ),
      lesson(
        "py-boundaries",
        "Off by one",
        ["py.off-by-one", "Off-by-one errors: a loop that stops a step too soon or too late, and fenceposts"],
        ["py.edge-cases", "Edge cases: empty input, one item, a boundary value and equal values"],
      ),
      lesson(
        "py-inspect",
        "Finding a bug",
        ["py.print-debugging", "Printing what a program holds, and where, to see where it goes wrong"],
        ["py.assertions", "assert: a check that stops the program the moment a fact turns false"],
        ["py.bisect-debugging", "Halving to find a bug: check the middle, keep the half where it goes wrong"],
        ["py.minimal-case", "The smallest failing case: shrink the input until no smaller one fails"],
      ),
      lesson(
        "py-silent-bugs",
        "Bugs that raise no error",
        ["py.silent-bugs", "Wrong answers with no error: text for numbers, print for return, = for +="],
        ["py.shared-state", "Shared state: a default list kept between calls, aliases, a list changed mid-loop"],
      ),
    ],
    "Merge Narrowing a bug down (py-narrowing) into Looking inside a program, renamed Finding a bug: one lesson on the four ways to locate a bug.",
  ),
  plan(
    "python-8",
    "Five lessons: a first test and its report, errors and floats, many cases from one test, fixtures, and tests first with planted bugs are five testing skills, each two concepts that need code-writing practice of their own.",
    [
      lesson(
        "py-pytest",
        "Your first tests",
        ["py.test-functions", "A test: a test_ function in a test_*.py file that asserts what the code gives"],
        ["py.pytest-report", "pytest's report: dots and Fs, the failing assert with both sides, the summary"],
      ),
      lesson(
        "py-raises",
        "Testing errors and floats",
        ["py.pytest-raises", "pytest.raises: passes only when the code raises the named error, with match="],
        ["py.pytest-approx", "pytest.approx: floats within a tolerance, relative unless abs= says otherwise"],
      ),
      lesson(
        "py-parametrize",
        "One test, many cases",
        ["py.parametrize", "pytest.mark.parametrize: one test run for each case in a list"],
        ["py.test-cases", "Choosing cases: one of each kind, both sides of each boundary, and the edges"],
      ),
      lesson(
        "py-fixtures",
        "What a test starts with",
        ["py.fixtures", "Fixtures: @pytest.fixture, run afresh for each test that names it, with yield"],
        ["py.builtin-fixtures", "pytest's own fixtures: tmp_path for files and capsys for printed output"],
      ),
      lesson(
        "py-tdd",
        "Tests first",
        ["py.tdd", "Tests first: red, green, refactor, a case at a time"],
        ["py.mutants", "Planted bugs: a mutant no test catches shows a missing case"],
      ),
    ],
  ),
  plan(
    "python-9",
    "Six lessons: paths and files, streams and pipes, command lines, commits, branches, and remotes. Remotes are a lesson of their own, since nobody ships code without clone, push, pull and a pull request.",
    [
      lesson(
        "py-shell",
        "The shell and its files",
        ["py.shell-paths", "The working directory and paths: pwd, cd, absolute and relative, ., .. and ~"],
        ["py.shell-files", "Files from the shell: ls, mkdir -p, touch, echo with > and >>, cat, cp, mv, rm"],
      ),
      lesson(
        "py-pipes",
        "Pipes and redirection",
        ["py.shell-streams", "Standard input, output and error, redirection, and the exit status with && and ||"],
        ["py.shell-pipes", "Pipes: | joins small filters (grep, sort, uniq, wc, head, tail, cut)"],
      ),
      lesson(
        "py-cli",
        "Programs with a command line",
        ["py.argv", "sys.argv: the words a program was started with, as the shell split them"],
        ["py.argparse", "argparse: positionals, --options with types and defaults, flags and usage errors"],
      ),
      lesson(
        "py-git",
        "Git: snapshots and history",
        ["py.git-commits", "Commits: init, add and commit, status, log and restore"],
        ["py.git-objects", "Git's objects: blobs, trees and commits, each named by the hash of what it holds"],
      ),
      lesson(
        "py-branches",
        "Branches and merging",
        ["py.git-branches", "Branches: a name for a commit that moves on with each commit, and HEAD"],
        ["py.git-merge", "Merging: fast-forward or a merge commit, and settling a conflict by hand"],
      ),
      lesson(
        "py-remotes",
        "Remotes and pull requests",
        ["py.git-remotes", "Remotes: clone, fetch, pull and push, and branches that track a remote one"],
        ["py.git-pull-requests", "Pull requests: a branch pushed, reviewed and merged, and keeping it up to date"],
      ),
    ],
    "Add Remotes and pull requests after Branches and merging, with its own visual, questions and generators.",
  ),
];

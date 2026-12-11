import type { CapstoneSpec } from "./types";
/**
 * Mini-capstone for C and C++ for performance: six programs, each marked
 * by its tests, as the module's code questions are: ownership with
 * unique and shared pointers and a scope, the rules that pick an overload,
 * write special members and grow a vector, template deduction and the
 * standard library's algorithms, structs and cache lines, int arithmetic
 * as UBSan reports it with a vectorised sum and constant folding, and a
 * C struct in ctypes, NumPy strides and the commands CMake writes. Every
 * count and message the tests expect was checked against g++ 13 and its
 * standard library, UBSan and CMake while the parts were written.
 */
export const software4: CapstoneSpec = {
  id: "software-4",
  kind: "mini",
  title: "Ownership, moves, algorithms, layout, undefined behaviour and builds",
  module: "software-4",
  closes: [
    "cpp.references",
    "cpp.std-types",
    "cpp.raii",
    "cpp.smart-pointers",
    "cpp.copy",
    "cpp.move",
    "cpp.templates",
    "cpp.stl",
    "cpp.contiguous",
    "cpp.aos-soa",
    "cpp.optimisation-levels",
    "cpp.vectorisation",
    "cpp.undefined-behaviour",
    "cpp.ub-sanitiser",
    "cpp.ctypes",
    "cpp.pybind11",
    "cpp.cmake",
    "cpp.build-flags",
  ],
  minutes: 170,
  dek: "Write unique and shared pointers that release exactly once, the rules behind every copy and move, the standard library's algorithms as they really behave, the cache lines a loop fetches, int arithmetic as UBSan judges it, and the commands CMake writes to build it all.",
  brief: [
    "This mini-capstone closes the C and C++ for performance module. It asks you to write, unaided, six Python programs that model what the module taught: who owns an object and when it is released, when C++ copies and when it moves, templates and the standard library's algorithms, how data lies in memory and in the cache, undefined behaviour and the optimiser, and the border with Python and the builds behind it.",
    "There are six parts:",
    "1. **Ownership.** A resource released exactly once, `unique_ptr` and `shared_ptr` with their counts, and a scope that releases what it made in reverse order, even when an exception passes through.\n2. **Copies and moves.** Which overload a reference binds, which special members the compiler writes for a class, and how many copies and moves a growing `std::vector` makes.\n3. **Templates and the standard library.** Template argument deduction and its instantiations, binary search, and `remove_if` and `unique` as they really leave a vector.\n4. **Memory layout.** A struct's padding, the order that removes it, and the cache lines a loop fetches from an array of structs, a struct of arrays and a strided walk.\n5. **Undefined behaviour and the optimiser.** Arithmetic on `int` as UBSan reports it, a vectorised loop's iterations and the order it adds floats in, and constant folding.\n6. **Bindings and builds.** A C struct in ctypes, NumPy views and their strides, and the compile commands CMake writes, with their include directories and build flags.",
    "Set aside about two hours and fifty minutes. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like. The tests call your functions and classes directly, so each must have exactly the name and parameters the part asks for.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "ownership",
      title: "Ownership",
      prompt: [
        "Model C++'s ownership in Python, with a log of what is acquired and released.",
        '`Resource(name, log)` appends `"acquire <name>"` to the list `log` when it is made, and `release()` appends `"release <name>"`. Releasing a resource a second time raises `RuntimeError`: in C++ a double free is undefined behaviour.',
        "`UniquePtr(resource=None)` owns at most one resource, as `std::unique_ptr` does. `get()` returns it, or raises `ValueError` when the pointer is empty. `move()` returns a new `UniquePtr` that owns the resource, and leaves this one empty. `reset(resource=None)` takes the new resource, or none, and releases the old one, if there was one. Used in a `with` block, it releases what it owns when the block ends, however it ends.",
        "`SharedPtr(resource=None)` shares a resource, as `std::shared_ptr` does. `copy()` returns another `SharedPtr` to the same resource, and `use_count()` is how many live handles share it, 0 for an empty one. `get()` is as for `UniquePtr`. `reset()` empties this handle, and the last handle to let go releases the resource; resetting an empty handle does nothing. In a `with` block, it resets when the block ends.",
        "`Scope(log)` owns everything made in it, as a C++ block owns its local objects. `make(name)` makes a `Resource` with the scope's log and returns it. When the `with` block ends, normally or by an exception, which passes on, the scope releases its resources in the reverse of the order they were made.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "ownership.py",
        starterCode: `class Resource:
    def __init__(self, name, log):
        self.name = name
        self.log = log

    def release(self):
        pass


class UniquePtr:
    def __init__(self, resource=None):
        self.resource = resource

    def get(self):
        return self.resource

    def move(self):
        return self

    def reset(self, resource=None):
        self.resource = resource

    def __enter__(self):
        return self

    def __exit__(self, kind, value, traceback):
        pass


class SharedPtr:
    def __init__(self, resource=None):
        self.resource = resource

    def copy(self):
        return self

    def use_count(self):
        return 0

    def get(self):
        return self.resource

    def reset(self):
        pass

    def __enter__(self):
        return self

    def __exit__(self, kind, value, traceback):
        pass


class Scope:
    def __init__(self, log):
        self.log = log

    def make(self, name):
        return Resource(name, self.log)

    def __enter__(self):
        return self

    def __exit__(self, kind, value, traceback):
        pass
`,
        tests: `def test_resource_once():
    log = []
    r = Resource("file", log)
    r.release()
    expect_equal(log, ["acquire file", "release file"])
    with expect_raises(RuntimeError):
        r.release()


def test_unique_moves():
    log = []
    p = UniquePtr(Resource("buf", log))
    q = p.move()
    expect_equal(q.get().name, "buf")
    with expect_raises(ValueError):
        p.get()
    p.reset()
    expect_equal(log, ["acquire buf"])
    q.reset(Resource("next", log))
    expect_equal(log, ["acquire buf", "acquire next", "release buf"])


def test_unique_in_a_block():
    log = []
    with UniquePtr(Resource("a", log)) as p:
        expect_equal(p.get().name, "a")
    expect_equal(log, ["acquire a", "release a"])
    try:
        with UniquePtr(Resource("b", log)):
            raise KeyError("oops")
    except KeyError:
        pass
    expect_equal(log[-1], "release b")


def test_shared_counts():
    log = []
    a = SharedPtr(Resource("model", log))
    b = a.copy()
    c = b.copy()
    expect_equal((a.use_count(), b.use_count(), c.use_count()), (3, 3, 3))
    a.reset()
    expect_equal((a.use_count(), c.use_count()), (0, 2))
    b.reset()
    expect_equal(log, ["acquire model"])
    c.reset()
    expect_equal(log, ["acquire model", "release model"])
    c.reset()
    expect_equal(len(log), 2)


def test_shared_empty():
    empty = SharedPtr()
    expect_equal(empty.use_count(), 0)
    expect_equal(empty.copy().use_count(), 0)
    with expect_raises(ValueError):
        empty.get()


def test_shared_in_blocks():
    log = []
    outer = SharedPtr(Resource("cache", log))
    with outer.copy() as inner:
        expect_equal(inner.use_count(), 2)
    expect_equal(outer.use_count(), 1)
    expect_equal(log, ["acquire cache"])
    with outer:
        pass
    expect_equal(log, ["acquire cache", "release cache"])


def test_scope_reverse_order():
    log = []
    with Scope(log) as s:
        s.make("socket")
        s.make("file")
        s.make("lock")
    expect_equal(log[3:], ["release lock", "release file", "release socket"])


def test_scope_on_error():
    log = []
    try:
        with Scope(log) as s:
            s.make("a")
            s.make("b")
            raise ValueError("bad batch")
    except ValueError as e:
        expect_equal(str(e), "bad batch")
    else:
        raise AssertionError("the error should pass through")
    expect_equal(log, ["acquire a", "acquire b", "release b", "release a"])
`,
        concepts: ["cpp.raii", "cpp.smart-pointers"],
      },
      solution: `class Resource:
    def __init__(self, name, log):
        self.name = name
        self.log = log
        self.released = False
        log.append(f"acquire {name}")

    def release(self):
        if self.released:
            raise RuntimeError("double free")
        self.released = True
        self.log.append(f"release {self.name}")


class UniquePtr:
    def __init__(self, resource=None):
        self.resource = resource

    def get(self):
        if self.resource is None:
            raise ValueError("null pointer")
        return self.resource

    def move(self):
        moved = UniquePtr(self.resource)
        self.resource = None
        return moved

    def reset(self, resource=None):
        old = self.resource
        self.resource = resource
        if old is not None:
            old.release()

    def __enter__(self):
        return self

    def __exit__(self, kind, value, traceback):
        self.reset()


class SharedPtr:
    def __init__(self, resource=None, _count=None):
        self.resource = resource
        self._count = _count if _count is not None else ([1] if resource is not None else None)

    def copy(self):
        if self.resource is None:
            return SharedPtr()
        self._count[0] += 1
        return SharedPtr(self.resource, self._count)

    def use_count(self):
        return 0 if self.resource is None else self._count[0]

    def get(self):
        if self.resource is None:
            raise ValueError("null pointer")
        return self.resource

    def reset(self):
        if self.resource is None:
            return
        self._count[0] -= 1
        if self._count[0] == 0:
            self.resource.release()
        self.resource = None
        self._count = None

    def __enter__(self):
        return self

    def __exit__(self, kind, value, traceback):
        self.reset()


class Scope:
    def __init__(self, log):
        self.log = log
        self.owned = []

    def make(self, name):
        resource = Resource(name, self.log)
        self.owned.append(resource)
        return resource

    def __enter__(self):
        return self

    def __exit__(self, kind, value, traceback):
        while self.owned:
            self.owned.pop().release()
`,
    },
    {
      id: "moves",
      title: "Copies and moves",
      prompt: [
        "Model three rules of C++ that decide which function runs, and when objects are copied and when moved.",
        '`chosen_overload(category, is_const, declared)`: a function `f` is overloaded for some of `T&`, `const T&` and `T&&`, given as the set `declared`. The argument is an `"lvalue"` or an `"rvalue"`, `const` when `is_const` is true. Return the overload that is called, or `None` when none can take the argument. A `T&` binds only a non-const lvalue, a `T&&` only a non-const rvalue, and a `const T&` anything; when two can bind, the one without `const` wins.',
        '`implicit_members(declared)`: `declared` is the set of special members a class declares itself, out of `"destructor"`, `"copy constructor"`, `"copy assignment"`, `"move constructor"` and `"move assignment"`. Return a dictionary that gives each of the five as `"user"` when it is declared, and otherwise as the compiler provides it. The destructor is always `"defaulted"`. Each copy operation is `"deleted"` if either move operation is declared, and otherwise `"defaulted"`. Each move operation is `"absent"`, so that moving falls back to copying, if any of the other four is declared, and otherwise `"defaulted"`.',
        "`push_back_cost(n, noexcept_move, temporary)`: `n` elements are pushed, one at a time, onto an empty `std::vector`, whose capacity starts at 0, becomes 1 at the first push, and doubles whenever a push finds it full. Each push copies in a named object, or moves in a temporary when `temporary` is true. Each time the capacity grows, the elements already there are carried to the new block: moved if the type's move constructor is `noexcept`, and otherwise copied, since a move that might throw halfway could lose an element. Return `(copies, moves)`, as g++'s standard library counts them.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "moves.py",
        starterCode: `def chosen_overload(category, is_const, declared):
    return None


def implicit_members(declared):
    return {}


def push_back_cost(n, noexcept_move, temporary):
    return (0, 0)
`,
        tests: `ALL = {"T&", "const T&", "T&&"}


def test_overloads_all_declared():
    expect_equal(chosen_overload("lvalue", False, ALL), "T&")
    expect_equal(chosen_overload("lvalue", True, ALL), "const T&")
    expect_equal(chosen_overload("rvalue", False, ALL), "T&&")
    expect_equal(chosen_overload("rvalue", True, ALL), "const T&")


def test_overloads_some_declared():
    expect_equal(chosen_overload("rvalue", False, {"T&", "const T&"}), "const T&")
    expect_equal(chosen_overload("lvalue", False, {"const T&", "T&&"}), "const T&")
    expect_equal(chosen_overload("rvalue", False, {"T&"}), None)
    expect_equal(chosen_overload("lvalue", False, {"T&&"}), None)
    expect_equal(chosen_overload("rvalue", True, {"T&&"}), None)


def test_nothing_declared():
    expect_equal(implicit_members(set()), {
        "destructor": "defaulted",
        "copy constructor": "defaulted",
        "copy assignment": "defaulted",
        "move constructor": "defaulted",
        "move assignment": "defaulted",
    })


def test_destructor_stops_moves():
    expect_equal(implicit_members({"destructor"}), {
        "destructor": "user",
        "copy constructor": "defaulted",
        "copy assignment": "defaulted",
        "move constructor": "absent",
        "move assignment": "absent",
    })


def test_move_deletes_copies():
    members = implicit_members({"move constructor"})
    expect_equal(members["copy constructor"], "deleted")
    expect_equal(members["copy assignment"], "deleted")
    expect_equal(members["move assignment"], "absent")
    expect_equal(members["destructor"], "defaulted")


def test_copy_assignment_alone():
    members = implicit_members({"copy assignment"})
    expect_equal(members["copy constructor"], "defaulted")
    expect_equal(members["move constructor"], "absent")
    expect_equal(members["move assignment"], "absent")


def test_rule_of_five():
    five = {"destructor", "copy constructor", "copy assignment", "move constructor", "move assignment"}
    expect_equal(set(implicit_members(five).values()), {"user"})


def test_push_back_copies():
    expect_equal(push_back_cost(1, True, False), (1, 0))
    expect_equal(push_back_cost(5, True, False), (5, 7))
    expect_equal(push_back_cost(17, True, False), (17, 31))
    expect_equal(push_back_cost(5, False, False), (12, 0))
    expect_equal(push_back_cost(9, False, False), (24, 0))


def test_push_back_temporaries():
    expect_equal(push_back_cost(2, False, True), (1, 2))
    expect_equal(push_back_cost(5, False, True), (7, 5))
    expect_equal(push_back_cost(5, True, True), (0, 12))
    expect_equal(push_back_cost(0, True, True), (0, 0))
    expect_equal(push_back_cost(1000, True, True), (0, 1000 + 1023))
`,
        concepts: ["cpp.references", "cpp.copy", "cpp.move", "cpp.std-types"],
      },
      solution: `FIVE = ["destructor", "copy constructor", "copy assignment", "move constructor", "move assignment"]


def chosen_overload(category, is_const, declared):
    if category == "lvalue":
        ranked = ["const T&"] if is_const else ["T&", "const T&"]
    else:
        ranked = ["const T&"] if is_const else ["T&&", "const T&"]
    for overload in ranked:
        if overload in declared:
            return overload
    return None


def implicit_members(declared):
    result = {}
    for member in FIVE:
        if member in declared:
            result[member] = "user"
        elif member == "destructor":
            result[member] = "defaulted"
        elif member.startswith("copy"):
            moves = {"move constructor", "move assignment"} & set(declared)
            result[member] = "deleted" if moves else "defaulted"
        else:
            others = set(FIVE) - {member}
            result[member] = "absent" if others & set(declared) else "defaulted"
    return result


def push_back_cost(n, noexcept_move, temporary):
    relocated = 0
    size, capacity = 0, 0
    for _ in range(n):
        if size == capacity:
            relocated += size
            capacity = max(1, 2 * capacity)
        size += 1
    copies = (0 if temporary else n) + (0 if noexcept_move else relocated)
    moves = (n if temporary else 0) + (relocated if noexcept_move else 0)
    return copies, moves
`,
    },
    {
      id: "algorithms",
      title: "Templates and the standard library",
      prompt: [
        "Model template argument deduction, then write four of the standard library's algorithms as C++ defines them, on Python lists, with indices for iterators.",
        "`deduce(params, args, explicit=None)`: `params` lists a function template's parameter types, where a single capital letter, such as `T`, is a template parameter, and anything else, such as `int`, is a fixed type that takes any argument by conversion. `args` lists the types of a call's arguments. Return a dictionary giving each template parameter's type. A type given in the dictionary `explicit`, as in `f<long>(1, 2)`, is used without deduction. Raise `TypeError` if the call has the wrong number of arguments, or if one template parameter would be deduced as two different types.",
        "`instances(params, calls)`: the set of instantiations a list of calls makes, each written as a tuple of `(parameter, type)` pairs, sorted by parameter.",
        "`lower_bound(a, x)` and `upper_bound(a, x)`: in the sorted list `a`, the first index whose element is not less than `x`, and the first index whose element is greater than `x`; `len(a)` when there is none. Each halves the range it searches at every step, as the standard library's do, without the `bisect` module.",
        "`remove_if(a, pred)`: as `std::remove_if`, move the elements for which `pred` is false to the front of `a`, in order, by assigning each to its new place, and return the index just past them. The elements from there to the end keep whatever values they then hold: nothing is erased.",
        "`unique(a)`: as `std::unique`, keep the first element of each run of equal neighbours, moved to the front in order by assignment, and return the index just past them, leaving the rest of the list as it then is.",
        "`erase_remove(a, pred)`: the erase–remove idiom. Remove from `a` every element for which `pred` is true, shortening the list.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "algorithms.py",
        starterCode: `def deduce(params, args, explicit=None):
    return {}


def instances(params, calls):
    return set()


def lower_bound(a, x):
    return 0


def upper_bound(a, x):
    return len(a)


def remove_if(a, pred):
    return len(a)


def unique(a):
    return len(a)


def erase_remove(a, pred):
    pass
`,
        tests: `def test_deduce():
    expect_equal(deduce(["T", "T"], ["int", "int"]), {"T": "int"})
    expect_equal(deduce(["T", "U"], ["int", "double"]), {"T": "int", "U": "double"})
    expect_equal(deduce(["T", "int"], ["float", "long"]), {"T": "float"})


def test_deduce_conflict():
    with expect_raises(TypeError):
        deduce(["T", "T"], ["int", "double"])
    with expect_raises(TypeError):
        deduce(["T"], ["int", "int"])


def test_deduce_explicit():
    expect_equal(deduce(["T", "T"], ["int", "double"], {"T": "double"}), {"T": "double"})
    expect_equal(deduce(["T", "U"], ["int", "char"], {"T": "long"}), {"T": "long", "U": "char"})


def test_instances():
    calls = [["int", "int"], ["double", "double"], ["int", "int"], ["long", "long"]]
    expect_equal(instances(["T", "T"], calls), {(("T", "int"),), (("T", "double"),), (("T", "long"),)})
    expect_equal(len(instances(["T", "U"], [["int", "char"], ["char", "int"], ["int", "char"]])), 2)


def test_bounds():
    a = [1, 3, 3, 3, 7, 9]
    expect_equal([lower_bound(a, x) for x in [0, 1, 3, 4, 9, 10]], [0, 0, 1, 4, 5, 6])
    expect_equal([upper_bound(a, x) for x in [0, 1, 3, 4, 9, 10]], [0, 1, 4, 4, 6, 6])
    expect_equal(upper_bound(a, 3) - lower_bound(a, 3), 3)
    expect_equal((lower_bound([], 5), upper_bound([], 5)), (0, 0))


def test_bounds_are_fast():
    big = list(range(0, 2_000_000, 2))
    expect_equal(lower_bound(big, 1_000_001), 500_001)
    expect_equal(upper_bound(big, 1_000_000), 500_001)


def test_remove_if_keeps_the_tail():
    a = [1, 2, 3, 4, 5]
    expect_equal(remove_if(a, lambda x: x % 2 == 0), 3)
    expect_equal(a, [1, 3, 5, 4, 5])
    b = [4, 1, 4, 4, 2, 6, 4, 7]
    expect_equal(remove_if(b, lambda x: x == 4), 4)
    expect_equal(b, [1, 2, 6, 7, 2, 6, 4, 7])


def test_unique():
    c = [1, 1, 2, 2, 2, 3, 1, 1]
    expect_equal(unique(c), 4)
    expect_equal(c, [1, 2, 3, 1, 2, 3, 1, 1])
    d = [5, 5, 5]
    expect_equal((unique(d), d), (1, [5, 5, 5]))
    expect_equal(unique([]), 0)


def test_erase_remove():
    a = [3, -1, 4, -1, -5, 9]
    erase_remove(a, lambda x: x < 0)
    expect_equal(a, [3, 4, 9])
    b = [0, 0]
    erase_remove(b, lambda x: x == 0)
    expect_equal(b, [])
`,
        concepts: ["cpp.templates", "cpp.stl"],
      },
      solution: `def deduce(params, args, explicit=None):
    deduced = dict(explicit or {})
    if len(params) != len(args):
        raise TypeError("wrong number of arguments")
    for param, arg in zip(params, args):
        if not param.isupper():
            continue
        if param in (explicit or {}):
            continue
        if param in deduced and deduced[param] != arg:
            raise TypeError(f"conflicting types for {param}: {deduced[param]} and {arg}")
        deduced[param] = arg
    return deduced


def instances(params, calls):
    found = set()
    for args in calls:
        deduced = deduce(params, args)
        found.add(tuple(sorted(deduced.items())))
    return found


def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo


def upper_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if x < a[mid]:
            hi = mid
        else:
            lo = mid + 1
    return lo


def remove_if(a, pred):
    end = 0
    for i in range(len(a)):
        if not pred(a[i]):
            a[end] = a[i]
            end += 1
    return end


def unique(a):
    if not a:
        return 0
    end = 0
    for i in range(1, len(a)):
        if a[i] != a[end]:
            end += 1
            a[end] = a[i]
    return end + 1


def erase_remove(a, pred):
    del a[remove_if(a, pred):]
`,
    },
    {
      id: "layout",
      title: "Memory layout",
      prompt: [
        "Model how data lies in memory, and how many 64-byte cache lines a loop fetches. A field is a `(name, size)` pair, its size 1, 2, 4 or 8 bytes, and each field is aligned to its own size, as on x86-64.",
        "`layout(fields)`: lay the fields out as a C++ compiler lays out a struct: each at the next offset that is a multiple of its size, and the whole struct padded to a multiple of its largest field. Return `(offsets, size)`, with the offsets in a dictionary.",
        "`best_order(fields)`: the field names in the order that pads least: largest fields first, and fields of the same size in their order.",
        "`aos_lines(n, fields, read)`: an array of `n` such structs begins at the start of a cache line, and a loop over all of them reads the fields named in `read`. Return how many distinct lines the loop fetches: a line is fetched if any byte the loop reads lies in it.",
        "`soa_lines(n, fields, read)`: the same records as a struct of arrays, each field in an array of its own, each array beginning at the start of a line. Return how many lines the same loop fetches.",
        "`stride_lines(n, size, step)`: a loop reads every `step`-th element, from the first, of an array of `n` elements of `size` bytes that begins at the start of a line. Return how many lines it fetches.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "layout.py",
        starterCode: `LINE = 64


def layout(fields):
    return {}, 0


def best_order(fields):
    return [name for name, _ in fields]


def aos_lines(n, fields, read):
    return 0


def soa_lines(n, fields, read):
    return 0


def stride_lines(n, size, step):
    return 0
`,
        tests: `PARTICLE = [("x", 4), ("y", 4), ("z", 4), ("alive", 1)]
SAMPLE = [("label", 1), ("weight", 8), ("count", 2)]


def test_layout():
    expect_equal(layout(SAMPLE), ({"label": 0, "weight": 8, "count": 16}, 24))
    expect_equal(layout(PARTICLE), ({"x": 0, "y": 4, "z": 8, "alive": 12}, 16))
    expect_equal(layout([("a", 1), ("b", 2), ("c", 1), ("d", 4)]), ({"a": 0, "b": 2, "c": 4, "d": 8}, 12))
    expect_equal(layout([("only", 1)]), ({"only": 0}, 1))


def test_best_order():
    expect_equal(best_order(SAMPLE), ["weight", "count", "label"])
    order = best_order([("a", 1), ("b", 2), ("c", 1), ("d", 4)])
    expect_equal(order, ["d", "b", "a", "c"])
    sizes = dict(SAMPLE)
    expect_equal(layout([(name, sizes[name]) for name in best_order(SAMPLE)])[1], 16)


def test_aos():
    expect_equal(aos_lines(1000, PARTICLE, ["x"]), 250)
    expect_equal(aos_lines(1000, PARTICLE, ["x", "y", "z", "alive"]), 250)
    expect_equal(aos_lines(8, SAMPLE, ["weight"]), 3)
    expect_equal(aos_lines(0, SAMPLE, ["weight"]), 0)


def test_soa():
    expect_equal(soa_lines(1000, PARTICLE, ["x"]), 63)
    expect_equal(soa_lines(1000, PARTICLE, ["x", "alive"]), 63 + 16)
    expect_equal(soa_lines(8, SAMPLE, ["weight"]), 1)


def test_soa_wins_for_one_field():
    for n in [64, 100, 1000]:
        expect_equal(soa_lines(n, PARTICLE, ["x"]) < aos_lines(n, PARTICLE, ["x"]), True)


def test_strides():
    expect_equal(stride_lines(1024, 4, 1), 64)
    expect_equal(stride_lines(1024, 4, 16), 64)
    expect_equal(stride_lines(1024, 4, 32), 32)
    expect_equal(stride_lines(1024, 8, 3), 128)
    expect_equal(stride_lines(10, 8, 100), 1)
`,
        concepts: ["cpp.contiguous", "cpp.aos-soa"],
      },
      solution: `LINE = 64


def layout(fields):
    offsets = {}
    at = 0
    for name, size in fields:
        at = (at + size - 1) // size * size
        offsets[name] = at
        at += size
    align = max((size for _, size in fields), default=1)
    return offsets, (at + align - 1) // align * align


def best_order(fields):
    return [name for name, _ in sorted(fields, key=lambda f: -f[1])]


def lines_of(start, length):
    return set(range(start // LINE, (start + length - 1) // LINE + 1))


def aos_lines(n, fields, read):
    offsets, size = layout(fields)
    sizes = dict(fields)
    touched = set()
    for i in range(n):
        for name in read:
            touched |= lines_of(i * size + offsets[name], sizes[name])
    return len(touched)


def soa_lines(n, fields, read):
    sizes = dict(fields)
    return sum(-(-n * sizes[name] // LINE) for name in read)


def stride_lines(n, size, step):
    return len({(i * size) // LINE for i in range(0, n, step)})
`,
    },
    {
      id: "optimiser",
      title: "Undefined behaviour and the optimiser",
      prompt: [
        "Model what C++20 says about arithmetic on a 32-bit `int`, as UndefinedBehaviorSanitizer reports it, and three things the optimiser does.",
        "Define an exception class `UndefinedBehaviour`. `ubsan(a, op, b)` works out `a op b` for two `int` values, `op` being one of `+`, `-`, `*`, `/`, `%`, `<<` and `>>`, and returns the result, or raises `UndefinedBehaviour` with the message UBSan prints after `runtime error:`, with the operands and operator filled in:",
        "- a sum, difference or product outside the range of `int`: `signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'`;\n- a division or remainder by zero: `division by zero`;\n- the smallest `int` divided by −1, or its remainder by −1: `division of -2147483648 by -1 cannot be represented in type 'int'`;\n- a shift by a negative amount: `shift exponent -1 is negative`; and by 32 or more: `shift exponent 32 is too large for 32-bit type 'int'`.",
        "Division truncates towards zero, and a remainder has the sign of `a`. In C++20 any other left shift is defined, keeping the low 32 bits as two's complement, even for a negative `a`, and a right shift of a negative number rounds down.",
        "`loop_split(n, lanes, unroll=1)`: a vectorised loop over `n` elements handles `lanes × unroll` of them in each iteration, and the rest one at a time after it. Return `(iterations, leftovers)`.",
        "`vector_sum(xs, lanes)`: add floats in the order a vectorised loop does once `-ffast-math` lets it reorder. Of the first `len(xs) - len(xs) % lanes` elements, element `i` is added into lane `i % lanes`, each lane starting at 0.0. Then the lanes are added together, from the first, starting from 0.0, and then the leftover elements, in order.",
        "`fold(expr)`: an expression is an `int`, a variable's name, which is a `str`, or a tuple `(op, left, right)`, `op` being `+`, `-` or `*`. Fold it as the optimiser does from `-O1` up: fold each side first; when both sides are numbers, work it out; otherwise use `x + 0 = 0 + x = x`, `x - 0 = x`, `x - x = 0` when `x` is a variable, `x * 1 = 1 * x = x` and `x * 0 = 0 * x = 0`, and leave anything else as it is.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "optimiser.py",
        starterCode: `class UndefinedBehaviour(Exception):
    pass


def ubsan(a, op, b):
    return eval(f"{a} {op} {b}")


def loop_split(n, lanes, unroll=1):
    return (0, n)


def vector_sum(xs, lanes):
    return sum(xs)


def fold(expr):
    return expr
`,
        tests: `def message(a, op, b):
    try:
        ubsan(a, op, b)
    except UndefinedBehaviour as e:
        return str(e)
    return None


def test_defined_arithmetic():
    expect_equal(ubsan(2_000_000_000, "+", 147_483_647), 2_147_483_647)
    expect_equal(ubsan(-7, "/", 2), -3)
    expect_equal(ubsan(-7, "%", 2), -1)
    expect_equal(ubsan(7, "%", -2), 1)
    expect_equal(ubsan(-2 ** 31, "/", 1), -2 ** 31)


def test_overflow():
    expect_equal(message(2 ** 31 - 1, "+", 1), "signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'")
    expect_equal(message(-2 ** 31, "-", 1), "signed integer overflow: -2147483648 - 1 cannot be represented in type 'int'")
    expect_equal(message(65536, "*", 65536), "signed integer overflow: 65536 * 65536 cannot be represented in type 'int'")
    expect_equal(message(-2, "*", 1073741825), "signed integer overflow: -2 * 1073741825 cannot be represented in type 'int'")


def test_division():
    expect_equal(message(7, "/", 0), "division by zero")
    expect_equal(message(7, "%", 0), "division by zero")
    expect_equal(message(-2 ** 31, "/", -1), "division of -2147483648 by -1 cannot be represented in type 'int'")
    expect_equal(message(-2 ** 31, "%", -1), "division of -2147483648 by -1 cannot be represented in type 'int'")


def test_shifts():
    expect_equal(message(1, "<<", 32), "shift exponent 32 is too large for 32-bit type 'int'")
    expect_equal(message(5, ">>", 40), "shift exponent 40 is too large for 32-bit type 'int'")
    expect_equal(message(1, "<<", -1), "shift exponent -1 is negative")
    expect_equal(ubsan(1, "<<", 31), -2 ** 31)
    expect_equal(ubsan(-3, "<<", 2), -12)
    expect_equal(ubsan(1 << 30, "<<", 2), 0)
    expect_equal(ubsan(-7, ">>", 1), -4)


def test_loop_split():
    expect_equal(loop_split(1003, 8), (125, 3))
    expect_equal(loop_split(1003, 8, 4), (31, 11))
    expect_equal(loop_split(5, 8), (0, 5))


def test_vector_sum_order():
    xs = [1e16, 1.0, -1e16, 1.0]
    sequential = 0.0
    for x in xs:
        sequential += x
    expect_equal(sequential, 1.0)
    expect_equal(vector_sum(xs, 2), 2.0)
    expect_equal(vector_sum(xs, 1), 1.0)
    expect_equal(vector_sum([1.0, 2.0, 3.0, 4.0, 5.0], 4), 15.0)
    expect_equal(vector_sum([1.0] * 10, 4), 10.0)


def test_vector_sum_leftovers():
    expect_equal(vector_sum([1e16, 1.0, -1e16, 1.0, 1.0], 4), 1.0 + 1.0)
    expect_equal(vector_sum([], 4), 0.0)
    expect_equal(vector_sum([2.5], 8), 2.5)


def test_fold():
    expect_equal(fold(("+", 2, ("*", 3, 4))), 14)
    expect_equal(fold(("*", "x", ("-", 5, 4))), "x")
    expect_equal(fold(("+", ("*", "x", 0), "y")), "y")
    expect_equal(fold(("-", "n", "n")), 0)
    expect_equal(fold(("+", "x", ("*", 2, "y"))), ("+", "x", ("*", 2, "y")))
    expect_equal(fold(("*", ("+", "a", 0), ("+", 1, 1))), ("*", "a", 2))
    expect_equal(fold(7), 7)
`,
        concepts: ["cpp.optimisation-levels", "cpp.vectorisation", "cpp.undefined-behaviour", "cpp.ub-sanitiser"],
      },
      solution: `LOW, HIGH = -(2 ** 31), 2 ** 31 - 1


class UndefinedBehaviour(Exception):
    pass


def ubsan(a, op, b):
    if op in "+-*":
        exact = a + b if op == "+" else a - b if op == "-" else a * b
        if not LOW <= exact <= HIGH:
            raise UndefinedBehaviour(f"signed integer overflow: {a} {op} {b} cannot be represented in type 'int'")
        return exact
    if op in ("/", "%"):
        if b == 0:
            raise UndefinedBehaviour("division by zero")
        if a == LOW and b == -1:
            raise UndefinedBehaviour(f"division of {a} by {b} cannot be represented in type 'int'")
        q = abs(a) // abs(b)
        if (a < 0) != (b < 0):
            q = -q
        return q if op == "/" else a - b * q
    if op in ("<<", ">>"):
        if b < 0:
            raise UndefinedBehaviour(f"shift exponent {b} is negative")
        if b >= 32:
            raise UndefinedBehaviour(f"shift exponent {b} is too large for 32-bit type 'int'")
        if op == ">>":
            return a >> b
        r = (a << b) & 0xFFFFFFFF
        return r - 2 ** 32 if r > HIGH else r
    raise ValueError(op)


def loop_split(n, lanes, unroll=1):
    step = lanes * unroll
    return n // step, n % step


def vector_sum(xs, lanes):
    main = len(xs) - len(xs) % lanes
    sums = [0.0] * lanes
    for i in range(main):
        sums[i % lanes] += xs[i]
    total = 0.0
    for s in sums:
        total += s
    for x in xs[main:]:
        total += x
    return total


def fold(expr):
    if not isinstance(expr, tuple):
        return expr
    op, left, right = expr[0], fold(expr[1]), fold(expr[2])
    if isinstance(left, int) and isinstance(right, int):
        return left + right if op == "+" else left - right if op == "-" else left * right
    if op == "+":
        if left == 0:
            return right
        if right == 0:
            return left
    if op == "-":
        if right == 0:
            return left
        if left == right and isinstance(left, str):
            return 0
    if op == "*":
        if left == 0 or right == 0:
            return 0
        if left == 1:
            return right
        if right == 1:
            return left
    return (op, left, right)
`,
    },
    {
      id: "builds",
      title: "Bindings and builds",
      prompt: [
        "Model both sides of the border between Python and C++, and the commands CMake writes to build a project.",
        "`Reading`: a `ctypes.Structure` laid out as the C struct `struct Reading { uint8_t sensor; double value; short count; };`, with the fields `sensor`, `value` and `count`, in that order. `pack(rows)` takes a list of `(sensor, value, count)` tuples and returns a ctypes array of `Reading`, the records side by side in one block, as a C function taking a `Reading*` expects them.",
        '`view(shape, strides, op)`: the shape and strides, as tuples, of a NumPy view, made without a copy, of an array with the given shape and strides. `op` is `"T"`, the transpose, which reverses both, or `("slice", axis, step)`, which takes every `step`-th element along `axis`, from the first.',
        '`flags(shape, strides, itemsize)`: the set of orders, `"C"` and `"F"`, in which the array is packed, that is, in which its strides are those of a packed array of that shape: in C order, the last axis fastest, or Fortran order, the first. A packed array of one dimension is both.',
        '`commands(targets, build_type)`: `targets` lists a project\'s targets in the order `CMakeLists.txt` declares them, each a dictionary with its `name`, its `sources`, and optionally its `includes`, from `target_include_directories`, and its `links`, from `target_link_libraries`, each a list of `(name, keyword)` pairs. Return the compile command of each source file, target by target, as a list: `["c++", "-I<directory>", ..., <flags>, "-c", <source>]`. The directories are the target\'s own `PUBLIC` and `PRIVATE` ones, then those passed on by each target it links, in order. A target passes on its own `PUBLIC` and `INTERFACE` directories, then whatever is passed on by each target it links `PUBLIC` or `INTERFACE`. Each directory appears once, where it is first met. The flags are the build type\'s: `Debug` gives `-g`, `Release` `-O3 -DNDEBUG`, `RelWithDebInfo` `-O2 -g -DNDEBUG`, `MinSizeRel` `-Os -DNDEBUG`, and `""` none.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "builds.py",
        starterCode: `import ctypes


class Reading(ctypes.Structure):
    _fields_ = []


def pack(rows):
    return []


def view(shape, strides, op):
    return shape, strides


def flags(shape, strides, itemsize):
    return set()


def commands(targets, build_type):
    return []
`,
        tests: `import ctypes


def test_reading_layout():
    expect_equal(ctypes.sizeof(Reading), 24)
    expect_equal((Reading.sensor.offset, Reading.value.offset, Reading.count.offset), (0, 8, 16))
    r = Reading(3, 2.5, -7)
    expect_equal((r.sensor, r.value, r.count), (3, 2.5, -7))


def test_pack():
    rows = [(1, 0.5, 10), (2, 1.5, 20), (3, 2.5, 30)]
    a = pack(rows)
    expect_equal(len(a), 3)
    expect_equal(ctypes.sizeof(a), 72)
    expect_equal([(x.sensor, x.value, x.count) for x in a], rows)
    raw = bytes(a)
    expect_equal((raw[24], raw[48]), (2, 3))


def test_views():
    expect_equal(view((3, 4), (32, 8), "T"), ((4, 3), (8, 32)))
    expect_equal(view((3, 4), (32, 8), ("slice", 1, 2)), ((3, 2), (32, 16)))
    expect_equal(view((5, 3), (12, 4), ("slice", 0, 2)), ((3, 3), (24, 4)))
    expect_equal(view((2, 3, 4), (48, 16, 4), "T"), ((4, 3, 2), (4, 16, 48)))


def test_flags():
    expect_equal(flags((3, 4), (32, 8), 8), {"C"})
    expect_equal(flags((4, 3), (8, 32), 8), {"F"})
    expect_equal(flags((6,), (4,), 4), {"C", "F"})
    expect_equal(flags((3, 2), (32, 16), 8), set())
    shape, strides = view((3, 4), (32, 8), "T")
    expect_equal(flags(shape, strides, 8), {"F"})


PROJECT = [
    {"name": "tensor", "sources": ["tensor/tensor.cpp"], "includes": [("tensor", "PUBLIC")]},
    {"name": "ops", "sources": ["ops/ops.cpp", "ops/fused.cpp"], "includes": [("ops", "PUBLIC"), ("ops/detail", "PRIVATE")], "links": [("tensor", "PUBLIC")]},
    {"name": "maths", "sources": [], "includes": [("maths", "INTERFACE")]},
    {"name": "train", "sources": ["train.cpp"], "links": [("ops", "PRIVATE"), ("maths", "PRIVATE")]},
]


def test_commands_release():
    expect_equal(commands(PROJECT, "Release"), [
        ["c++", "-Itensor", "-O3", "-DNDEBUG", "-c", "tensor/tensor.cpp"],
        ["c++", "-Iops", "-Iops/detail", "-Itensor", "-O3", "-DNDEBUG", "-c", "ops/ops.cpp"],
        ["c++", "-Iops", "-Iops/detail", "-Itensor", "-O3", "-DNDEBUG", "-c", "ops/fused.cpp"],
        ["c++", "-Iops", "-Itensor", "-Imaths", "-O3", "-DNDEBUG", "-c", "train.cpp"],
    ])


def test_commands_debug_and_private():
    project = [dict(t) for t in PROJECT]
    project[1]["links"] = [("tensor", "PRIVATE")]
    last = commands(project, "Debug")[-1]
    expect_equal(last, ["c++", "-Iops", "-Imaths", "-g", "-c", "train.cpp"])
    expect_equal(commands(project, "")[0], ["c++", "-Itensor", "-c", "tensor/tensor.cpp"])
`,
        concepts: ["cpp.ctypes", "cpp.pybind11", "cpp.cmake", "cpp.build-flags"],
      },
      solution: `import ctypes


class Reading(ctypes.Structure):
    _fields_ = [
        ("sensor", ctypes.c_uint8),
        ("value", ctypes.c_double),
        ("count", ctypes.c_short),
    ]


def pack(rows):
    return (Reading * len(rows))(*rows)


def view(shape, strides, op):
    if op == "T":
        return tuple(reversed(shape)), tuple(reversed(strides))
    _, axis, step = op
    shape, strides = list(shape), list(strides)
    shape[axis] = -(-shape[axis] // step)
    strides[axis] *= step
    return tuple(shape), tuple(strides)


def packed(shape, itemsize, order):
    dims = list(shape) if order == "F" else list(reversed(shape))
    strides, step = [], itemsize
    for n in dims:
        strides.append(step)
        step *= n
    return tuple(strides) if order == "F" else tuple(reversed(strides))


def flags(shape, strides, itemsize):
    return {order for order in ("C", "F") if packed(shape, itemsize, order) == tuple(strides)}


TYPES = {
    "": [],
    "Debug": ["-g"],
    "Release": ["-O3", "-DNDEBUG"],
    "RelWithDebInfo": ["-O2", "-g", "-DNDEBUG"],
    "MinSizeRel": ["-Os", "-DNDEBUG"],
}


def commands(targets, build_type):
    by_name = {t["name"]: t for t in targets}

    def usage(name):
        t = by_name[name]
        dirs = [d for d, kw in t.get("includes", []) if kw != "PRIVATE"]
        for linked, kw in t.get("links", []):
            if kw != "PRIVATE":
                dirs += usage(linked)
        return dirs

    result = []
    for t in targets:
        dirs = [d for d, kw in t.get("includes", []) if kw != "INTERFACE"]
        for linked, _ in t.get("links", []):
            dirs += usage(linked)
        unique = []
        for d in dirs:
            if d not in unique:
                unique.append(d)
        for source in t["sources"]:
            result.append(["c++", *[f"-I{d}" for d in unique], *TYPES[build_type], "-c", source])
    return result
`,
    },
  ],
};

import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Binding C++ to Python, each served as written. */
export const questions = [
  // ctypes.
  written({
    id: "ct-restype",
    concept: "cpp.ctypes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ct-calls",
    prompt: "Unless `restype` is set, what C type does ctypes assume a foreign function returns?",
    question: { kind: "word" },
    key: { kind: "word", expected: "int", accept: ["c_int", "ctypes.c_int"] },
    wrong: ["double", "void", "c_char_p"],
    explanation:
      "ctypes assumes int, so a function returning a double or a pointer must have restype set, or its result is read from the wrong register, or cut to 32 bits.",
    hints: ["It is the commonest C type of all.", "That default is why restype matters for a double."],
  }),
  written({
    id: "ct-extern-c",
    concept: "cpp.ctypes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ct-calls",
    prompt:
      'A C++ function is declared `extern "C"` so that ctypes can find it in a shared library by its plain name. What does `extern "C"` turn off?',
    question: { kind: "word" },
    key: { kind: "word", expected: "name mangling", accept: ["mangling", "mangling of the name"] },
    wrong: ["inlining", "optimisation", "exceptions"],
    explanation:
      "C++ mangles each function's symbol to encode its parameter types, so that overloads can coexist: dot becomes something like _Z3dotPKdS0_i. extern \"C\" gives it C's plain symbol, dot.",
    hints: ["What does nm show for a C++ function's symbol?", "The name is changed to encode its types."],
  }),
  written({
    id: "ct-shared",
    concept: "cpp.ctypes",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ct-calls",
    prompt:
      "`g++ -O3 ____ fast.cpp -o libfast.so`. Which two flags go in the gap, to build a shared library ctypes can load?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-shared -fPIC", accept: ["-fPIC -shared", "-shared -fpic", "-fpic -shared"] },
    wrong: ["-c -fPIC", "-static -O3", "-g -Wall"],
    explanation:
      "-shared makes a shared library rather than a program, and -fPIC makes position-independent code, which runs wherever the library is loaded in memory.",
    hints: ["One flag says what kind of file to make.", "The other lets the code run at any address."],
  }),
  written({
    id: "ct-byref",
    concept: "cpp.ctypes",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ct-layout",
    prompt:
      "`void halve(double* x)` changes the double its argument points to. Given `x = ctypes.c_double(9.0)`, which ctypes function wraps `x` in the call `lib.halve(____(x))` so the change is seen in `x.value`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "byref", accept: ["ctypes.byref", "pointer", "ctypes.pointer"] },
    wrong: ["cast", "sizeof", "c_char_p"],
    explanation:
      "byref(x) passes a pointer to x's own memory, so halve writes into it and x.value becomes 4.5. Passing x.value would pass a copy of the number.",
    hints: ["The C side needs an address.", "It passes x by reference."],
  }),
  written({
    id: "ct-strlen",
    concept: "cpp.ctypes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-calls",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'import ctypes\n\nlibc = ctypes.CDLL(None)\nlibc.strlen.argtypes = [ctypes.c_char_p]\nlibc.strlen.restype = ctypes.c_size_t\n\nprint(libc.strlen(b"tensor"), libc.abs(-7) + 1)\n',
    },
    key: { kind: "output", expected: "6 8" },
    wrong: ["7 8", "6 -6", "6 6"],
    explanation:
      "libc's strlen counts the bytes before the terminating zero: six for tensor. abs(-7) is 7, returned as an int, so adding 1 gives 8.",
    hints: ["strlen does not count the zero at the end.", "abs returns a Python int here."],
  }),
  written({
    id: "ct-struct",
    concept: "cpp.ctypes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ct-layout",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'import ctypes\n\n\nclass Sample(ctypes.Structure):\n    _fields_ = [("label", ctypes.c_char), ("weight", ctypes.c_double), ("count", ctypes.c_int)]\n\n\nprint(ctypes.sizeof(Sample), Sample.weight.offset, Sample.count.offset)\n',
    },
    key: { kind: "output", expected: "24 8 16" },
    wrong: ["13 1 9", "16 8 12", "24 1 9"],
    explanation:
      "ctypes lays out a Structure as C would: label at 0, then 7 bytes of padding so weight, a double, sits at 8; count follows at 16, and 4 more bytes round the size up to a multiple of 8: 24.",
    hints: ["A double must sit at a multiple of 8.", "The whole struct is a multiple of its largest field."],
  }),
  written({
    id: "ct-zero-byte",
    concept: "cpp.ctypes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 55,
    slot: "ct-calls",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'import ctypes\n\nlibc = ctypes.CDLL(None)\nlibc.strlen.argtypes = [ctypes.c_char_p]\nlibc.strlen.restype = ctypes.c_size_t\n\ndata = b"key\\0value"\nbuf = ctypes.create_string_buffer(data, 12)\nprint(len(data), libc.strlen(data), len(buf), buf.value)\n',
    },
    key: { kind: "output", expected: "9 3 12 b'key'" },
    explanation:
      "The bytes object holds 9 bytes, a zero among them. A C string ends at its first zero byte, so strlen counts 3, and buf.value, which reads the buffer as a C string, is b'key'. The buffer itself was made 12 bytes long.",
    hints: ["Where does a C string end?", "len counts every byte; strlen stops early."],
  }),
  written({
    id: "ct-qsort",
    concept: "cpp.ctypes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ct-layout",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: "import ctypes\n\nlibc = ctypes.CDLL(None)\nCompare = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_int), ctypes.POINTER(ctypes.c_int))\nlibc.qsort.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_size_t, Compare]\nlibc.qsort.restype = None\n\n\ndef by_last_digit(a, b):\n    return a[0] % 10 - b[0] % 10\n\n\nvalues = (ctypes.c_int * 5)(42, 17, 93, 8, 61)\nlibc.qsort(values, len(values), ctypes.sizeof(ctypes.c_int), Compare(by_last_digit))\nprint(list(values), ctypes.sizeof(values))\n",
    },
    key: { kind: "output", expected: "[61, 42, 93, 17, 8] 20" },
    explanation:
      "qsort calls the Python comparison through a C function pointer for each pair, and it orders by last digit: 1, 2, 3, 7, 8, giving 61, 42, 93, 17, 8. The array is five 4-byte ints in one block: 20 bytes.",
    hints: ["The comparison looks only at the last digit.", "sizeof gives the whole array's bytes."],
  }),
  written({
    id: "ct-sort-model",
    concept: "cpp.ctypes",
    mode: "reasoning",
    difficulty: 1,
    slot: "ct-layout",
    prompt: [
      "Use C's own `qsort`, from `ctypes.CDLL(None)`, to sort numbers. Write `c_sorted(values, descending=False)`, which copies a list of ints into a ctypes array of `c_int`, sorts it in place with `qsort` and a comparison written in Python and wrapped with `CFUNCTYPE`, and returns the result as a new list.",
      "Declare `qsort`'s `argtypes` and `restype` before calling it. Do not call Python's `sorted` or `list.sort`.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "csort.py",
      starterCode:
        "import ctypes\n\nlibc = ctypes.CDLL(None)\n\n\ndef c_sorted(values, descending=False):\n    return list(values)\n",
      tests: `def test_ascending():
    expect_equal(c_sorted([5, 1, 4, 2, 3]), [1, 2, 3, 4, 5])


def test_descending():
    expect_equal(c_sorted([5, 1, 4, 2, 3], descending=True), [5, 4, 3, 2, 1])


def test_negatives_and_repeats():
    expect_equal(c_sorted([3, -2, 3, 0, -7]), [-7, -2, 0, 3, 3])


def test_empty_and_one():
    expect_equal(c_sorted([]), [])
    expect_equal(c_sorted([9]), [9])


def test_leaves_the_list_alone():
    xs = [2, 1]
    c_sorted(xs)
    expect_equal(xs, [2, 1])
`,
    },
    solution: `import ctypes

libc = ctypes.CDLL(None)
Compare = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_int), ctypes.POINTER(ctypes.c_int))
libc.qsort.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_size_t, Compare]
libc.qsort.restype = None


def c_sorted(values, descending=False):
    sign = -1 if descending else 1

    def compare(a, b):
        return sign * ((a[0] > b[0]) - (a[0] < b[0]))

    array = (ctypes.c_int * len(values))(*values)
    libc.qsort(array, len(array), ctypes.sizeof(ctypes.c_int), Compare(compare))
    return list(array)
`,
    hints: [
      "(ctypes.c_int * n)(*values) makes the array.",
      "The comparison receives two pointers to c_int; a[0] reads the value.",
      "Return negative, zero or positive, as C expects; flip the sign for descending.",
    ],
  }),
  written({
    id: "ct-struct-model",
    concept: "cpp.ctypes",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ct-layout",
    prompt:
      "A C library takes an array of `struct Pixel { uint8_t r, g, b; float alpha; };`. Define `Pixel` as a `ctypes.Structure` with fields `r`, `g` and `b` of `ctypes.c_uint8` and `alpha` of `ctypes.c_float`, in that order, and write `pack(pixels)`, which turns a list of `(r, g, b, alpha)` tuples into a ctypes array of `Pixel`, ready to pass to C.",
    question: {
      kind: "code",
      fileName: "pixels.py",
      starterCode:
        "import ctypes\n\n\nclass Pixel(ctypes.Structure):\n    _fields_ = []\n\n\ndef pack(pixels):\n    return None\n",
      tests: `def test_layout_matches_c():
    expect_equal(ctypes.sizeof(Pixel), 8)
    expect_equal(Pixel.alpha.offset, 4)


def test_pack():
    arr = pack([(255, 0, 10, 0.5), (1, 2, 3, 1.0)])
    expect_equal(len(arr), 2)
    expect_equal((arr[0].r, arr[0].g, arr[0].b, arr[0].alpha), (255, 0, 10, 0.5))
    expect_equal(arr[1].b, 3)
    expect_equal(ctypes.sizeof(arr), 16)


def test_empty():
    expect_equal(len(pack([])), 0)
`,
    },
    solution: `import ctypes


class Pixel(ctypes.Structure):
    _fields_ = [
        ("r", ctypes.c_uint8),
        ("g", ctypes.c_uint8),
        ("b", ctypes.c_uint8),
        ("alpha", ctypes.c_float),
    ]


def pack(pixels):
    return (Pixel * len(pixels))(*[Pixel(*p) for p in pixels])
`,
    hints: [
      "_fields_ is a list of (name, type) pairs.",
      "Pixel * n is the type of an array of n Pixels.",
      "Pixel(r, g, b, alpha) sets the fields in order.",
    ],
  }),

  // pybind11 and NumPy buffers.
  written({
    id: "pb-module",
    concept: "cpp.pybind11",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pb-module",
    prompt: "Which pybind11 macro defines the module that Python's `import` loads, as in `____(fast, m) { ... }`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "PYBIND11_MODULE" },
    wrong: ["PYBIND11_EMBEDDED_MODULE", "PyMODINIT_FUNC", "PYBIND11_EXPORT"],
    explanation:
      "PYBIND11_MODULE(fast, m) writes the entry point Python looks for when it imports fast, and hands the body a module object m to add functions and classes to.",
    hints: ["It names a module.", "It begins with the library's name in capitals."],
  }),
  written({
    id: "pb-copy",
    concept: "cpp.pybind11",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pb-module",
    prompt:
      "A function bound with pybind11 takes `const std::vector<double>&`. It is called with a Python list of a million floats. What happens to the floats on the way in?",
    question: { kind: "word" },
    key: { kind: "word", expected: "they are copied", accept: ["copied", "copies", "copied one by one", "a copy"] },
    wrong: ["they are shared", "they are moved", "they are viewed"],
    explanation:
      "A list is a Python object holding Python floats, so pybind11 builds a new std::vector and converts each float into it: a million conversions every call. A NumPy array passed as py::array_t is not copied.",
    hints: ["Is a Python list laid out like a std::vector?", "Each element must be converted."],
  }),
  written({
    id: "pb-array-t",
    concept: "cpp.pybind11",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pb-buffers",
    prompt: "Which pybind11 parameter type receives a NumPy array of float64 without copying it?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "py::array_t<double>",
      accept: ["array_t<double>", "py::array_t", "pybind11::array_t<double>"],
    },
    wrong: ["std::vector<double>", "py::list", "std::array<double, N>"],
    explanation:
      "py::array_t<double> wraps the array's own buffer: request() gives its pointer, shape and strides, and C++ reads the numbers in place. A std::vector would be a copy.",
    hints: ["It is a template named after arrays.", "Its argument is the element type."],
  }),
  written({
    id: "pb-exception",
    concept: "cpp.pybind11",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "pb-module",
    prompt: "A function bound with pybind11 throws `std::out_of_range`. Which Python exception does the caller see?",
    question: { kind: "word" },
    key: { kind: "word", expected: "IndexError" },
    wrong: ["RuntimeError", "ValueError", "KeyError"],
    explanation:
      "pybind11 translates the standard exceptions: std::out_of_range becomes IndexError, std::invalid_argument ValueError, and other std::exception types RuntimeError.",
    hints: ["Out of range of what?", "Python raises it for a list index too large."],
  }),
  written({
    id: "pb-gil",
    concept: "cpp.pybind11",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "pb-buffers",
    prompt:
      "A bound C++ function runs a loop for several seconds and touches no Python objects. Which pybind11 guard, made at the start of the loop, lets other Python threads run meanwhile?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "py::gil_scoped_release",
      accept: ["gil_scoped_release", "pybind11::gil_scoped_release"],
    },
    wrong: ["py::gil_scoped_acquire", "std::lock_guard", "py::keep_alive"],
    explanation:
      "py::gil_scoped_release releases the global interpreter lock for its lifetime, RAII-style, and takes it back when it goes out of scope. gil_scoped_acquire does the opposite.",
    hints: ["The GIL must be released, not acquired.", "It is a guard object, freed at the end of its scope."],
  }),
  written({
    id: "pb-c-style",
    concept: "cpp.pybind11",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "pb-buffers",
    prompt:
      "C++ code assumes packed rows, so it must never receive a view such as `a.T`. Which flag in `py::array_t<double, ____ | py::array::forcecast>` makes pybind11 hand it a packed C-ordered copy whenever the array is not already one?",
    question: { kind: "word" },
    key: { kind: "word", expected: "py::array::c_style", accept: ["c_style", "array::c_style"] },
    wrong: ["py::array::f_style", "py::array::forcecast", "py::return_value_policy::copy"],
    explanation:
      "py::array::c_style demands C-contiguous data, so a transposed or sliced view is copied into packed rows first, and a packed array is passed as it is. f_style would demand Fortran order.",
    hints: ["C order is row-major.", "forcecast converts the dtype, not the layout."],
  }),
  written({
    id: "pb-memoryview",
    concept: "cpp.pybind11",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "pb-buffers",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'from array import array\n\nm = memoryview(array("i", range(12))).cast("B").cast("i", (3, 4))\nprint(m.shape, m.strides, m.itemsize, m.format)\n',
    },
    key: { kind: "output", expected: "(3, 4) (16, 4) 4 i" },
    wrong: ["(3, 4) (4, 16) 4 i", "(3, 4) (4, 1) 4 i", "(4, 3) (12, 4) 4 i"],
    explanation:
      "The buffer is twelve 4-byte ints seen as 3 rows of 4, in C order: one step along a row is 4 bytes, one step down a column is a whole row, 16 bytes.",
    hints: ["Strides are in bytes, first axis first.", "How many bytes is a row of four ints?"],
  }),
  written({
    id: "pb-element",
    concept: "cpp.pybind11",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pb-buffers",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'from array import array\n\nm = memoryview(array("d", range(15))).cast("B").cast("d", (3, 5))\nprint(m[2, 1], m.strides, m.nbytes)\n',
    },
    key: { kind: "output", expected: "11.0 (40, 8) 120" },
    explanation:
      "The 15 doubles, 0.0 to 14.0, are seen as 3 rows of 5. Element [2, 1] starts 2 × 40 + 1 × 8 = 88 bytes in, the 11th double: 11.0. The block is 15 × 8 = 120 bytes.",
    hints: ["A row is 5 doubles of 8 bytes.", "The value is its place in the block."],
  }),
  written({
    id: "pb-strides-model",
    concept: "cpp.pybind11",
    mode: "reasoning",
    difficulty: 1,
    slot: "pb-buffers",
    prompt: [
      "Model NumPy's strides. Write `c_strides(shape, itemsize)` and `f_strides(shape, itemsize)`, which return the strides, as a tuple, of a packed array of that shape in C order (last axis fastest) and in Fortran order (first axis fastest); and `offset(strides, index)`, the byte at which the element at `index` starts.",
      "Shapes and indices are tuples of any length.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "strides.py",
      starterCode:
        "def c_strides(shape, itemsize):\n    return ()\n\n\ndef f_strides(shape, itemsize):\n    return ()\n\n\ndef offset(strides, index):\n    return 0\n",
      tests: `def test_c_order():
    expect_equal(c_strides((3, 4), 8), (32, 8))
    expect_equal(c_strides((2, 3, 4), 4), (48, 16, 4))


def test_fortran_order():
    expect_equal(f_strides((3, 4), 8), (8, 24))
    expect_equal(f_strides((2, 3, 4), 4), (4, 8, 24))


def test_offset():
    expect_equal(offset((32, 8), (2, 1)), 72)
    expect_equal(offset((8, 24), (2, 1)), 40)
    expect_equal(offset((48, 16, 4), (1, 2, 3)), 92)


def test_one_dimension():
    expect_equal(c_strides((5,), 2), (2,))
    expect_equal(f_strides((5,), 2), (2,))
    expect_equal(offset((2,), (4,)), 8)
`,
    },
    solution: `def c_strides(shape, itemsize):
    strides = []
    step = itemsize
    for n in reversed(shape):
        strides.append(step)
        step *= n
    return tuple(reversed(strides))


def f_strides(shape, itemsize):
    strides = []
    step = itemsize
    for n in shape:
        strides.append(step)
        step *= n
    return tuple(strides)


def offset(strides, index):
    return sum(s * i for s, i in zip(strides, index))
`,
    hints: [
      "The fastest axis steps by one item.",
      "Each slower axis steps over a whole run of the faster ones.",
      "The offset adds stride times index along every axis.",
    ],
  }),
  written({
    id: "pb-transpose",
    concept: "cpp.pybind11",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pb-buffers",
    prompt:
      "`a = np.zeros((5, 3), dtype=np.int32)` is in C order. `b = a.T[:, 1:]`. What is `b.strides`? Write it as Python prints a tuple.",
    question: { kind: "word" },
    key: { kind: "word", expected: "(4, 12)", accept: ["(4,12)", "4, 12", "4 12"] },
    check: "str(tuple(reversed((3 * 4, 4))))",
    explanation:
      "a's strides are (12, 4): a row is 3 ints of 4 bytes. a.T swaps them to (4, 12), and slicing off the first column of the transpose changes where it starts and its shape, (3, 4), not its strides.",
    hints: ["Work out a's strides first.", "A transpose reverses the strides; a slice with step 1 keeps them."],
  }),
];

import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cpp-bindings",
  title: "Binding C++ to Python",
  dek: "Nobody trains a model in C++ alone: the loops run in C++ and the experiments in Python. Learn the two ways across the border, ctypes, which calls a compiled library from Python with nothing to build, and pybind11, which wraps C++ functions and classes as a Python module, and how a NumPy array crosses it without a single number being copied.",
  minutes: 50,
  teaches: [
    {
      id: "cpp.ctypes",
      title:
        'Calling C from Python with ctypes: building a shared library with -shared and -fPIC; extern "C", which keeps a C++ function\'s name unmangled so ctypes can find it; CDLL, which loads a library; declaring argtypes and restype, since ctypes otherwise assumes int; the C types c_int, c_double, c_char_p and c_size_t, arrays such as (c_int * 5), Structure with its _fields_ laid out as C lays a struct, and byref for a pointer to a value; C strings ending at the first zero byte; callbacks with CFUNCTYPE, as qsort needs; and why a wrong declaration crashes the process instead of raising an exception',
    },
    {
      id: "cpp.pybind11",
      title:
        "Wrapping C++ with pybind11, and NumPy buffers: PYBIND11_MODULE and m.def, with named and default arguments; py::class_ with py::init and methods; automatic conversion of numbers, strings and containers, where a std::vector is a copy of a list; C++ exceptions raised as Python ones; the buffer protocol, which describes memory by pointer, format, shape and strides; py::array_t, which takes a NumPy array without copying, and request() for its buffer_info; C and Fortran order, views such as a transpose with no copy, and c_style to insist on packed rows; and releasing the GIL with py::gil_scoped_release during long C++ work",
    },
  ],
  requires: ["cpp.std-types", "cpp.templates", "cpp.raii", "cpp.contiguous"],
  revisits: [
    "sys.linking",
    "sys.structs",
    "sys.alignment",
    "sys.pointers",
    "py.modules-packages",
    "cpp.vectorisation",
    "cpp.undefined-behaviour",
  ],
  links: [
    {
      type: "applies",
      from: "sys.linking",
      to: "cpp.ctypes",
      note: "The ctypes module loads a shared library at run time, as the dynamic linker does at start-up, and finds each function by its symbol, which is why a C++ name must not be mangled.",
    },
    {
      type: "applies",
      from: "cpp.contiguous",
      to: "cpp.pybind11",
      note: "A NumPy array is one contiguous block with strides, so C++ can loop over its numbers in place, at full speed, once it has the pointer.",
    },
    {
      type: "contrasts",
      from: "cpp.ctypes",
      to: "cpp.pybind11",
      note: "With ctypes nothing is compiled for Python, but every declaration you write is trusted; pybind11 needs a build, and in return checks and converts every argument itself.",
    },
  ],
  tries: [
    {
      id: "cb-try-libc",
      fileName: "libc.py",
      code: 'import ctypes\n\nlibc = ctypes.CDLL(None)\nlibc.strlen.argtypes = [ctypes.c_char_p]\nlibc.strlen.restype = ctypes.c_size_t\n\nprint(libc.strlen(b"frontier"))\nprint(libc.abs(-42))\n\nbuf = ctypes.create_string_buffer(b"model", 10)\nprint(len(buf), buf.value, libc.strlen(buf))\n',
    },
  ],
});

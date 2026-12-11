import { Answer, Check, Definition, Gap, Interactive, Next, Picture, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Strides } from "@/components/viz/lazy";

/** C and C++ for performance, lesson 8: calling C from Python with ctypes, then pybind11 and NumPy buffers. */
export default function Body() {
  return (
    <>
      <p>
        Everything so far made C++ fast. This lesson makes it useful from Python, where experiments, data loading and
        plotting live. The pattern is everywhere in machine learning: a thin Python layer that people use, over C++ that
        does the work. Crossing between them costs something every time, so the art is to cross rarely and carry a lot.
      </p>

      <h2 className="text-h4">ctypes</h2>
      <Definition term="A shared library for ctypes">
        <p>
          <Code>ctypes</Code>, in Python&rsquo;s standard library, loads a shared library and calls its functions, with
          nothing to compile on the Python side. The library is built with <Code>-shared</Code>, to make a{" "}
          <Code>.so</Code>, and <Code>-fPIC</Code>, so its code runs wherever it is loaded. A C++ function must be
          declared <Code>extern &quot;C&quot;</Code>: otherwise its symbol is mangled, as <Code>nm</Code> showed in
          Compiling and linking, to something like <Code>_Z3dotPKdS0_i</Code>, and ctypes cannot find it by name.
        </p>
      </Definition>
      <CodeBlock label="In C++">{`// fast.cpp, built with: g++ -O3 -shared -fPIC fast.cpp -o libfast.so
extern "C" double dot(const double* a, const double* b, int n) {
    double s = 0;
    for (int i = 0; i < n; ++i) s += a[i] * b[i];
    return s;
}`}</CodeBlock>
      <CodeBlock label="fast.py">{`import ctypes

lib = ctypes.CDLL("./libfast.so")
lib.dot.argtypes = [ctypes.POINTER(ctypes.c_double), ctypes.POINTER(ctypes.c_double), ctypes.c_int]
lib.dot.restype = ctypes.c_double

Doubles = ctypes.c_double * 3
print(lib.dot(Doubles(1, 2, 3), Doubles(4, 5, 6), 3))   # 32.0`}</CodeBlock>
      <Principle name="Declare every type">
        <p>
          ctypes cannot read a C header, so it knows a function&rsquo;s types only from what you tell it. Unless told,
          it passes Python ints as C <Code>int</Code>s and assumes the result is an <Code>int</Code>, so a function
          returning a <Code>double</Code> without <Code>restype = c_double</Code> gives nonsense, read from the wrong
          register. Set <Code>argtypes</Code> and <Code>restype</Code> for every function. A wrong declaration is
          undefined behaviour in the C code: the process crashes or quietly computes garbage, with no Python exception
          to catch.
        </p>
      </Principle>
      <Definition term="C data in ctypes">
        <p>
          <Code>c_int</Code>, <Code>c_double</Code> and <Code>c_size_t</Code> are C&rsquo;s numbers;{" "}
          <Code>c_char_p</Code> is a <Code>const char*</Code>, given a <Code>bytes</Code> object, and a C string ends at
          its first zero byte. <Code>(c_int * 5)(5, 1, 4, 2, 3)</Code> is an array of five ints in one block, and passes
          as a pointer to its first. A class deriving from <Code>Structure</Code> lists its <Code>_fields_</Code>, and
          ctypes lays them out with the padding a C compiler would. <Code>byref(x)</Code> passes a pointer to{" "}
          <Code>x</Code>, so the C side can change it, and <Code>create_string_buffer(n)</Code> makes writable bytes. A
          Python function becomes a C function pointer with <Code>CFUNCTYPE</Code>, as a comparison for C&rsquo;s{" "}
          <Code>qsort</Code> must be.
        </p>
      </Definition>
      <TryIt id="cb-try-libc">
        <p>
          Run it. <Code>CDLL(None)</Code> opens the C library the Python interpreter itself uses, so its{" "}
          <Code>strlen</Code> and <Code>abs</Code> are there to call. The buffer holds 10 bytes, but <Code>strlen</Code>{" "}
          stops at the first zero byte, after five.
        </p>
      </TryIt>
      <Slot id="ct-calls" />

      <Gap>
        <p>
          Each call through ctypes costs a microsecond or so of converting and checking, a thousand times the cost of
          the addition inside it. Calling a C function once per element of a million-element list is slower than plain
          Python. Pass the whole array once and loop in C.
        </p>
      </Gap>
      <Check>
        <p>
          A C++ library exports <Code>double mean(const double* x, int n)</Code> without{" "}
          <Code>extern &quot;C&quot;</Code>. What happens at <Code>lib.mean</Code> in Python?
        </p>
        <Answer>
          <p>
            An <Code>AttributeError</Code>: the library&rsquo;s symbol is the mangled name, such as{" "}
            <Code>_Z4meanPKdi</Code>, so there is no symbol called <Code>mean</Code> for ctypes to find.
          </p>
        </Answer>
      </Check>
      <Slot id="ct-layout" />

      <h2 className="text-h4">pybind11 and NumPy</h2>
      <Definition term="pybind11">
        <p>
          <em>pybind11</em> is a header-only C++ library that writes the glue for you. A module is defined with{" "}
          <Code>PYBIND11_MODULE(name, m)</Code>, functions are added with <Code>m.def</Code>, and classes with{" "}
          <Code>py::class_</Code>. Arguments are converted and checked in both directions: Python ints and floats to C++
          numbers, <Code>str</Code> to <Code>std::string</Code>, lists to <Code>std::vector</Code>, and C++ exceptions
          to Python ones, a <Code>std::out_of_range</Code> to <Code>IndexError</Code> and a{" "}
          <Code>std::invalid_argument</Code> to <Code>ValueError</Code>. A wrong argument raises a{" "}
          <Code>TypeError</Code> instead of crashing.
        </p>
      </Definition>
      <CodeBlock label="In C++">{`#include <pybind11/pybind11.h>
#include <pybind11/stl.h>
namespace py = pybind11;

double scale(double x, double by) { return x * by; }

struct Counter {
    int n = 0;
    void add(int k) { n += k; }
};

PYBIND11_MODULE(fast, m) {
    m.def("scale", &scale, py::arg("x"), py::arg("by") = 2.0);
    py::class_<Counter>(m, "Counter")
        .def(py::init<>())
        .def("add", &Counter::add)
        .def_readonly("n", &Counter::n);
}`}</CodeBlock>
      <p>
        Built as a module, <Code>import fast</Code> then gives <Code>fast.scale(3.0)</Code>, which is 6.0, and a{" "}
        <Code>fast.Counter()</Code> with an <Code>add</Code> method and a read-only <Code>n</Code>.
      </p>
      <Gap>
        <p>
          Converting a list to a <Code>std::vector&lt;double&gt;</Code> copies every element, one Python float at a
          time. For a big array that copy can cost more than the C++ work, every call. Large data should arrive as a
          NumPy array, which is not converted at all.
        </p>
      </Gap>
      <Slot id="pb-module" />

      <Definition term="The buffer protocol">
        <p>
          A NumPy array is a block of memory and a description of it: a pointer, the format of each element, its size in
          bytes, the <em>shape</em>, and the <em>strides</em>, the bytes to step for one more along each axis. The
          element at <Code>[i, j]</Code> starts <Code>i * strides[0] + j * strides[1]</Code> bytes into the block. In C
          order, rows are packed, so a 3 by 4 array of 8-byte floats has strides <Code>(32, 8)</Code>; in Fortran order
          columns are packed. Python&rsquo;s buffer protocol hands this description from one library to another, so{" "}
          <Code>memoryview</Code>, NumPy, PyTorch and C++ can all look at the same bytes.
        </p>
      </Definition>
      <Interactive name="Strides">
        <p className="text-body text-ink-secondary">
          Choose a shape, a dtype, an order and a view. See where each element of the view sits in the one block of
          memory, the strides that say so, and whether the view is still contiguous.
        </p>
        <Strides />
      </Interactive>
      <Principle name="Arrays without copies">
        <p>
          A parameter of type <Code>py::array_t&lt;double&gt;</Code> receives a NumPy array as it is, with no copy, and{" "}
          <Code>a.request()</Code> gives its <Code>buffer_info</Code>: <Code>ptr</Code>, <Code>itemsize</Code>,{" "}
          <Code>format</Code>, <Code>ndim</Code>, <Code>shape</Code> and <Code>strides</Code>. A transpose or a slice
          such as <Code>a[:, ::2]</Code> is a view with other strides, so C++ code that assumes packed rows reads the
          wrong numbers. Either honour the strides, or ask for{" "}
          <Code>py::array_t&lt;double, py::array::c_style | py::array::forcecast&gt;</Code>, which makes pybind11 hand
          over a packed copy only when the array is not already one. For a long loop, release the GIL with{" "}
          <Code>py::gil_scoped_release</Code>, so other Python threads run meanwhile; no Python object may be touched
          until it is taken back.
        </p>
      </Principle>
      <Picture>
        <p>
          ctypes is phoning a foreign office with a phrasebook: quick to start, and every word is your responsibility.
          pybind11 is hiring an interpreter, who costs a build but checks everything said. A NumPy array is a parcel
          handed through the window unopened.
        </p>
      </Picture>
      <Check>
        <p>
          <Code>a</Code> is a C-ordered float64 NumPy array of shape <Code>(4, 6)</Code>. What are the strides of{" "}
          <Code>a.T</Code>, and is it C-contiguous?
        </p>
        <Answer>
          <p>
            <Code>a</Code> has strides <Code>(48, 8)</Code>, so <Code>a.T</Code>, of shape <Code>(6, 4)</Code>, has{" "}
            <Code>(8, 48)</Code>. It is not C-contiguous: its rows are 48 bytes apart element by element. It is
            Fortran-contiguous, the same block read by columns.
          </p>
        </Answer>
      </Check>
      <Slot id="pb-buffers" />

      <Next>
        <NextLesson id="cpp-builds">
          Builds: CMake, which builds libraries, programs and Python modules such as these from one description, and the
          flags that make debug and release builds, link-time optimisation among them.
        </NextLesson>
        <p>
          <strong className="font-medium">PyTorch&rsquo;s extensions.</strong> PyTorch&rsquo;s own C++ is bound to
          Python with pybind11, and a custom operator written in C++ for it is too: a <Code>torch::Tensor</Code> crosses
          the border the way a NumPy array does, as a pointer, a dtype, a shape and strides.
        </p>
      </Next>
    </>
  );
}

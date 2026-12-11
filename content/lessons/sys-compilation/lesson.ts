import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-compilation",
  title: "Compiling and linking",
  dek: "One gcc command hides four steps: the preprocessor pastes in headers and replaces macros, the compiler and assembler turn each file into machine code on its own, and the linker joins the pieces and the libraries into one program. Learn each step, the errors that belong to it, and how to read an object file's symbols with nm.",
  minutes: 50,
  teaches: [
    {
      id: "sys.compilation",
      title:
        "From source to program: the preprocessor, which pastes in #include files and replaces #define macros as text, so a macro's arguments need brackets, and keeps or drops lines with #ifdef; the compiler, which turns each preprocessed file into assembly on its own; the assembler, which makes an object file of machine code; and gcc's -E, -S, -c and -o, with declarations in headers that let each file be compiled apart",
    },
    {
      id: "sys.linking",
      title:
        "Linking: an object file's symbols, read with nm, each defined (T for code, D and B for globals) or undefined (U); the linker matching every undefined symbol with exactly one definition, and its errors undefined reference and multiple definition; static and extern; and libraries, static (.a, the object files needed copied in) and shared (.so, loaded when the program starts), linked with -l and -L and listed by ldd",
    },
  ],
  requires: ["sys.c-basics", "sys.c-arrays", "py.modules-packages"],
  revisits: ["sys.memory-bugs", "sys.sanitisers", "sys.structs", "sys.pointers", "py.def", "py.error-types"],
  links: [
    {
      type: "contrasts",
      from: "py.modules-packages",
      to: "sys.linking",
      note: "Python finds a module's names when the import runs; C's linker joins every name to its definition before the program ever starts, and refuses a program with one missing.",
    },
    {
      type: "applies",
      from: "sys.compilation",
      to: "sys.linking",
      note: "Each file compiles apart into an object file that leaves the names it only declares undefined, for the linker to join.",
    },
    {
      type: "applies",
      from: "sys.compilation",
      to: "sys.sanitisers",
      note: "A sanitiser is turned on when compiling: with -fsanitize=address the compiler adds a check before every access, and the linker adds the sanitiser's library.",
    },
  ],
  tries: [
    {
      id: "cp-try-late",
      fileName: "late.py",
      code: 'def main():\n    return helper(3)\n\n\ntry:\n    print(main())\nexcept NameError as e:\n    print("NameError:", e)\n\n\ndef helper(x):\n    return x * x\n\n\nprint(main())\n',
    },
  ],
});

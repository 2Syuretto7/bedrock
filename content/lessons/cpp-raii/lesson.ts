import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cpp-raii",
  title: "Resources and ownership",
  dek: "In C every malloc needs a free on every path out of a function, and the Memory bugs lesson showed what happens when one is missed or doubled. C++ ties giving back to a fixed moment instead: an object's destructor runs when it goes out of scope, however the scope is left. Learn classes with constructors and destructors, the RAII idiom built on them, and the smart pointers that say in their type who owns a heap object.",
  minutes: 50,
  teaches: [
    {
      id: "cpp.raii",
      title:
        "RAII: classes with members, member functions, constructors and destructors; a local object constructed where it is declared and destroyed at the end of its block, in the reverse order of construction, on every way out, a return or an exception included; new and delete; and resources, memory, files and locks, taken in a constructor and given back in a destructor, so they cannot leak",
    },
    {
      id: "cpp.smart-pointers",
      title:
        "unique_ptr and shared_ptr: ownership said in a type; std::unique_ptr, the one owner of a heap object, deleting it when it goes, moved but never copied, made with std::make_unique; std::shared_ptr, which counts its owners and deletes the object when the last goes; cycles of shared_ptr that never reach zero, broken by weak_ptr; and raw pointers and references as views that own nothing",
    },
  ],
  requires: ["cpp.references", "cpp.std-types", "sys.heap", "sys.memory-bugs", "py.classes"],
  revisits: ["sys.stack", "sys.sanitisers", "sys.syscalls", "py.context-managers", "py.raise", "py.else-finally"],
  links: [
    {
      type: "contrasts",
      from: "py.context-managers",
      to: "cpp.raii",
      note: "A with block gives a resource back at its end because you wrote with; in C++ every object does so at the end of its scope, and nothing has to be remembered.",
    },
    {
      type: "contrasts",
      from: "sys.heap",
      to: "cpp.smart-pointers",
      note: "C's malloc and free leave it to you to free each block once; a unique_ptr frees its object exactly once, when it goes, and a shared_ptr when its last owner goes.",
    },
    {
      type: "applies",
      from: "cpp.raii",
      to: "cpp.smart-pointers",
      note: "A smart pointer is RAII for one heap object: its destructor deletes the object, or lowers the count of owners and deletes it at zero.",
    },
  ],
  tries: [
    {
      id: "rp-try-with",
      fileName: "with.py",
      code: 'class Noisy:\n    def __init__(self, name):\n        self.name = name\n\n    def __enter__(self):\n        print("open", self.name)\n        return self\n\n    def __exit__(self, kind, value, tb):\n        print("close", self.name)\n        return False\n\n\ntry:\n    with Noisy("a"), Noisy("b"):\n        print("working")\n        raise ValueError("stop")\nexcept ValueError:\n    print("caught")\n',
    },
  ],
});

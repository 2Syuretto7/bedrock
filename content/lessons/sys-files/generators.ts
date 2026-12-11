import "server-only";
import { mistakes } from "@/content/algebra";
import { cProgram, number, program, quick, retry, shell, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const fenced = (code: string[]) => "```c\n" + code.join("\n") + "\n```";

/** A mode's nine letters, as ls -l shows them. */
const letters = (mode: number) =>
  Array.from({ length: 9 }, (_, i) => (mode & (1 << (8 - i)) ? "rwx"[i % 3] : "-")).join("");

/** A mode's three octal digits, as a number written in decimal: 0o750 is 750. */
const digits = (mode: number) => Number(mode.toString(8));

const templates: Generator[] = [
  // Permissions.
  quick({
    id: "sys.permissions.octal",
    concept: "sys.permissions",
    slot: "fs-perms",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const mode = rng.pick([7, 6, 5, 4]) * 64 + rng.int(0, 7) * 8 + rng.int(0, 7);
        const value = digits(mode);
        const s = letters(mode);
        const reversed = Number(
          [0, 3, 6]
            .map((i) => [...s.slice(i, i + 3)].reduce((n, c, j) => n + (c === "-" ? 0 : [1, 2, 4][j]), 0))
            .join(""),
        );
        const wrong = mistakes(
          String(value),
          [reversed, Number(String(value).split("").reverse().join("")), value + 1, value - 10].map(String),
        );
        if (wrong.length < 3 || value % 111 === 0) return null;
        const item = number(`What is the mode \`${s}\` in octal, as three digits?`, value, {
          check: `int(oct(0b${mode.toString(2)})[2:])`,
          explanation: `Each group of three letters is one digit, r worth 4, w worth 2 and x worth 1: ${[0, 3, 6]
            .map((i) => `${s.slice(i, i + 3)} is ${(mode >> (6 - i)) & 7}`)
            .join(", ")}. So the mode is ${String(value).padStart(3, "0")}.`,
          hints: ["Split the nine letters into three groups of three.", "r is 4, w is 2 and x is 1."],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.permissions.letters",
    concept: "sys.permissions",
    slot: "fs-perms",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const mode = rng.pick([7, 6, 5, 4]) * 64 + rng.int(0, 7) * 8 + rng.int(0, 7);
        const s = letters(mode);
        const owner = (mode >> 6) & 7;
        const wrong = mistakes(s, [
          letters(((mode & 7) << 6) | (mode & 0o70) | owner),
          letters(mode ^ 0o111),
          letters(mode | 0o044),
          letters(mode & 0o770),
        ]);
        if (wrong.length < 3) return null;
        const item = word(
          `How does \`ls -l\` show the mode ${digits(mode).toString().padStart(3, "0")}, as nine letters and dashes?`,
          s,
          {
            check: `__import__("stat").filemode(0o${mode.toString(8)})[1:]`,
            explanation: `Each digit is one group of three letters, from the owner to everyone else, with 4 for r, 2 for w and 1 for x: ${[
              6, 3, 0,
            ]
              .map((k) => `${(mode >> k) & 7} is ${letters(((mode >> k) & 7) << 6).slice(0, 3)}`)
              .join(", ")}.`,
            hints: ["Each digit is one group of three letters.", "Split each digit into 4, 2 and 1."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.permissions.umask",
    concept: "sys.permissions",
    slot: "fs-umask",
    seconds: 50,
    make(rng) {
      const umask = rng.pick([
        0o022, 0o027, 0o077, 0o002, 0o007, 0o037, 0o026, 0o033, 0o066, 0o023, 0o073, 0o017, 0o006, 0o003, 0o011, 0o044,
        0o055, 0o012, 0o021, 0o035,
      ]);
      const dir = rng.int(0, 1) === 1;
      const mode = (dir ? 0o777 : 0o666) & ~umask;
      const value = digits(mode);
      const u = umask.toString(8).padStart(3, "0");
      const item = number(
        `With \`umask ${u}\`, what mode does a new ${dir ? "directory" : "file"} get, as three octal digits?`,
        value,
        {
          check: `int(oct(0o${dir ? 777 : 666} & ~0o${u})[2:])`,
          explanation: `A new ${dir ? "directory" : "file"} starts at ${dir ? 777 : 666}, and the umask's bits are cleared: ${dir ? 777 : 666} & ~${u} is ${String(value).padStart(3, "0")}.`,
          hints: [
            `What mode does a new ${dir ? "directory" : "file"} start from?`,
            "Clear each bit the umask has set.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [
            digits((dir ? 0o666 : 0o777) & ~umask),
            Number(u),
            digits((dir ? 0o777 : 0o666) - umask),
            digits(0o777 ^ umask),
          ].map(String),
        ),
      };
    },
  }),
  short({
    id: "sys.permissions.chmod",
    concept: "sys.permissions",
    slot: "fs-perms",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const OPS = [
          { op: "u+x", f: (m: number) => m | 0o100 },
          { op: "g+w", f: (m: number) => m | 0o020 },
          { op: "o-r", f: (m: number) => m & ~0o004 },
          { op: "go-r", f: (m: number) => m & ~0o044 },
          { op: "a+x", f: (m: number) => m | 0o111 },
          { op: "u-w", f: (m: number) => m & ~0o200 },
          { op: "g-r", f: (m: number) => m & ~0o040 },
          { op: "o+w", f: (m: number) => m | 0o002 },
        ];
        const picked = rng.shuffle(OPS).slice(0, 2);
        let mode = 0o644;
        for (const p of picked) mode = p.f(mode);
        if (mode === 0o644) return null;
        const ops = picked.map((p) => p.op).join(",");
        return shell(
          lines(["umask 022", "touch run.sh", `chmod ${ops} run.sh`, "stat -c %a run.sh"]),
          mode.toString(8),
          {
            explanation: `With umask 022 the new file is 644, rw-r--r--. ${picked
              .map((p) => p.op)
              .join(
                " then ",
              )} ${picked.length > 1 ? "set and clear" : "sets or clears"} only the bits they name, u for the owner, g the group, o everyone else and a all three, leaving ${mode.toString(8)}.`,
            hints: [
              "What mode does touch give a new file with umask 022?",
              "+ sets bits and - clears them; the rest stay.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sys.files.descriptors",
    concept: "sys.files",
    slot: "fs-fds",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const open = new Set([0, 1, 2]);
        const steps: string[] = [];
        const lowest = () => {
          let fd = 0;
          while (open.has(fd)) fd++;
          return fd;
        };
        const names = ["a.txt", "b.txt", "c.txt", "d.txt", "e.txt"];
        let last = -1;
        for (let i = 0; i < 4; i++) {
          if (i > 0 && rng.int(0, 2) === 0) {
            const fd = rng.pick([...open].filter((f) => f >= 0));
            open.delete(fd);
            steps.push(`close(${fd});`);
          } else {
            last = lowest();
            open.add(last);
            steps.push(`int fd${i} = open("${names[i]}", O_RDONLY);`);
          }
        }
        last = lowest();
        open.add(last);
        steps.push(`int last = open("${names[4]}", O_RDONLY);`);
        if (!steps.some((s) => s.startsWith("close"))) return null;
        return number(
          `A process starts with descriptors 0, 1 and 2 open and runs these lines, every open succeeding. What number does \`last\` get?\n\n${fenced(steps)}`,
          last,
          {
            check: String(last),
            explanation: `Each open takes the lowest number not in use, and close frees a number for the next open. Following the lines, the numbers in use before the last open are ${[
              ...open,
            ]
              .filter((f) => f !== last)
              .sort((a, b) => a - b)
              .join(", ")}, so it gets ${last}.`,
            hints: [
              "Keep a list of the numbers in use, starting 0, 1, 2.",
              "open takes the lowest number free, even one freed by close.",
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.permissions.write",
    concept: "sys.permissions",
    slot: "fs-perms",
    make(rng) {
      const kind = rng.pick(["string", "umask", "can"] as const);
      const mode = rng.pick([7, 6, 5]) * 64 + rng.int(0, 7) * 8 + rng.int(0, 7);
      if (kind === "string") {
        return program(
          `Define \`mode_string(mode)\` that returns the nine letters \`ls -l\` shows for a mode such as \`0o750\`, working them out from the mode's bits. Then print \`mode_string(0o${mode.toString(8)})\`.`,
          {
            fileName: "modes.py",
            starterCode: 'def mode_string(mode):\n    return "---------"\n',
            tests: `def test_examples():\n    expect_equal(mode_string(0o755), "rwxr-xr-x")\n    expect_equal(mode_string(0o600), "rw-------")\n    expect_equal(mode_string(0), "---------")\n    expect_equal(mode_string(0o777), "rwxrwxrwx")\n    expect_equal(mode_string(0o421), "r---w---x")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${letters(mode)}\n`)})\n`,
          },
          `def mode_string(mode):\n    out = ""\n    for shift in [6, 3, 0]:\n        bits = (mode >> shift) & 0o7\n        out += "r" if bits & 4 else "-"\n        out += "w" if bits & 2 else "-"\n        out += "x" if bits & 1 else "-"\n    return out\n\n\nprint(mode_string(0o${mode.toString(8)}))\n`,
          [
            "(mode >> 6) & 0o7 is the owner's three bits; shift by 3 and 0 for the others.",
            "In each group, 4 is r, 2 is w and 1 is x.",
          ],
        );
      }
      if (kind === "umask") {
        const umask = rng.pick([0o022, 0o027, 0o077, 0o002]);
        const u = umask.toString(8).padStart(3, "0");
        return program(
          `Define \`new_mode(umask, is_dir)\` that returns the mode a new file, or a new directory when \`is_dir\` is true, gets under a umask: 0o666 for a file or 0o777 for a directory, with the umask's bits cleared. Then print \`oct(new_mode(0o${u}, False))\` and \`oct(new_mode(0o${u}, True))\` on one line.`,
          {
            fileName: "umask.py",
            starterCode: "def new_mode(umask, is_dir):\n    return 0o666\n",
            tests: `def test_usual():\n    expect_equal(new_mode(0o022, False), 0o644)\n    expect_equal(new_mode(0o022, True), 0o755)\n\n\ndef test_private():\n    expect_equal(new_mode(0o077, False), 0o600)\n    expect_equal(new_mode(0o077, True), 0o700)\n\n\ndef test_never_adds():\n    expect_equal(new_mode(0o111, False), 0o666)\n    expect_equal(new_mode(0, True), 0o777)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`0o${(0o666 & ~umask).toString(8)} 0o${(0o777 & ~umask).toString(8)}\n`)})\n`,
          },
          `def new_mode(umask, is_dir):\n    start = 0o777 if is_dir else 0o666\n    return start & ~umask\n\n\nprint(oct(new_mode(0o${u}, False)), oct(new_mode(0o${u}, True)))\n`,
          ["Pick the starting mode first.", "& ~umask clears exactly the umask's bits."],
        );
      }
      const who = rng.pick(["owner", "group", "other"] as const);
      const action = rng.pick(["r", "w", "x"] as const);
      const shift = { owner: 6, group: 3, other: 0 }[who] + { r: 2, w: 1, x: 0 }[action];
      return program(
        `Define \`can(mode, who, action)\` that returns whether a file's mode lets \`who\`, one of \`"owner"\`, \`"group"\` and \`"other"\`, do \`action\`, one of \`"r"\`, \`"w"\` and \`"x"\`, by testing the one bit that decides it. Then print \`can(0o${mode.toString(8)}, "${who}", "${action}")\`.`,
        {
          fileName: "can.py",
          starterCode: "def can(mode, who, action):\n    return False\n",
          tests: `def test_owner():\n    expect_equal(can(0o700, "owner", "r"), True)\n    expect_equal(can(0o500, "owner", "w"), False)\n\n\ndef test_group_and_other():\n    expect_equal(can(0o750, "group", "x"), True)\n    expect_equal(can(0o750, "other", "r"), False)\n    expect_equal(can(0o001, "other", "x"), True)\n\n\ndef test_every_bit():\n    for k in range(9):\n        mode = 1 << k\n        found = [(w, a) for w in ["owner", "group", "other"] for a in "rwx" if can(mode, w, a)]\n        expect_equal(len(found), 1)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${mode & (1 << shift) ? "True" : "False"}\n`)})\n`,
        },
        `def can(mode, who, action):\n    shift = {"owner": 6, "group": 3, "other": 0}[who] + {"r": 2, "w": 1, "x": 0}[action]\n    return (mode >> shift) & 1 == 1\n\n\nprint(can(0o${mode.toString(8)}, "${who}", "${action}"))\n`,
        [
          "The owner's bits are the top three, then the group's, then everyone else's.",
          "Within each three, r is the highest bit and x the lowest.",
        ],
      );
    },
  }),

  // Descriptors and redirection.
  quick({
    id: "sys.files.redirect",
    concept: "sys.files",
    slot: "fs-redirect",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const words = rng.shuffle(["red", "green", "blue", "amber", "violet", "cyan"]).slice(0, 4);
        const ops = words.map((w, i) => ({ w, op: i === 0 ? ">" : rng.pick([">", ">>", ">>"]) }));
        let text: string[] = [];
        for (const { w, op } of ops) text = op === ">" ? [w] : [...text, w];
        const answer = text.join("\n");
        const wrong = mistakes(answer, [
          words.join("\n"),
          words[words.length - 1],
          ops
            .filter((o) => o.op === ">>")
            .map((o) => o.w)
            .join("\n") || words[1],
          text.slice(1).join("\n") || words[0],
        ]);
        if (wrong.length < 3 || text.length < 2) return null;
        const item = shell(lines([...ops.map(({ w, op }) => `echo ${w} ${op} f.txt`), "cat f.txt"]), answer, {
          explanation: `> empties the file before writing, and >> adds to its end. The last > leaves ${text[0]}, and every >> after it adds its word: ${text.join(", ")}.`,
          hints: ["Find the last line with a single >.", ">> always writes at the end."],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.files.lowest",
    concept: "sys.files",
    slot: "fs-fds",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const used = new Set([0, 1, 2]);
        const lowest = () => {
          let fd = 0;
          while (used.has(fd)) fd++;
          used.add(fd);
          return fd;
        };
        const files = rng.shuffle(["data.csv", "log.txt", "model.bin", "notes.md", "config.toml", "cache.db"]);
        const before = rng.int(0, 2);
        const steps: string[] = [];
        for (let i = 0; i < before; i++) steps.push(`opens ${files[i]}, getting ${lowest()}`);
        const closed = rng.pick([null, ...used]);
        if (closed !== null) {
          used.delete(closed);
          steps.push(`closes descriptor ${closed}`);
        }
        const after = rng.int(1, 2);
        let fd = -1;
        for (let i = 0; i < after; i++) fd = lowest();
        const plain = 2 + before + after;
        const wrong = mistakes(
          String(fd),
          [plain, plain + 1, fd + 1, 3, closed ?? 0].filter((w) => w >= 0).map(String),
        );
        if (wrong.length < 3) return null;
        const item = number(
          `A process starts with descriptors 0, 1 and 2 open.${steps.length ? ` It ${steps.join(", then ")}.` : ""} Then it opens ${after === 1 ? files[5] : `${files[4]} and then ${files[5]}`}. What descriptor does ${files[5]} get?`,
          fd,
          {
            check: String(fd),
            explanation: `Each open takes the lowest number free, and close frees its number for the next open. Following the steps in turn, ${files[5]} gets ${fd}.`,
            hints: ["List the numbers in use.", "Each open takes the lowest number free."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  slow({
    id: "sys.files.write",
    concept: "sys.files",
    slot: "fs-redirect",
    make(rng) {
      const options = [
        ["> OUT", "2>&1"],
        ["2>&1", "> OUT"],
        ["2> ERR", "> OUT"],
        ["< in.txt", "> OUT", "2> /dev/null"],
        [">> LOG", "2>&1"],
        ["> OUT", "2> ERR", "1>&2"],
      ];
      const [out, err, log] = rng.shuffle(["out.txt", "err.txt", "log.txt", "run.log", "result.txt", "trace.txt"]);
      const redirs = rng.pick(options).map((r) => r.replace("OUT", out).replace("ERR", err).replace("LOG", log));
      const table: Record<number, string> = { 0: "terminal", 1: "terminal", 2: "terminal" };
      for (const r of redirs) {
        const dup = /^(\d?)>&(\d)$/.exec(r);
        if (dup) table[Number(dup[1] || 1)] = table[Number(dup[2])];
        else {
          const [, digit, op, name] = /^(\d?)(>>|>|<) (.+)$/.exec(r)!;
          table[digit ? Number(digit) : op === "<" ? 0 : 1] = name;
        }
      }
      const shown = JSON.stringify(redirs).replace(/","/g, '", "');
      const expected = `{0: '${table[0]}', 1: '${table[1]}', 2: '${table[2]}'}`;
      return program(
        `The shell does a command's redirections from left to right, starting from descriptors 0, 1 and 2 all leading to \`"terminal"\`. Define \`apply(redirections)\`, which returns a dictionary from 0, 1 and 2 to where each leads afterwards, for redirections written as \`"> name"\`, \`">> name"\`, \`"< name"\`, \`"2> name"\` or \`"n>&m"\`, which makes n lead where m leads now. Then print \`apply(${shown})\`.`,
        {
          fileName: "redirect.py",
          starterCode: 'def apply(redirections):\n    return {0: "terminal", 1: "terminal", 2: "terminal"}\n',
          tests: `def test_none():\n    expect_equal(apply([]), {0: "terminal", 1: "terminal", 2: "terminal"})\n\n\ndef test_order_matters():\n    expect_equal(apply(["> f", "2>&1"]), {0: "terminal", 1: "f", 2: "f"})\n    expect_equal(apply(["2>&1", "> f"]), {0: "terminal", 1: "f", 2: "terminal"})\n\n\ndef test_input_and_append():\n    expect_equal(apply(["< a", ">> b", "2> c"]), {0: "a", 1: "b", 2: "c"})\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${expected}\n`)})\n`,
        },
        `def apply(redirections):\n    table = {0: "terminal", 1: "terminal", 2: "terminal"}\n    for r in redirections:\n        if ">&" in r:\n            left, right = r.split(">&")\n            table[int(left or 1)] = table[int(right)]\n            continue\n        op, name = r.split(" ", 1)\n        if op == "<":\n            table[0] = name\n        else:\n            table[int(op.rstrip(">") or 1)] = name\n    return table\n\n\nprint(apply(${shown}))\n`,
        [
          "Split each redirection into what it changes and where it leads.",
          "For n>&m, copy where m leads at that moment.",
        ],
      );
    },
  }),

  // System calls.
  quick({
    id: "sys.syscalls.reads",
    concept: "sys.syscalls",
    slot: "sc-calls",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const size = rng.pick([512, 1024, 4096, 8192]);
        const n = rng.int(2, 9) * size + rng.pick([0, rng.int(1, size - 1)]);
        const value = Math.floor(n / size) + (n % size ? 1 : 0) + 1;
        const wrong = mistakes(
          String(value),
          [value - 1, Math.floor(n / size), value + 1, Math.ceil(n / size) - 1].filter((w) => w > 0).map(String),
        );
        if (wrong.length < 3) return null;
        const item = number(
          `A program reads a ${n}-byte file with \`read(fd, buf, ${size})\` over and over, stopping when read returns 0. How many times does it call read?`,
          value,
          {
            check: `${n} // ${size} + (1 if ${n} % ${size} else 0) + 1`,
            explanation: `Each call reads at most ${size} bytes: ${Math.floor(n / size)} full reads${n % size ? `, one of ${n % size} bytes` : ""}, and a last call that returns 0 to say the file has ended: ${value}.`,
            hints: ["How many reads does it take to get every byte?", "One more call returns 0."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.syscalls.writes",
    concept: "sys.syscalls",
    slot: "sc-buffers",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const buffer = rng.pick([1024, 4096, 8192]);
        const n = rng.int(3, 40) * 1000;
        const value = Math.ceil(n / buffer);
        const wrong = mistakes(
          String(value),
          [n, Math.floor(n / buffer), value + 1, Math.ceil(n / 1000)].filter((w) => w > 0).map(String),
        );
        if (wrong.length < 3) return null;
        const item = number(
          `A program writes ${n} bytes to a file one at a time with fputc, which keeps them in a ${buffer}-byte buffer, calls write whenever it is full, and once more at the end for any left. How many write system calls does it make?`,
          value,
          {
            check: `-(-${n} // ${buffer})`,
            explanation: `${Math.floor(n / buffer)} full buffers are written as they fill${n % buffer ? `, and the last ${n % buffer} bytes at the end` : ""}: ${value} system calls instead of ${n}.`,
            hints: ["How many full buffers fit?", "What is left is written at the end."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.syscalls.order",
    concept: "sys.syscalls",
    slot: "sc-buffers",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const letters = rng.shuffle(["a", "b", "c", "d", "e", "f"]).slice(0, 4);
        const kinds = letters.map(() => rng.pick(["printf", "write"] as const));
        if (!kinds.includes("printf") || !kinds.includes("write")) return null;
        const body = letters.map((l, i) =>
          kinds[i] === "printf"
            ? `    printf("${l}");`
            : `    if (write(1, "${l}", 1) != 1) {\n        return 1;\n    }`,
        );
        const answer =
          letters.filter((_, i) => kinds[i] === "write").join("") +
          letters.filter((_, i) => kinds[i] === "printf").join("");
        return cProgram(
          `#include <stdio.h>\n#include <unistd.h>\n\nint main(void) {\n${body.join("\n")}\n    printf("\\n");\n    return 0;\n}\n`,
          answer,
          {
            explanation: `write is a system call, so each of its letters reaches the output at once. printf only adds its letters to the C library's buffer, written out when the program ends, after every write: ${answer}.`,
            hints: ["Which calls reach the kernel at once?", "When is printf's buffer written out?"],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.syscalls.write",
    concept: "sys.syscalls",
    slot: "sc-buffers",
    make(rng) {
      const size = rng.int(3, 8);
      const chunks = Array.from({ length: rng.int(3, 5) }, () => "xyz".repeat(3).slice(0, rng.int(1, 9)));
      let buf = 0;
      let calls = 0;
      for (const c of chunks) {
        buf += c.length;
        while (buf >= size) {
          calls += 1;
          buf -= size;
        }
      }
      const total = calls + (buf > 0 ? 1 : 0);
      const shown = JSON.stringify(chunks).replace(/","/g, '", "');
      return program(
        `A buffered writer keeps bytes until it holds \`size\` of them, then makes one write system call for exactly \`size\` bytes; \`flush\` writes whatever is left, if anything. Define a class \`Writer\` with \`__init__(self, size)\`, \`add(self, text)\` and \`flush(self)\`, which counts its system calls in \`self.calls\` and keeps everything it has written, in order, in \`self.written\`. Then add each of \`${shown}\` to \`Writer(${size})\`, flush it, and print its \`calls\`.`,
        {
          fileName: "writer.py",
          starterCode:
            'class Writer:\n    def __init__(self, size):\n        self.size = size\n        self.calls = 0\n        self.written = ""\n\n    def add(self, text):\n        pass\n\n    def flush(self):\n        pass\n',
          tests: `def test_full_buffers():\n    w = Writer(4)\n    w.add("abcdefgh")\n    expect_equal(w.calls, 2)\n    expect_equal(w.written, "abcdefgh")\n\n\ndef test_flush():\n    w = Writer(4)\n    w.add("ab")\n    expect_equal(w.calls, 0)\n    w.flush()\n    expect_equal((w.calls, w.written), (1, "ab"))\n    w.flush()\n    expect_equal(w.calls, 1)\n\n\ndef test_pieces():\n    w = Writer(3)\n    for piece in ["a", "bc", "def", "g"]:\n        w.add(piece)\n    w.flush()\n    expect_equal((w.calls, w.written), (3, "abcdefg"))\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${total}\n`)})\n`,
        },
        `class Writer:\n    def __init__(self, size):\n        self.size = size\n        self.calls = 0\n        self.written = ""\n        self.buffer = ""\n\n    def add(self, text):\n        self.buffer += text\n        while len(self.buffer) >= self.size:\n            self.written += self.buffer[: self.size]\n            self.buffer = self.buffer[self.size :]\n            self.calls += 1\n\n    def flush(self):\n        if self.buffer:\n            self.written += self.buffer\n            self.buffer = ""\n            self.calls += 1\n\n\nw = Writer(${size})\nfor piece in ${shown}:\n    w.add(piece)\nw.flush()\nprint(w.calls)\n`,
        ["Keep the bytes not yet written in a string.", "add writes out whole buffers while there are enough bytes."],
      );
    },
  }),
];

export const generators = generated(templates);

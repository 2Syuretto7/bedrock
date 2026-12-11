import "server-only";
import { mistakes } from "@/content/algebra";
import { number, program, quick, retry, shell, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const fenced = (text: string) => "```\n" + text.replace(/\n$/, "") + "\n```";

const FOLDERS = ["/home/arnav/bin", "/usr/local/bin", "/usr/bin", "/opt/tools/bin"];
const NAMES = ["train", "serve", "lint", "deploy", "fetch", "plot"];
const VARS = ["MODE", "LEVEL", "TARGET", "COLOUR", "STAGE", "REGION"];
const VALUES = ["fast", "debug", "gpu", "blue", "final", "north"];

const STATES = [
  { letter: "R", what: "running on a processor, or ready to run as soon as one is free" },
  { letter: "S", what: "sleeping, waiting for something such as input from the network or a timer" },
  { letter: "Z", what: "a zombie: it has exited, but its parent has not yet collected its exit status" },
  { letter: "T", what: "stopped, as Ctrl-Z or SIGSTOP leaves it, until SIGCONT lets it go on" },
] as const;

const templates: Generator[] = [
  // The environment.
  quick({
    id: "sys.environment.search",
    concept: "sys.environment",
    slot: "env-path",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const path = rng.shuffle([...FOLDERS]).slice(0, 3);
        const name = rng.pick(NAMES);
        const has = path.map(() => rng.pick(["none", "runs", "runs", "no x"] as const));
        const first = has.indexOf("runs");
        if (first < 0) return null;
        const answer = `${path[first]}/${name}`;
        const others = path.filter((_, i) => i !== first).map((d) => `${d}/${name}`);
        const files = Object.fromEntries(
          path.flatMap((d, i) => (has[i] === "none" ? [] : [[`${d}/${name}`, has[i] === "runs"]])),
        );
        const listing = path
          .map((d, i) =>
            has[i] === "none" ? `${d}: no ${name}` : `${d}/${name}: ${has[i] === "runs" ? "runnable" : "no x bit"}`,
          )
          .join("\n");
        const item = word(
          `\`PATH\` is \`${path.join(":")}\`, and its folders hold:\n\n${fenced(listing)}\n\nTyping \`${name}\` runs which file? Give its full path, or say command not found.`,
          answer,
          {
            check: `next(d + "/${name}" for d in ${JSON.stringify(path)} if ${JSON.stringify(files).replace(/true/g, "True").replace(/false/g, "False")}.get(d + "/${name}"))`,
            explanation: `The shell tries the folders from left to right, skipping a file it cannot run, and runs the first ${name} it can: ${answer}.`,
            hints: ["PATH is searched from left to right.", "A file without its x bit is passed over."],
          },
        );
        return { ...item, wrong: [...others, "command not found"] };
      });
    },
  }),
  quick({
    id: "sys.environment.inherit",
    concept: "sys.environment",
    slot: "env-vars",
    seconds: 50,
    make(rng) {
      const name = rng.pick(VARS);
      const value = rng.pick(VALUES);
      const kind = rng.pick(["plain", "export", "prefix"] as const);
      const code =
        kind === "prefix"
          ? [`${name}=${value} bash -c 'echo "[$${name}]"'`, `echo "[$${name}]"`]
          : [
              ...(kind === "export" ? [`export ${name}=${value}`] : [`${name}=${value}`]),
              `bash -c 'echo "[$${name}]"'`,
              `echo "[$${name}]"`,
            ];
      const answer =
        kind === "plain" ? `[]\n[${value}]` : kind === "export" ? `[${value}]\n[${value}]` : `[${value}]\n[]`;
      const all = [`[]\n[${value}]`, `[${value}]\n[${value}]`, `[${value}]\n[]`, `[]\n[]`];
      const item = shell(lines(code), answer, {
        explanation:
          kind === "plain"
            ? `Without export, ${name} is a shell variable: the shell sees it, but the child bash gets no copy of it.`
            : kind === "export"
              ? `export puts ${name} in the environment, so the child gets a copy, and the shell keeps its own.`
              : `${name}=${value} before a command puts it in that command's environment alone: the child sees it, the shell never had it.`,
        hints: [
          "A child gets a copy of the environment, and only of what is exported.",
          "Which of the two echoes runs in the child?",
        ],
      });
      return { ...item, wrong: all.filter((a) => a !== answer) };
    },
  }),
  short({
    id: "sys.environment.status",
    concept: "sys.environment",
    slot: "env-path",
    seconds: 75,
    make(rng) {
      const word = rng.pick(VALUES);
      const file = `${rng.pick(NAMES)}.sh`;
      const kind = rng.pick(["no x", "runs", "missing"] as const);
      const code = [
        `printf '#!/bin/sh\\necho ${word}\\n' > ${file}`,
        ...(kind === "runs" ? [`chmod u+x ${file}`] : []),
        kind === "missing" ? `${file} 2> /dev/null` : `./${file} 2> /dev/null`,
        "echo $?",
      ];
      const answer = kind === "runs" ? `${word}\n0` : kind === "no x" ? "126" : "127";
      return shell(lines(code), answer, {
        explanation:
          kind === "runs"
            ? `chmod u+x gives the script its x bit, so the kernel runs it with /bin/sh, as its first line says: it prints ${word} and exits with 0.`
            : kind === "no x"
              ? `printf makes ${file} without an x bit, so it cannot be run: bash says Permission denied, hidden here, and the status is 126.`
              : `A name with no slash, here ${file}, is looked for on PATH, never in the current folder, and no folder of PATH holds it: command not found, 127.`,
        hints: [
          "Can the file be run, and is it looked for where it is?",
          "126 is found but not runnable; 127 is not found.",
        ],
      });
    },
  }),
  slow({
    id: "sys.environment.write",
    concept: "sys.environment",
    slot: "env-vars",
    make(rng) {
      const [a, b] = rng.shuffle([...VARS]).slice(0, 2);
      const [va, vb] = rng.shuffle([...VALUES]).slice(0, 2);
      const text = `run-$${a}-\${${b}}-$NOPE.log`;
      const expected = `run-${va}-${vb}-.log`;
      return program(
        `The shell replaces \`$NAME\` and \`\${NAME}\` with the variable's value, or with nothing if it is not set; a name is letters, digits and underscores. Define \`expand(text, env)\`, which does this with the dictionary \`env\`. Then print \`expand(${JSON.stringify(text)}, {"${a}": "${va}", "${b}": "${vb}"})\`.`,
        {
          fileName: "expand.py",
          starterCode: "def expand(text, env):\n    return text\n",
          tests: `def test_plain():\n    expect_equal(expand("no names", {}), "no names")\n\n\ndef test_both_forms():\n    expect_equal(expand("$A and \${B}", {"A": "1", "B": "2"}), "1 and 2")\n\n\ndef test_braces_end_a_name():\n    expect_equal(expand("\${A}x $Ax", {"A": "1", "Ax": "2"}), "1x 2")\n\n\ndef test_unset():\n    expect_equal(expand("[$NOPE]", {}), "[]")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${expected}\n`)})\n`,
        },
        `def expand(text, env):\n    out = ""\n    i = 0\n    while i < len(text):\n        if text[i] != "$":\n            out += text[i]\n            i += 1\n        elif text[i + 1 : i + 2] == "{":\n            end = text.index("}", i)\n            out += env.get(text[i + 2 : end], "")\n            i = end + 1\n        else:\n            j = i + 1\n            while j < len(text) and (text[j].isalnum() or text[j] == "_"):\n                j += 1\n            out += env.get(text[i + 1 : j], "")\n            i = j\n    return out\n\n\nprint(expand(${JSON.stringify(text)}, {"${a}": "${va}", "${b}": "${vb}"}))\n`,
        [
          "Walk through the text, copying each character that is not a $.",
          "After a $, either read up to the closing brace, or read letters, digits and underscores.",
        ],
      );
    },
  }),

  // Process tools.
  quick({
    id: "sys.process-tools.rss",
    concept: "sys.process-tools",
    slot: "pt-proc",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const mib = rng.int(20, 4000);
        const kb = mib * 1024;
        const wrong = mistakes(
          String(mib),
          [kb, Math.round(kb / 1000), mib * 1024 * 1024, Math.floor(mib / 1024)].filter((w) => w > 0).map(String),
        );
        if (wrong.length < 3) return null;
        const item = number(
          `\`/proc/${rng.int(1000, 9999)}/status\` shows \`VmRSS: ${kb} kB\`, how much of the process is in real memory, with kB meaning 1024 bytes. How many MiB is that?`,
          mib,
          {
            check: `${kb} // 1024`,
            explanation: `A MiB is 1024 of these kB, so ${kb} kB is ${kb} / 1024 = ${mib} MiB.`,
            hints: ["kB here is 1024 bytes.", "Divide by 1024 once."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.process-tools.state",
    concept: "sys.process-tools",
    slot: "pt-watch",
    seconds: 40,
    make(rng) {
      const state = rng.pick([...STATES]);
      const pid = rng.int(1000, 9999);
      const item = word(
        `Process ${pid} is ${state.what}. Which letter does ps show first in its STAT column?`,
        state.letter,
        {
          check: `{"running": "R", "sleeping": "S", "zombie": "Z", "stopped": "T"}[${JSON.stringify(
            state.what.startsWith("running")
              ? "running"
              : state.what.startsWith("sleeping")
                ? "sleeping"
                : state.what.startsWith("a zombie")
                  ? "zombie"
                  : "stopped",
          )}]`,
          explanation: "ps marks R for running or ready, S for sleeping, Z for a zombie and T for stopped.",
          hints: [
            "The letters are the first letters of running, sleeping, zombie and stopped, except one.",
            "Stopped is T.",
          ],
        },
      );
      return { ...item, wrong: STATES.map((s) => s.letter).filter((l) => l !== state.letter) };
    },
  }),
  short({
    id: "sys.process-tools.children",
    concept: "sys.process-tools",
    slot: "pt-stop",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const job = rng.int(4100, 4900);
        const rows: Array<[number, number, string, string]> = [[job, job - rng.int(10, 40), "S", "python3"]];
        let pid = job + 1;
        const count = rng.int(4, 7);
        for (let i = 0; i < count; i++) {
          const parent = rng.pick([job, job, job, job - 5]);
          rows.push([pid, parent, rng.pick(["R", "S", "S", "Z"]), parent === job ? "python3" : "bash"]);
          pid += rng.int(1, 3);
        }
        const kids = rows.filter((r) => r[1] === job);
        const value = kids.filter((r) => r[2] !== "Z").length;
        if (kids.length < 2 || value === kids.length || value === 0) return null;
        const table = [
          "    PID    PPID STAT COMMAND",
          ...rows.map(([p, pp, st, c]) => `${String(p).padStart(7)} ${String(pp).padStart(7)} ${st.padEnd(4)} ${c}`),
        ].join("\n");
        return number(
          `\`ps -o pid,ppid,stat,comm\` prints:\n\n${fenced(table)}\n\nHow many children of process ${job} have not exited, that is, are not zombies?`,
          value,
          {
            check: `len([r for r in ${JSON.stringify(rows.map((r) => [r[1], r[2]]))} if r[0] == ${job} and r[1] != "Z"])`,
            explanation: `${job}'s children are the rows with PPID ${job}: ${kids.map((r) => r[0]).join(", ")}. Leaving out the zombies, marked Z, leaves ${value}.`,
            hints: [`Find the rows whose PPID is ${job}.`, "Z marks a zombie, which has exited."],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.process-tools.write",
    concept: "sys.process-tools",
    slot: "pt-proc",
    make(rng) {
      const name = rng.pick(["python3", "node", "postgres", "nginx"]);
      const ppid = rng.int(100, 4000);
      const mib = rng.int(10, 900);
      const text = `Name:\\t${name}\\nState:\\tS (sleeping)\\nPPid:\\t${ppid}\\nVmRSS:\\t${String(mib * 1024).padStart(9)} kB\\nThreads:\\t${rng.int(1, 40)}\\n`;
      return program(
        `\`/proc/<pid>/status\` has a line for each field, its name, a colon, a tab and its value. Define \`summary(text)\`, which returns a tuple of the process's name, its parent's PID as an int, and its VmRSS in whole MiB, VmRSS being given in kB of 1024 bytes. Then print \`summary(status)\` with \`status = "${text}"\`.`,
        {
          fileName: "summary.py",
          starterCode: `def summary(text):\n    return ("", 0, 0)\n\n\nstatus = "${text}"\n`,
          tests: `def test_fields():\n    text = "Name:\\tbash\\nState:\\tS (sleeping)\\nPPid:\\t1\\nVmRSS:\\t    4096 kB\\n"\n    expect_equal(summary(text), ("bash", 1, 4))\n\n\ndef test_order_does_not_matter():\n    text = "VmRSS:\\t 1048576 kB\\nPPid:\\t42\\nName:\\tjob\\n"\n    expect_equal(summary(text), ("job", 42, 1024))\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`('${name}', ${ppid}, ${mib})\n`)})\n`,
        },
        `def summary(text):\n    fields = {}\n    for line in text.splitlines():\n        key, value = line.split(":", 1)\n        fields[key] = value.strip()\n    return (fields["Name"], int(fields["PPid"]), int(fields["VmRSS"].split()[0]) // 1024)\n\n\nstatus = "${text}"\nprint(summary(status))\n`,
        ["Split each line once, at the first colon.", "strip removes the tab and spaces around a value."],
      );
    },
  }),
];

export const generators = generated(templates);

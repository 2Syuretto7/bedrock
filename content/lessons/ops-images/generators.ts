import "server-only";
import { number, quick, retry, shell, short } from "@/content/make";
import { heredoc, lines, others, wrongOnes } from "@/content/ops";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const megabytes = lines(["docker build -q -t made . > /dev/null 2>&1", "megabytes made"]);
const writeFile = (name: string, mb: number) => `head -c ${mb}000000 /dev/zero > /${name}`;

/** A Dockerfile's steps after FROM: what each reads, if it is a COPY, and whether it runs at all in a build. */
type Step = { text: string; reads?: string[]; note?: boolean };

const FILES = ["requirements.txt", "setup.cfg", "app.py", "README.md"];
const start = [
  "echo fastapi > requirements.txt",
  "echo '[lab]' > setup.cfg",
  "echo 'print(1)' > app.py",
  "echo notes > README.md",
];

/** A Dockerfile whose steps copy different files at different places. */
const steps = (rng: Rng): Step[] => {
  const copies = rng.shuffle<Step>([
    { text: "COPY requirements.txt .", reads: ["requirements.txt"] },
    { text: "COPY setup.cfg .", reads: ["setup.cfg"] },
  ]);
  const all: Step = { text: "COPY . .", reads: FILES };
  const runs = rng.shuffle<Step>([
    { text: "RUN pip install -r requirements.txt" },
    { text: "RUN apt-get install -y curl" },
    { text: "RUN python -m compileall ." },
    { text: "RUN mkdir -p /models" },
  ]);
  const made: Step[] = [copies[0], runs[0], ...(rng.pick([true, false]) ? [copies[1]] : []), runs[1], all, runs[2]];
  if (rng.pick([true, false])) made.splice(rng.int(0, made.length), 0, { text: "ENV MODE=fast", note: true });
  // Installing the requirements needs them there.
  const at = made.findIndex((s) => s.reads?.includes("requirements.txt"));
  const pip = made.findIndex((s) => s.text.startsWith("RUN pip"));
  return pip !== -1 && pip < at ? steps(rng) : made;
};

const dockerfile = (made: Step[]) =>
  lines(["FROM python:3.14-slim", "WORKDIR /app", ...made.map((s) => s.text), 'CMD ["python", "app.py"]']);

/** The steps that run again once a file has changed. */
const again = (made: Step[], file: string) => {
  const first = made.findIndex((s) => s.reads?.includes(file));
  return first === -1 ? [] : made.slice(first).filter((s) => !s.note);
};

const templates: Generator[] = [
  // Images.
  quick({
    id: "ops.images.shared-disk",
    concept: "ops.images",
    slot: "im-layers",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const base = rng.int(5, 40) * 10;
        const n = rng.int(3, 9);
        const own = rng.int(2, 12) * 5;
        const pull = rng.pick([true, false]);
        const right = pull ? own : base + n * own;
        const wrong = others(right, [
          n * (base + own),
          base + own,
          pull ? base + n * own : n * own,
          base,
          base + n * own + base,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            pull
              ? `${n} services are built on the same base image of ${base} MB, and each adds ${own} MB of layers of its own. A machine has all of them but one, and now pulls that one. How many MB does it fetch?`
              : `${n} services are built on the same base image of ${base} MB, and each adds ${own} MB of layers of its own. How many MB do all of them take on one machine?`,
            right,
            {
              check: pull ? `${base} + ${own} - ${base}` : `${base} + ${n} * ${own}`,
              explanation: pull
                ? `The base's layers came with the other services. Only its own ${own} MB are missing.`
                : `The base is kept once, and each service adds its own: ${base} + ${n} × ${own} = ${right}.`,
              hints: [
                "Images that share a layer do not each have a copy of it.",
                pull ? "Which of its layers are on the machine?" : "How often is the base counted?",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.images.which-tag",
    concept: "ops.images",
    slot: "im-layers",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const [a, b, c] = rng.shuffle(["red", "blue", "green", "amber", "white", "black", "pink", "grey"]);
        const [t1, t2] = rng.shuffle(["1.0", "stable", "2.0", "test"]);
        const build = (text: string) => [`echo ${text} > name`, "docker build -q -t lab/app . > /dev/null"];
        const before = rng.pick([true, false]);
        const script = [
          heredoc("Dockerfile", 'FROM alpine:3.22\nCOPY name /name\nCMD ["cat", "/name"]'),
          ...build(a),
          `docker tag lab/app lab/app:${t1}`,
          ...build(b),
          ...(before
            ? [`docker tag lab/app lab/app:${t2}`, ...build(c)]
            : [...build(c), `docker tag lab/app lab/app:${t2}`]),
          `docker run --rm lab/app:${t1}`,
          `docker run --rm lab/app:${t2}`,
        ];
        const second = before ? b : c;
        const right = `${a}\n${second}`;
        const wrong = wrongOnes(right, [`${c}\n${c}`, `${a}\n${before ? c : b}`, `${second}\n${a}`, `${b}\n${c}`]);
        if (wrong.length < 3) return null;
        const item = shell(lines(script), right, {
          explanation: `Each build makes a new image and moves lab/app, that is lab/app:latest, to it. ${t1} was given when it was ${a}, and ${t2} when it was ${second}. They stay there.`,
          hints: [
            "docker tag gives a second name to the image that the first name is on now.",
            "Which image did lab/app name at the time of each docker tag?",
          ],
        });
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "ops.images.to-pull",
    concept: "ops.images",
    slot: "im-layers",
    seconds: 100,
    make(rng) {
      const names = ["system", "libraries", "models", "configuration", "code"];
      const old = [rng.int(3, 9) * 10, rng.int(10, 40) * 10, rng.int(5, 20) * 10, rng.int(1, 9), rng.int(1, 9)];
      const from = rng.int(1, 4);
      const fresh = old.map((mb, i) => (i < from ? mb : i === from ? mb + rng.int(1, 9) : mb));
      const right = fresh.slice(from).reduce((a, b) => a + b, 0);
      return number(
        `An image has five layers, from the bottom up: ${names.map((n, i) => `${n}, ${old[i]} MB`).join("; ")}. The next version changes the ${names[from]}, whose layer is now ${fresh[from]} MB, and the layers above are built again at the same size. A machine that has the old version pulls the new one. How many MB does it fetch?`,
        right,
        {
          check: fresh.slice(from).join(" + "),
          explanation: `The ${from === 1 ? "layer" : `${from} layers`} below the ${names[from]} ${from === 1 ? "is" : "are"} the same and there already. The rest is new: ${fresh.slice(from).join(" + ")}${from < 4 ? ` = ${right}` : ""}.`,
          hints: [
            "Which layers are the same in both versions?",
            "A layer that was built again is another layer, even if it is as large.",
          ],
        },
      );
    },
  }),

  // Dockerfiles.
  quick({
    id: "ops.dockerfiles.how-many-run",
    concept: "ops.dockerfiles",
    slot: "df-cache",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const made = steps(rng);
        const file = rng.pick(FILES);
        const runs = again(made, file);
        const right = runs.length;
        const reads = made.filter((s) => s.reads?.includes(file)).length;
        const wrong = others(right, [
          reads,
          made.filter((s) => !s.note).length + 1,
          right + 1,
          right - 1,
          made.length + 2,
          right + 2,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `The image has been built. You change \`${file}\` and build again. How many of the steps after \`FROM\` run again, \`ENV\` and \`CMD\` left out?`,
            right,
            {
              code: dockerfile(made),
              lang: "dockerfile",
              run: { docker: lines([...start, "ran > /dev/null", `echo more >> ${file}`, "ran"]) },
              explanation: `The first step that reads ${file} is ${runs[0].text}. It runs, and so does every step after it: ${right} in all.`,
              hints: [`Which is the first step that brings in ${file}?`, "COPY . . brings in every file."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.dockerfiles.first-to-run",
    concept: "ops.dockerfiles",
    slot: "df-cache",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const made = steps(rng);
        const file = rng.pick(FILES);
        const [first] = again(made, file);
        // FROM and WORKDIR are lines 1 and 2.
        const right = made.indexOf(first) + 3;
        const all = made.findIndex((s) => s.text === "COPY . .") + 3;
        const wrong = others(right, [all, right + 1, 3, right - 1, made.length + 2, right + 2]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `The image has been built. You change \`${file}\` and build again. On which line is the first step that runs again, if \`FROM\` is line 1?`,
            right,
            {
              code: dockerfile(made),
              lang: "dockerfile",
              run: {
                docker: lines([
                  ...start,
                  "ran_lines > /dev/null",
                  `echo more >> ${file}`,
                  "first=$(ran_lines | head -1)",
                  'grep -n -x -F "$first" Dockerfile | cut -d : -f 1',
                ]),
              },
              explanation: `${first.text} is the first step that brings in ${file}, so it runs, and all after it. What stands above it has the same input as last time.`,
              hints: [
                `Which step brings in ${file} first?`,
                "COPY . . brings in every file, those copied before among them.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.dockerfiles.two-orders",
    concept: "ops.dockerfiles",
    slot: "df-cache",
    seconds: 120,
    make(rng) {
      const install = rng.int(2, 9);
      const compile = rng.int(1, 6);
      const code = rng.int(5, 40);
      const list = rng.int(1, 4);
      return number(
        `Installing the libraries takes ${install} minutes and compiling the code ${compile}, and the copies take no time. In a week there are ${code} builds after a change to the code alone, and ${list} after a change to the list of libraries. The Dockerfile copies everything, installs, and compiles. How many minutes a week are saved if it copies the list by itself, installs, copies the rest, and compiles?`,
        code * install,
        {
          check: `${code + list} * (${install} + ${compile}) - (${code} * ${compile} + ${list} * (${install} + ${compile}))`,
          explanation: `Before, every one of the ${code + list} builds installs and compiles. After, the ${code} that change only the code take the install from the cache, and the other ${list} do all of it as before: ${code} × ${install} = ${code * install}.`,
          hints: [
            "What runs in the old order after a change to the code alone? And in the new one?",
            "Do the builds after a change to the list become any shorter?",
          ],
        },
      );
    },
  }),

  // Small images.
  quick({
    id: "ops.multi-stage.kept-in-layers",
    concept: "ops.multi-stage",
    slot: "ms-small",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [data, result] = [rng.int(10, 40), rng.int(2, 9)];
        const together = rng.pick([true, false]);
        const right = together ? result : data + result;
        const wrong = others(right, [data + result, result, data, 0, data - result, 2 * data + result]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `The build writes a file of ${data} MB and one of ${result} MB, and deletes the first. How many MB does the image have on top of its base?`,
            right,
            {
              code: lines([
                "FROM alpine:3.22",
                ...(together
                  ? [
                      `RUN ${writeFile("set.bin", data)} \\`,
                      ` && ${writeFile("out.bin", result)} \\`,
                      " && rm /set.bin",
                    ]
                  : [`RUN ${writeFile("set.bin", data)}`, `RUN ${writeFile("out.bin", result)}`, "RUN rm /set.bin"]),
              ]),
              lang: "dockerfile",
              run: { docker: megabytes },
              explanation: together
                ? `It is all one step, and its layer is what has changed when it is over. The file of ${data} MB is gone by then.`
                : `The first step's layer has the ${data} MB, and nothing after it can take them out. The rm only hides them: ${data} + ${result} = ${right}.`,
              hints: ["How many RUN steps are there?", "A layer is what is different at the end of its step."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.multi-stage.last-stage",
    concept: "ops.multi-stage",
    slot: "ms-small",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [tools, program, log, more] = [rng.int(12, 30), rng.int(2, 9), rng.int(2, 6), rng.int(1, 5)];
        const right = program + more;
        const wrong = others(right, [
          tools + program + log + more,
          program,
          tools + program + more,
          more,
          program + log + more,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number("How many MB does the finished image have on top of `alpine:3.22`?", right, {
            code: lines([
              "FROM alpine:3.22 AS build",
              `RUN ${writeFile("tools", tools)}`,
              `RUN ${writeFile("program", program)}`,
              `RUN ${writeFile("build.log", log)}`,
              "",
              "FROM alpine:3.22",
              `RUN ${writeFile("fonts", more)}`,
              "COPY --from=build /program /program",
            ]),
            lang: "dockerfile",
            run: { docker: megabytes },
            explanation: `The last stage begins afresh from the base. It adds the fonts, ${more} MB, and the program, ${program}: ${right}. The tools and the log stay in the first stage.`,
            hints: ["Which stage is the image?", "What does COPY --from take, and what does it leave?"],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.multi-stage.saved",
    concept: "ops.multi-stage",
    slot: "ms-small",
    seconds: 120,
    make(rng) {
      const compiler = rng.int(20, 90) * 10;
      const source = rng.int(5, 40);
      const program = rng.int(5, 40);
      const removes = rng.pick([true, false]);
      const base = rng.int(5, 80);
      return number(
        `A Dockerfile begins from an image of ${base} MB, installs a compiler of ${compiler} MB in one step, copies in ${source} MB of source in the next, and builds a program of ${program} MB in a third${removes ? ". A fourth step deletes the compiler and the source" : ""}. You split it into two stages, both from the same image, and copy only the program into the second. By how many MB does the image become smaller?`,
        compiler + source,
        {
          check: `(${base} + ${compiler} + ${source} + ${program}) - (${base} + ${program})`,
          explanation: `Before, the layers hold ${base} + ${compiler} + ${source} + ${program} MB${removes ? ", for the deletion in a fourth step takes nothing out of them" : ""}. After, there are the base and the program, ${base + program} MB. The difference is ${compiler} + ${source} = ${compiler + source}.`,
          hints: [
            "What do the layers hold before the change?",
            ...(removes ? ["Does deleting something in a later step make the image smaller?"] : []),
            "What is in the last stage?",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);

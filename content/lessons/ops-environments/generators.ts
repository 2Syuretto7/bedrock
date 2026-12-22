import "server-only";
import { number, quick, retry, short, word } from "@/content/make";
import { lines, listed, others, wrongOnes } from "@/content/ops";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const compare = (a: string, b: string) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  return x[0] - y[0] || x[1] - y[1];
};

/** Versions of one package, oldest first, with 1.10 after 1.9 among them. */
const versions = (rng: Rng) => [
  ...[7, 8, 9, 10, 11, 12].slice(rng.int(0, 1), rng.int(4, 6)).map((n) => `1.${n}`),
  ...Array.from({ length: rng.int(2, 4) }, (_, i) => `2.${i}`),
  ...(rng.pick([true, false]) ? ["3.0"] : []),
];

const least = { 11: 450, 12: 525, 13: 580 };
const DRIVERS = [418, 460, 470, 510, 515, 530, 535, 545, 550, 560, 570, 580, 590];

const templates: Generator[] = [
  // Resolution.
  quick({
    id: "ops.resolution.newest-for-both",
    concept: "ops.resolution",
    slot: "ev-resolve",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const all = versions(rng);
        const lower = all[rng.int(0, 2)];
        const upper = all[rng.int(3, all.length - 1)];
        const fit = all.filter((v) => compare(v, lower) >= 0 && compare(v, upper) < 0);
        const right = fit.at(-1);
        // The version that would be the newest if they were compared as text.
        const asText = fit.toSorted().at(-1)!;
        if (!right || fit.length < 2) return null;
        const wrong = wrongOnes(right, rng.shuffle([upper, asText, all.at(-1)!, fit.at(-2)!, lower]));
        if (wrong.length < 3) return null;
        const [one, two] = rng.shuffle(["trainer", "tokens", "plots", "metrics"]);
        return {
          ...word(
            `\`${one}\` asks for \`arrays>=${lower}\` and \`${two}\` for \`arrays<${upper}\`. Which version of \`arrays\` is installed?`,
            right,
            {
              code: lines(rng.shuffle(all).map((v) => `arrays ${v}`)),
              lang: "text",
              run: { ops: `newest(list(index(shown)["arrays"]), ">=${lower},<${upper}")` },
              explanation: `In both ranges lie ${listed(fit)}, and ${right} is the newest of them. ${upper} itself is outside, and versions compare number by number.`,
              hints: [`Is ${upper} in the range <${upper}?`, "1.10 comes after 1.9."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.resolution.who-holds-back",
    concept: "ops.resolution",
    slot: "ev-resolve",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const names = rng.shuffle(["trainer", "tokens", "plots", "metrics", "loader", "scores"]).slice(0, 4);
        const top = rng.int(3, 5);
        const all = Array.from({ length: top }, (_, i) => [`${i + 1}.0`, `${i + 1}.${rng.int(1, 9)}`]).flat();
        const holder = names[0];
        const at = rng.int(2, top - 1);
        const ranges = names.map((name) =>
          name === holder ? `<${at}` : rng.pick([`>=1`, `<${top + 1}`, `>=1.0,<${top + 1}`, `>=${at - 1}`]),
        );
        const got = all
          .filter(
            (v) =>
              Number(v.split(".")[0]) < at &&
              ranges.every((r) => !r.startsWith(">=") || Number(/\d+/.exec(r)![0]) <= Number(v.split(".")[0])),
          )
          .at(-1);
        if (!got) return null;
        const rows = rng.shuffle(
          names.map((name, i) => `${name} ${rng.int(1, 4)}.${rng.int(0, 9)} needs arrays${ranges[i]}`),
        );
        return {
          ...word(
            `The project asks for all four, and each has only the version shown. The newest \`arrays\` is ${all.at(-1)}, and ${got} is installed. Which package holds it back?`,
            holder,
            {
              code: lines(rows),
              lang: "text",
              run: {
                ops: `[name for name, versions in index(shown).items() if newest(${JSON.stringify(all)}, ",".join(need["arrays"] for other, them in index(shown).items() for need in them.values() if other != name)) == "${all.at(-1)}"][0]`,
              },
              explanation: `Only ${holder} asks for arrays below ${at}. All the others would accept ${all.at(-1)}, so a newer ${holder} is what is needed.`,
              hints: [`Which of the ranges is ${all.at(-1)} not in?`],
            },
          ),
          wrong: names.slice(1),
        };
      });
    },
  }),
  short({
    id: "ops.resolution.resolve",
    concept: "ops.resolution",
    slot: "ev-resolve",
    seconds: 140,
    make(rng) {
      return retry(() => {
        const [one, two] = rng.shuffle(["trainer", "metrics", "loader", "plots", "tokens"]);
        const a = rng.int(1, 4);
        const b = rng.int(1, 4);
        // The newest of the second does not go with any of the first, or the other way round.
        const flip = rng.pick([true, false]);
        const low = `<${rng.pick(["2", "2.0"])}`;
        const high = rng.pick([">=2", ">=2.1"]);
        const rows = [
          `${one} ${a + 1}.0 needs arrays${flip ? high : low}`,
          `${one} ${a}.${rng.int(4, 9)} needs arrays${flip ? high : low}`,
          `${two} ${b + 1}.0 needs arrays${flip ? low : high}`,
          `${two} ${b}.${rng.int(4, 9)} needs arrays>=1.${rng.int(2, 5)}`,
          ...["2.1", "2.0", "1.10", "1.9"].slice(0, rng.int(3, 4)).map((v) => `arrays ${v}`),
        ];
        const older = rows[3].split(" ")[1];
        const inRange = rows.slice(4).map((r) => r.split(" ")[1]);
        const arrays = inRange.find((v) =>
          flip ? (high === ">=2" ? compare(v, "2.0") >= 0 : compare(v, "2.1") >= 0) : compare(v, "2.0") < 0,
        )!;
        const ask = rng.pick(["arrays", two]);
        const right = ask === "arrays" ? arrays : older;
        return word(
          `The project asks for \`${one}\` and \`${two}\`, any version. Which version of \`${ask}\` is installed?`,
          right,
          {
            code: lines(rows),
            lang: "text",
            run: { ops: `resolutions(index(shown), {"${one}": "", "${two}": ""})[0]["${ask}"]` },
            explanation: `${one} ${a + 1}.0 and ${two} ${b + 1}.0 ask for ranges of arrays that exclude each other. The resolver takes back ${two} ${b + 1}.0, the later choice, and ${two} ${older} goes with arrays ${arrays}.`,
            hints: [
              `Take the newest ${one}. What does it ask of arrays?`,
              `Which version of ${two} can live with that?`,
              "Then take the newest arrays that is in both ranges.",
            ],
          },
        );
      });
    },
  }),

  // Lockfiles.
  quick({
    id: "ops.lockfiles.which-version",
    concept: "ops.lockfiles",
    slot: "ev-lock",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const major = rng.int(1, 4);
        const minors = [rng.int(1, 3), rng.int(4, 6), rng.int(7, 9), rng.int(10, 12)];
        const released = [...minors.map((m) => `${major}.${m}.${rng.int(0, 5)}`), `${major + 1}.0.0`];
        const locked = released[rng.int(0, 2)];
        const newest = released[3];
        const command = rng.pick([
          "uv sync --locked",
          "uv lock",
          "uv lock --upgrade-package tokens",
          "uv sync --locked",
        ]);
        const right = command.includes("--upgrade") ? newest : locked;
        const wrong = wrongOnes(right, rng.shuffle([newest, locked, released[4], ...released.slice(0, 3)]));
        const range = `>=${major}.${minors[0]},<${major + 1}`;
        return {
          ...word(
            `\`pyproject.toml\` asks for \`tokens${range}\` and has not changed. You run \`${command}\`. Which version of \`tokens\` is ${command.startsWith("uv sync") ? "installed" : "in the lockfile then"}?`,
            right,
            {
              code: lines([`locked ${locked}`, ...rng.shuffle(released).map((v) => `released ${v}`)]),
              lang: "text",
              run: { ops: `locking("${command}", shown, "${range}")` },
              explanation: command.includes("--upgrade")
                ? `This lets tokens move to the newest version in the range. ${released[4]} is outside it.`
                : command === "uv lock"
                  ? `uv lock keeps a version that still fits. To move it you name it, with --upgrade-package.`
                  : `The lockfile says ${locked}, and that is what is installed, whatever has been released since.`,
              hints: ["Does this command look for newer versions?", "Which versions lie in the range?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.lockfiles.how-many-locked",
    concept: "ops.lockfiles",
    slot: "ev-lock",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const names = rng
          .shuffle(["trainer", "tokens", "plots", "metrics", "loader", "scores", "arrays", "colours"])
          .slice(0, rng.int(6, 8));
        const needs = names.map((_, i) =>
          rng
            .shuffle(names.slice(i + 1))
            .slice(0, rng.pick([0, 1, 1, 2]))
            .sort(),
        );
        const direct = [names[0], names[rng.int(1, 2)]];
        const found = new Set<string>();
        const visit = (name: string) => {
          if (found.has(name)) return;
          found.add(name);
          needs[names.indexOf(name)].forEach(visit);
        };
        direct.forEach(visit);
        const right = found.size;
        if (right < 3 || right === names.length) return null;
        const wrong = others(right, [2, names.length, right - 1, right - 2, right + 1]);
        if (wrong.length < 3) return null;
        const order = rng.shuffle(names.map((_, i) => i));
        return {
          ...number(
            `\`pyproject.toml\` names \`${direct[0]}\` and \`${direct[1]}\`. Of the packages in this table, how many are in the lockfile?`,
            right,
            {
              code: lines(
                order.map(
                  (i) =>
                    `${names[i]} 1.${i}${needs[i].length ? ` needs ${needs[i].map((n) => `${n}>=1`).join(" and ")}` : ""}`,
                ),
              ),
              lang: "text",
              run: { ops: `len(resolutions(index(shown), {"${direct[0]}": "", "${direct[1]}": ""})[0])` },
              explanation: `The two bring in others, and the lockfile has them all: ${[...found].join(", ")}. The rest are asked for by nobody.`,
              hints: [
                "Follow what each of the two asks for, and what those ask for.",
                "Count a package once, even if two ask for it.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.lockfiles.drift",
    concept: "ops.lockfiles",
    slot: "ev-lock",
    seconds: 100,
    make(rng) {
      const every = rng.pick([10, 12, 15, 20, 25]);
      const per = rng.int(2, 8);
      const packages = every * per;
      const weeks = rng.int(2, every - 2);
      const pinned = rng.int(1, 4) * 5;
      return number(
        `A service has ${packages} packages under it, and only the ${pinned} that it names itself are held at one exact version, with \`==\`. Each of the others gets a new version in its range every ${every} weeks, at times that have nothing to do with each other. There is no lockfile. An image is built today and again in ${weeks} weeks. In how many packages do you expect the two to differ?`,
        ((packages - pinned) * weeks) / every,
        {
          check: `(${packages} - ${pinned}) * ${weeks} / ${every}`,
          explanation: `The ${pinned} named ones stay. Each of the other ${packages - pinned} has a new version in those ${weeks} weeks with chance ${weeks}/${every}: ${packages - pinned} × ${weeks}/${every} = ${Number((((packages - pinned) * weeks) / every).toFixed(3))}. With a lockfile it is 0.`,
          hints: [
            "Which packages can change at all?",
            "What is the chance that one of them has a new version in that time?",
          ],
        },
      );
    },
  }),

  // GPU images.
  quick({
    id: "ops.gpu-images.how-many-run",
    concept: "ops.gpu-images",
    slot: "ev-gpu",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const cuda = rng.pick([11, 12, 12, 13] as const);
        const drivers = rng
          .shuffle(DRIVERS)
          .slice(0, 5)
          .sort((a, b) => a - b);
        const right = drivers.filter((d) => d >= least[cuda]).length;
        const wrong = others(
          right,
          [5 - right, 5, right - 1, right + 1, 0].filter((n) => n <= 5),
        );
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Five machines have NVIDIA drivers ${drivers.slice(0, 4).join(", ")} and ${drivers[4]}. An image has a PyTorch built for CUDA ${cuda}.${cuda === 11 ? 8 : cuda === 12 ? rng.pick([1, 4, 6, 8]) : 0}. On how many of them can it use the GPU?`,
            right,
            {
              check: `sum(d >= ${least[cuda]} for d in [${drivers.join(", ")}])`,
              explanation: `CUDA ${cuda}.x needs driver ${least[cuda]} or newer, and a newer driver is always good enough. ${right === 0 ? "None of them has it" : right === 5 ? "All of them have it" : `That is ${listed(drivers.filter((d) => d >= least[cuda]))}`}.`,
              hints: [
                `What is the least driver for CUDA ${cuda}.x?`,
                "Does a driver that is newer than that do any harm?",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.gpu-images.newest-for-all",
    concept: "ops.gpu-images",
    slot: "ev-gpu",
    seconds: 55,
    make(rng) {
      const drivers = rng.shuffle(DRIVERS.filter((d) => d >= 450)).slice(0, rng.int(3, 4));
      const oldest = Math.min(...drivers);
      const right = oldest >= 580 ? 13 : oldest >= 525 ? 12 : 11;
      return {
        ...number(
          `You want one image for clusters with NVIDIA drivers ${drivers.slice(0, -1).join(", ")} and ${drivers.at(-1)}. The choice of PyTorch is between builds for CUDA 10, 11, 12 and 13. Which is the newest that runs on all of them?`,
          right,
          {
            check: `max(c for c, d in ((11, 450), (12, 525), (13, 580)) if min(${drivers.join(", ")}) >= d)`,
            explanation: `The oldest driver decides, ${oldest}. ${right === 13 ? "It is enough for CUDA 13, which needs 580." : right === 12 ? "It is enough for CUDA 12, which needs 525, and not for 13, which needs 580." : "It is enough for CUDA 11, which needs 450, and not for 12, which needs 525."}`,
            hints: ["Which of the drivers decides?", "Compare it with the least driver of each CUDA."],
          },
        ),
        wrong: others(right, [13, 12, 11, 10]),
      };
    },
  }),
  short({
    id: "ops.gpu-images.pull-time",
    concept: "ops.gpu-images",
    slot: "ev-gpu",
    seconds: 110,
    make(rng) {
      const speed = rng.pick([0.25, 0.5, 1.25]);
      const torch = rng.int(5, 12);
      const code = rng.pick([0.25, 0.5]);
      const base = rng.pick([0.5, 1]);
      return number(
        `An image has a base of ${base} GB, PyTorch with CUDA's libraries, ${torch} GB, and your code, ${code} GB, each in a layer of its own. A machine that has the last version pulls a new one, in which only the code is different, at ${speed} GB a second. How many seconds longer does it take if the Dockerfile copies the code before it installs PyTorch, and not after?`,
        torch / speed,
        {
          check: `(${torch} + ${code}) / ${speed} - ${code} / ${speed}`,
          explanation: `Every layer above the code is built again, and so is new to the machine. With PyTorch above the code that is ${torch} GB more: ${torch} / ${speed} = ${torch / speed}. The base is below in both, and stays.`,
          hints: ["Which layers are new in each of the two orders?", "Only the difference counts."],
        },
      );
    },
  }),
];

export const generators = generated(templates);

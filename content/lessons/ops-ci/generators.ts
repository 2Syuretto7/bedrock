import "server-only";
import { number, quick, retry, shell, short } from "@/content/make";
import { heredoc, lines, others, wrongOnes } from "@/content/ops";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];
type Job = { id: string; needs: string[]; if?: string; minutes: number };

const NAMES = ["lint", "types", "unit", "build", "docs", "browser", "bench"];

/** Jobs whose needs point only backwards, each needing at most two, with one or two that need nothing. */
const graph = (rng: Rng, n: number): Job[] => {
  const ids = rng.shuffle(NAMES).slice(0, n);
  return ids.map((id, i) => ({
    id,
    minutes: rng.int(1, 12),
    needs:
      i === 0
        ? []
        : rng
            .shuffle(ids.slice(Math.max(0, i - 3), i))
            .slice(0, i === 1 ? rng.int(0, 1) : rng.int(1, 2))
            .sort((a, b) => ids.indexOf(a) - ids.indexOf(b)),
  }));
};

const workflow = (jobs: Job[]) =>
  lines([
    "on: pull_request",
    "jobs:",
    ...jobs.flatMap((j) => [
      `  ${j.id}:`,
      ...(j.needs.length > 0 ? [`    needs: [${j.needs.join(", ")}]`] : []),
      ...(j.if ? [`    if: ${j.if}`] : []),
      `    steps: [{ run: ./${j.id}.sh }]`,
    ]),
  ]);

/** Each job's end, with machines enough. */
const ends = (jobs: Job[]) => {
  const done: Record<string, number> = {};
  for (const j of jobs) done[j.id] = Math.max(0, ...j.needs.map((n) => done[n])) + j.minutes;
  return done;
};

const before = (jobs: Job[], id: string): Set<string> => {
  const found = new Set<string>();
  for (const n of jobs.find((j) => j.id === id)!.needs) {
    found.add(n);
    before(jobs, n).forEach((m) => found.add(m));
  }
  return found;
};

const results = (jobs: Job[], fails: string) => {
  const ended: Record<string, "success" | "failure" | "skipped"> = {};
  for (const j of jobs) {
    const earlier = [...before(jobs, j.id)].map((n) => ended[n]);
    const holds =
      j.if === "always()" ||
      (j.if === "failure()" ? earlier.includes("failure") : earlier.every((e) => e === "success"));
    ended[j.id] = !holds ? "skipped" : j.id === fails ? "failure" : "success";
  }
  return ended;
};

const timesText = (jobs: Job[]) => jobs.map((j) => `${j.id} ${j.minutes}`).join(", ");
const timesPython = (jobs: Job[]) => JSON.stringify(Object.fromEntries(jobs.map((j) => [j.id, j.minutes])));

const templates: Generator[] = [
  // Workflows, jobs and steps.
  quick({
    id: "ops.ci-pipelines.done-after",
    concept: "ops.ci-pipelines",
    slot: "ci-graph",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const jobs = graph(rng, 4);
        const done = ends(jobs);
        const right = Math.max(...Object.values(done));
        const total = jobs.reduce((n, j) => n + j.minutes, 0);
        if (right === total || jobs.filter((j) => j.needs.length > 0).length < 2) return null;
        const longest = Math.max(...jobs.map((j) => j.minutes));
        if (right === longest) return null;
        const wrong = others(right, [
          total,
          longest,
          done[jobs[3].id] === right ? right - jobs[3].minutes : done[jobs[3].id],
          right + 1,
          right - 1,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `The jobs take, in minutes: ${timesText(jobs)}. There are machines enough. How many minutes after it starts is the workflow done?`,
            right,
            {
              code: workflow(jobs),
              lang: "yaml",
              run: { ops: `max(finish(shown, ${timesPython(jobs)}).values())` },
              explanation: `A job begins when the last of those it needs is done. They are done at ${jobs.map((j) => `${j.id} ${done[j.id]}`).join(", ")}. The latest is ${right}.`,
              hints: ["Which jobs begin at once?", "Work out when each job is done, in the order of the needs."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.ci-pipelines.step-status",
    concept: "ops.ci-pipelines",
    slot: "ci-steps",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const words = rng.shuffle(["fetch", "build", "check", "pack", "sign", "send"]).slice(0, 3);
        const code = rng.int(1, 9);
        const bad = rng.pick([`exit ${code}`, `bash -c "exit ${code}"`, `bash -c "exit ${code}" | cat`]);
        const pipefail = rng.pick([true, false]);
        const at = rng.int(1, 2);
        const body = words.map((w) => `echo ${w}`);
        body.splice(at, 0, bad);
        const hidden = bad.endsWith("| cat") && !pipefail;
        const right = hidden ? `${words.join("\n")}\nstatus 0` : `${words.slice(0, at).join("\n")}\nstatus ${code}`;
        const wrong = wrongOnes(right, [
          `${words.join("\n")}\nstatus 0`,
          `${words.slice(0, at).join("\n")}\nstatus ${code}`,
          `${words.join("\n")}\nstatus ${code}`,
          `${words.slice(0, at).join("\n")}\nstatus 0`,
        ]);
        if (wrong.length < 3) return null;
        const item = shell(
          lines([
            heredoc("step.sh", body.join("\n")),
            `bash ${pipefail ? "-eo pipefail" : "-e"} step.sh`,
            'echo "status $?"',
          ]),
          right,
          {
            explanation: hidden
              ? "The pipe ends with cat, which succeeds, and without pipefail that is the status of the whole. So -e sees no failure, and the step goes on to its end and passes."
              : `With -e the shell stops at the command that fails, here with status ${code}${bad.endsWith("| cat") ? ", since pipefail lets a failure inside a pipe count" : ""}, and ends with that status itself.`,
            hints: ["Which command does not succeed, and does the shell notice?", "What does -e do when it does?"],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "ops.ci-pipelines.begins-at",
    concept: "ops.ci-pipelines",
    slot: "ci-graph",
    seconds: 110,
    make(rng) {
      return retry(() => {
        const jobs = graph(rng, 5);
        const last = jobs[4];
        const done = ends(jobs);
        const right = done[last.id] - last.minutes;
        if (last.needs.length < 2 || before(jobs, last.id).size < 3) return null;
        const holds = last.needs.reduce((a, b) => (done[b] > done[a] ? b : a));
        return number(
          `The jobs take, in minutes: ${timesText(jobs)}. There are machines enough. How many minutes after the start does \`${last.id}\` begin?`,
          right,
          {
            code: workflow(jobs),
            lang: "yaml",
            run: { ops: `finish(shown, ${timesPython(jobs)})["${last.id}"] - ${last.minutes}` },
            explanation: `${last.id} waits for ${last.needs.join(" and ")}, which are done at ${last.needs.map((n) => done[n]).join(" and ")}. The later one, ${holds}, decides: ${right}.`,
            hints: [
              `What does ${last.id} need, and what do those need?`,
              "Work forwards from the jobs that need nothing.",
              "It begins at the latest of the ends it waits for.",
            ],
          },
        );
      });
    },
  }),

  // Artefacts and outputs.
  quick({
    id: "ops.ci-artefacts.output-file",
    concept: "ops.ci-artefacts",
    slot: "ar-pass",
    seconds: 60,
    make(rng) {
      const names = rng.shuffle(["version", "tag", "size", "count", "image", "branch"]).slice(0, 4);
      const values = names.map(() => rng.int(10, 99));
      const kinds = rng.shuffle(["file", "file", "log", "screen"] as const);
      const say = (i: number) => `${names[i]}=${values[i]}`;
      const line = (i: number) =>
        kinds[i] === "file"
          ? `echo "${say(i)}" >> "$GITHUB_OUTPUT"`
          : kinds[i] === "log"
            ? `echo "${say(i)}" >> run.log`
            : `echo "${say(i)}" > /dev/null`;
      const kept = [0, 1, 2, 3].filter((i) => kinds[i] === "file");
      const right = kept.map(say).join("\n");
      const wrong = wrongOnes(right, [
        [0, 1, 2, 3].map(say).join("\n"),
        say(kept[1]),
        say(kept[0]),
        [0, 1, 2, 3]
          .filter((i) => kinds[i] !== "screen")
          .map(say)
          .join("\n"),
      ]);
      const item = shell(
        lines([
          "export GITHUB_OUTPUT=$(pwd)/outputs.txt",
          ...[0, 1, 2, 3].map((i) => `bash -e -c '${line(i)}'`),
          "cat outputs.txt",
        ]),
        right,
        {
          explanation: `Only what is added to the file that GITHUB_OUTPUT names is an output: ${kept.map((i) => names[i]).join(" and ")}. The others go to a log of their own, or nowhere.`,
          hints: ["Look at where each step sends its line.", ">> adds to a file, and keeps what is there."],
        },
        "Four steps run one after another. What does this session print?",
      );
      return { ...item, wrong };
    },
  }),
  quick({
    id: "ops.ci-artefacts.what-arrives",
    concept: "ops.ci-artefacts",
    slot: "ar-pass",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const [a, b, c] = rng.shuffle(["app.whl", "model.bin", "report.txt", "notes.md", "trace.log", "plot.svg"]);
        const [up, other] = rng.shuffle(["dist", "out", "logs"]);
        const own = rng.pick(["setup.cfg", "run.sh"]);
        const right = [b, c].sort().join("\n");
        const wrong = wrongOnes(right, [
          [a, b, c].sort().join("\n"),
          a,
          [b, c, own].sort().join("\n"),
          own,
          [b, own].sort().join("\n"),
        ]);
        if (wrong.length < 3) return null;
        const item = shell(
          lines([
            "mkdir -p first second store",
            `mkdir first/${other} first/${up}`,
            `echo 1 > first/${other}/${a}`,
            `echo 1 > first/${up}/${b}`,
            `echo 1 > first/${up}/${c}`,
            `echo 1 > second/${own}`,
            `cp -r first/${up} store/result     # upload ${up}/ as result`,
            "rm -r first                         # the first machine is thrown away",
            "cp -r store/result second/got       # download result into got/",
            "ls second/got",
          ]),
          right,
          {
            explanation: `Only ${up} was uploaded, with ${b} and ${c}. ${a} was in ${other}, and is gone with the first machine. ${own} is on the second, but not in the folder that was downloaded.`,
            hints: [
              "Which folder is copied to the store?",
              "What else does the second machine need to have to list it?",
            ],
          },
          "The folders `first` and `second` stand for the machines of two jobs. What does this session print?",
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "ops.ci-artefacts.value-arrives",
    concept: "ops.ci-artefacts",
    slot: "ar-pass",
    seconds: 110,
    make(rng) {
      const major = rng.int(1, 9);
      const minor = rng.int(2, 9);
      const built = rng.int(100, 999);
      const later = rng.int(2, 9) + minor;
      const hand = rng.pick([true, false]);
      return shell(
        lines([
          "mkdir first second",
          `echo ${major}.${minor} > first/VERSION`,
          `echo ${major}.${later} > second/VERSION`,
          `echo "wheel ${major}.${minor} build ${built}" > first/app.whl`,
          "export GITHUB_OUTPUT=$(pwd)/outputs.txt",
          `bash -e -c 'cd first; echo "version=$(cat VERSION)" >> "$GITHUB_OUTPUT"'`,
          "cp first/app.whl second/app.whl",
          hand
            ? `bash -e -c 'cd second; echo "release $(cut -d= -f2 "$GITHUB_OUTPUT")"; cat app.whl'`
            : `bash -e -c 'cd second; echo "release $(cat VERSION)"; cat app.whl'`,
        ]),
        `release ${major}.${hand ? minor : later}\nwheel ${major}.${minor} build ${built}`,
        {
          explanation: hand
            ? `The second job reads the version that the first handed on, ${major}.${minor}, and has the first one's wheel. The two agree, though its own copy of VERSION says ${major}.${later}.`
            : `The second job reads the VERSION of its own checkout, ${major}.${later}, which has moved on, and calls the first one's wheel, ${major}.${minor}, by it. The version should have come with the wheel.`,
          hints: ["Which file does the last step take the version from?", "Which wheel does the second machine have?"],
        },
        "The folders `first` and `second` stand for the machines of two jobs, and the second checked out a newer commit. What does this session print?",
      );
    },
  }),

  // Conditions.
  quick({
    id: "ops.ci-conditions.last-step",
    concept: "ops.ci-conditions",
    slot: "if-after",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const names = rng.shuffle(["Install", "Lint", "Test", "Pack", "Report", "Upload", "Clean"]).slice(0, 5);
        const conditions = ["", ...rng.shuffle(["", "failure()", "always()", rng.pick(["success()", ""])])];
        const fails = rng.int(0, 2);
        if (conditions[fails] === "failure()") return null;
        const ran: string[] = [];
        let failed = false;
        names.forEach((name, i) => {
          const c = conditions[i];
          if (c === "always()" || (c === "failure()" ? failed : !failed)) {
            ran.push(name);
            if (i === fails) failed = true;
          }
        });
        const right = ran.length;
        const wrong = others(right, [fails + 1, 5, 5 - 1, right + 1, right - 1]);
        if (wrong.length < 3 || right === fails + 1) return null;
        return {
          ...number(`The step \`${names[fails]}\` fails. How many of the five steps run, that one included?`, right, {
            code: lines([
              "on: pull_request",
              "jobs:",
              "  check:",
              "    steps:",
              ...names.map(
                (n, i) =>
                  `      - { name: ${n}, run: ./${n.toLowerCase()}.sh${conditions[i] ? `, if: ${conditions[i]}` : ""} }`,
              ),
            ]),
            lang: "yaml",
            run: { ops: `len(steps(shown, "check", fails=["${names[fails]}"])[0])` },
            explanation: `These run: ${ran.join(", ")}. After ${names[fails]} has failed, a step with no if, or with success(), is left out, and one that asks for a failure or for always() runs.`,
            hints: [
              `Everything before ${names[fails]} that asks for no failure runs.`,
              "After it, look at each condition.",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.ci-conditions.how-many-skipped",
    concept: "ops.ci-conditions",
    slot: "if-after",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const jobs = graph(rng, 5);
        const fails = jobs[rng.int(0, 2)].id;
        const ended = results(jobs, fails);
        const right = Object.values(ended).filter((r) => r === "skipped").length;
        const direct = jobs.filter((j) => j.needs.includes(fails)).length;
        if (right < 1 || right === direct) return null;
        const wrong = others(right, [
          direct,
          5 - jobs.findIndex((j) => j.id === fails) - 1,
          4,
          right + 1,
          right - 1,
          0,
        ]);
        if (wrong.length < 3) return null;
        const skipped = jobs.filter((j) => ended[j.id] === "skipped").map((j) => j.id);
        return {
          ...number(`The job \`${fails}\` fails. How many of the five jobs are skipped?`, right, {
            code: workflow(jobs),
            lang: "yaml",
            run: { ops: `sum(r == "skipped" for r in results(shown, ["${fails}"]).values())` },
            explanation: `${skipped.join(", ")}: each needs ${fails}, or needs a job that was skipped for it. The others have no path from ${fails}, and run.`,
            hints: [`Which jobs need ${fails}?`, "And which need those?"],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.ci-conditions.how-many-run",
    concept: "ops.ci-conditions",
    slot: "if-after",
    seconds: 120,
    make(rng) {
      return retry(() => {
        const jobs = graph(rng, 5);
        jobs[3].if = rng.pick(["failure()", "always()"]);
        const last: Job = {
          id: "last",
          needs: [jobs[4].id, jobs[3].id],
          minutes: 1,
          if: rng.pick([undefined, "always()"]),
        };
        const all = [...jobs, last];
        const fails = jobs[rng.int(0, 2)].id;
        const ended = results(all, fails);
        const ran = all.filter((j) => ended[j.id] !== "skipped").map((j) => j.id);
        if (ran.length > 5 || ran.length < 2) return null;
        return number(
          `The job \`${fails}\` fails, and no other job would. How many of the six jobs run, that one included?`,
          ran.length,
          {
            code: workflow(all),
            lang: "yaml",
            run: { ops: `sum(r != "skipped" for r in results(shown, ["${fails}"]).values())` },
            explanation: `These run: ${ran.join(", ")}. A job with no if is skipped once anything before it, however far back, has failed or been skipped. failure() asks for a failure before it, and always() for nothing.`,
            hints: [
              "First find the jobs with no if that have the failed one somewhere before them.",
              "Then look at the ones with a condition of their own.",
              "A skip counts against success() as a failure does.",
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);

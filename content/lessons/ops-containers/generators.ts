import "server-only";
import { number, quick, retry, shell, short, word } from "@/content/make";
import { lines, others, wrongOnes } from "@/content/ops";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const NAMES = ["api", "web", "worker", "search", "tokens", "grader", "queue", "models"];

/** Services with what each depends on, only ever on one further down the list. */
function services(rng: Rng): { name: string; needs: string[] }[] {
  const names = rng.shuffle(["web", "api", "worker", "queue", "db", "cache", "files"]).slice(0, rng.int(5, 6));
  return names.map((name, i) => ({
    name,
    needs: rng
      .shuffle(names.slice(i + 1))
      .slice(0, rng.pick([0, 1, 1, 2]))
      .sort(),
  }));
}

/** Every service that must run for one of them, itself among them. */
function closure(all: { name: string; needs: string[] }[], name: string, found = new Set<string>()): Set<string> {
  found.add(name);
  for (const need of all.find((s) => s.name === name)!.needs) closure(all, need, found);
  return found;
}

const templates: Generator[] = [
  // Containers.
  quick({
    id: "ops.containers.starts",
    concept: "ops.containers",
    slot: "ct-process",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const [a, b] = [rng.int(1, 6), rng.int(1, 6)];
        const removed = rng.pick([true, false]);
        const right = removed ? 1 + b : 1 + a + 1 + b;
        const wrong = others(right, [1 + a + 1 + b, 1 + b, b, a + b, a + b + 1, 1]);
        if (wrong.length < 3) return null;
        const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
        return {
          ...number(
            `The command of an image adds one line to \`/log\` each time it starts. You start a container with \`docker run\` and restart it ${times(a)}. ${
              removed
                ? "You remove it, and start another from the same image with `docker run`"
                : "You stop it, and start the same one again with `docker start`"
            }. That one you restart ${times(b)}. How many lines does \`/log\` have?`,
            right,
            {
              check: removed ? `1 + ${b}` : `1 + ${a} + 1 + ${b}`,
              explanation: removed
                ? `The first container's lines went with it. The second has started 1 + ${b} times.`
                : `It is one container throughout, and its layer stays when it stops: 1 + ${a} + 1 + ${b} = ${right}.`,
              hints: ["Where is /log kept?", "Which of these takes a container's files away: stop, restart or rm?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.containers.status",
    concept: "ops.containers",
    slot: "ct-process",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const name = rng.pick(NAMES);
        const k = rng.int(2, 9);
        const way = rng.pick(["handler", "ignored", "ignored", "init", "kill", "itself"]);
        const wait = rng.int(1, 2);
        const start = (options: string, command: string) =>
          `docker run -d ${options}--name ${name} alpine:3.22 ${command}`;
        const trap = `sh -c 'trap "exit ${k}" TERM; sleep 1000 & wait'`;
        const [typed, right, why]: [string[], number, string] =
          way === "handler"
            ? [
                [start("", trap), `docker stop ${name}`],
                k,
                `The shell has a handler for SIGTERM, set by trap, and it ends with status ${k}. Docker has no need to kill it.`,
              ]
            : way === "ignored"
              ? [
                  [start("", "sleep 1000"), `docker stop -t ${wait} ${name}`],
                  137,
                  `sleep is process 1 and has no handler for SIGTERM, so the signal does nothing. After ${wait} s Docker sends SIGKILL: 128 + 9.`,
                ]
              : way === "init"
                ? [
                    [start("--init ", "sleep 1000"), `docker stop -t ${wait + 2} ${name}`],
                    143,
                    "With --init a small program is process 1, and it passes SIGTERM on to sleep. sleep is not process 1 now, so SIGTERM ends it: 128 + 15.",
                  ]
                : way === "kill"
                  ? [
                      [start("", trap), `docker kill ${name}`],
                      137,
                      "docker kill sends SIGKILL at once, which no handler can catch: 128 + 9.",
                    ]
                  : [
                      [start("", `sh -c 'sleep 0.1; exit ${k}'`), "sleep 1", `docker stop ${name}`],
                      k,
                      `The first process had ended by itself with status ${k} before docker stop was typed, and the container ended with it.`,
                    ];
        const wrong = others(right, [137, 143, k, 0, 1, 128 + k]);
        if (wrong.length < 3) return null;
        return {
          ...number("With which status does the container end?", right, {
            code: lines(typed),
            lang: "text",
            run: {
              docker: lines([
                ...typed.flatMap((line, i) =>
                  i === 0 ? [`${line} > /dev/null`, "sleep 0.4"] : [`${line} > /dev/null`],
                ),
                `docker inspect --format '{{.State.ExitCode}}' ${name}`,
              ]),
            },
            explanation: why,
            hints: [
              "Which process is process 1, and has it a handler for SIGTERM?",
              "A signal gives 128 and its number.",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.containers.stop-times",
    concept: "ops.containers",
    slot: "ct-process",
    seconds: 110,
    make(rng) {
      const quickOne = rng.int(1, 7);
      const slow = rng.int(12, 30);
      const other = rng.int(1, 8);
      const patience = rng.pick([10, 10, 15, 20]);
      const names = rng.shuffle(NAMES).slice(0, 4);
      const tail = Math.min(slow, patience);
      return number(
        `You stop four containers one after another with \`docker stop${patience === 10 ? "" : ` -t ${patience}`}\`. On SIGTERM, \`${names[0]}\` takes ${quickOne} s to finish and ends. \`${names[1]}\` has no handler for SIGTERM. \`${names[2]}\` would need ${slow} s to finish what it is doing. \`${names[3]}\` takes ${other} s. How many seconds pass until the last has ended?`,
        quickOne + patience + tail + other,
        {
          check: `${quickOne} + ${patience} + min(${slow}, ${patience}) + ${other}`,
          explanation: `${names[1]} ignores the signal and is killed after ${patience} s. ${names[2]} ${slow > patience ? `is still busy then, and is killed too` : `finishes in ${slow} s`}. Together ${quickOne} + ${patience} + ${tail} + ${other} = ${quickOne + patience + tail + other}.`,
          hints: [
            "What is the longest that docker stop waits for one container?",
            "They are stopped one after another, so the times add up.",
          ],
        },
      );
    },
  }),

  // Volumes.
  quick({
    id: "ops.volumes.rows",
    concept: "ops.volumes",
    slot: "vol-files",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const n = rng.int(2, 9);
        const kinds = rng.shuffle([
          "-v rows:/data ",
          "-v rows:/data ",
          rng.pick(["-v rows:/data ", "-v test:/data "]),
          "-v test:/data ",
          "",
        ]);
        const mine = kinds.filter((k) => k.includes("rows")).length;
        const right = mine * n;
        const wrong = others(right, [5 * n, n, (mine + 1) * n, (mine - 1) * n, 0]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Each run of \`lab/add\` adds ${n} lines to \`/data/rows\` and ends. How many lines does that file have in the volume \`rows\` afterwards?`,
            right,
            {
              code: lines(kinds.map((k) => `docker run --rm ${k}lab/add`)),
              lang: "text",
              run: {
                docker: lines([
                  `printf 'FROM alpine:3.22\\nCMD ["sh", "-c", "mkdir -p /data; seq ${n} >> /data/rows"]\\n' > Dockerfile`,
                  "docker build -q -t lab/add . > /dev/null",
                  ". ./compose.yaml",
                  "docker run --rm -v rows:/look alpine:3.22 cat /look/rows | wc -l",
                ]),
              },
              explanation: `${mine === 1 ? "One run writes" : `${mine} runs write`} into the volume rows, ${n} lines each. What the others wrote went into another volume, or was lost with the container.`,
              hints: ["Which of the runs have the volume rows at /data?", "Where does a run without -v write?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.volumes.found",
    concept: "ops.volumes",
    slot: "vol-files",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const [a, b] = rng.shuffle(["red", "blue", "green", "amber", "white", "black"]);
        const [one, two] = rng.shuffle(["rows", "cache", "weights", "logs", "runs"]);
        const [p, q] = rng.shuffle(["/data", "/store", "/out", "/work"]);
        const way = rng.pick(["same path", "other path", "other volume", "none"]);
        const mount =
          way === "none"
            ? ""
            : way === "other volume"
              ? `-v ${two}:${p} `
              : `-v ${one}:${way === "other path" ? q : p} `;
        const at = way === "other path" ? rng.pick([p, q]) : p;
        const found = way === "same path" || (way === "other path" && at === q);
        const script = [
          `docker run --rm -v ${one}:${p} alpine:3.22 sh -c 'echo ${a} > ${p}/note; echo ${b} > /note'`,
          `docker run --rm ${mount}alpine:3.22 sh -c 'cat ${at}/note 2> /dev/null || echo none; cat /note 2> /dev/null || echo none'`,
        ];
        const right = `${found ? a : "none"}\nnone`;
        const wrong = wrongOnes(right, [`${a}\n${b}`, `${a}\nnone`, `none\n${b}`, "none\nnone", `${b}\nnone`]);
        if (wrong.length < 3) return null;
        const item = shell(lines(script), right, {
          explanation: `/note was in the first container's own layer, and is gone. ${
            found
              ? `The other file is in the volume ${one}, which the second container has at ${at}.`
              : way === "other path"
                ? `The other file is in the volume ${one}, which the second container has at ${q}, not at ${p}.`
                : way === "other volume"
                  ? `The other file is in the volume ${one}, and the second container has ${two}.`
                  : `The other file is in the volume ${one}, which the second container was not given.`
          }`,
          hints: [
            "Which of the two files does the first container write into a volume?",
            "At which path does the second container have that volume, if at all?",
          ],
        });
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "ops.volumes.covered",
    concept: "ops.volumes",
    slot: "vol-files",
    seconds: 100,
    make(rng) {
      const inImage = rng.int(5, 20);
      const mine = rng.int(2, 20);
      const more = rng.int(1, 6);
      const path = rng.pick(["/app", "/data", "/models", "/site"]);
      const way = rng.pick(["folder", "new", "used"]);
      const start = way === "new" ? inImage : mine;
      return number(
        `An image has ${inImage} files in \`${path}\`. ${
          way === "folder"
            ? `You run it with \`-v ./mine:${path}\`, where your folder \`mine\` has ${mine} files`
            : way === "new"
              ? `Your folder \`mine\` has ${mine} files. You run the image with \`-v kept:${path}\`, where \`kept\` is a volume that does not exist yet`
              : `You run it with \`-v kept:${path}\`, where the volume \`kept\` has ${mine} files from last week`
        }. The container adds ${more} new ${more === 1 ? "file" : "files"} there. All the names are different. How many files does the container see in \`${path}\` now?`,
        start + more,
        {
          check: `${start} + ${more}`,
          explanation:
            way === "folder"
              ? `Your folder covers the image's ${inImage} files. It has ${mine}, and ${more} more: ${start + more}.`
              : way === "new"
                ? `A new, empty volume first gets a copy of what the image has there: ${inImage}, and ${more} more make ${start + more}. Your folder is not mounted at all.`
                : `The volume is not empty, so nothing is copied into it, and it covers the image's ${inImage} files: ${mine} + ${more} = ${start + more}.`,
          hints: [
            "Are the files of the image and of the mount put together?",
            "In which one case are the image's files copied?",
          ],
        },
      );
    },
  }),

  // Networks.
  quick({
    id: "ops.container-networks.address",
    concept: "ops.container-networks",
    slot: "net-names",
    seconds: 60,
    make(rng) {
      const name = rng.pick(NAMES);
      const inside = rng.pick([8000, 5000, 3000, 80, 9000]);
      const outside = inside === 80 ? rng.pick([8081, 8090, 4000]) : inside + rng.pick([1, 10, 81]);
      const fromMachine = rng.pick([true, false]);
      const right = fromMachine ? `localhost:${outside}` : `${name}:${inside}`;
      const all = [`${name}:${inside}`, `${name}:${outside}`, `localhost:${inside}`, `localhost:${outside}`];
      const call = fromMachine
        ? "curl -s --max-time 2 http://$address"
        : "docker run --rm --network lab alpine:3.22 wget -T 2 -qO- http://$address";
      return {
        ...word(
          `The program in the container listens on port ${inside}. Which address does ${
            fromMachine
              ? "a program on the machine itself, outside every container,"
              : "a program in another container on `lab`"
          } call?`,
          right,
          {
            code: lines([
              "docker network create lab",
              `docker run -d --name ${name} --network lab -p ${outside}:${inside} lab/${name}`,
            ]),
            lang: "text",
            run: {
              docker: lines([
                "docker network create lab > /dev/null",
                `docker run -d --name ${name} --network lab -p ${outside}:${inside} alpine:3.22 sh -c 'mkdir /w; echo ok > /w/index.html; httpd -f -p ${inside} -h /w' > /dev/null`,
                "sleep 0.5",
                `for address in ${all.join(" ")}; do ${call} > /dev/null 2>&1 && echo $address; done`,
              ]),
            },
            accept: [`http://${right}`],
            explanation: fromMachine
              ? `The machine reaches a container through a published port, the first number in -p ${outside}:${inside}. It does not know the name ${name}.`
              : `On a network that they share, a container is called by its name, at the port its program listens on. ${outside} is a port of the machine, and localhost would be the caller itself.`,
            hints: ["In -p the machine's port comes first.", "Who knows the container's name, and who does not?"],
          },
        ),
        wrong: all.filter((a) => a !== right),
      };
    },
  }),
  quick({
    id: "ops.container-networks.clash",
    concept: "ops.container-networks",
    slot: "net-names",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const ports = [8080, 8081, 8082, 8083];
        const count = rng.int(4, 5);
        const runs = Array.from({ length: count }, () => ({
          outside: rng.pick([true, true, true, false]) ? rng.pick(ports) : null,
          inside: rng.pick([80, 8000, 80]),
        }));
        const taken = new Set<number>();
        let right = 0;
        for (const { outside } of runs) {
          if (outside !== null && taken.has(outside)) continue;
          if (outside !== null) taken.add(outside);
          right++;
        }
        if (right === count && rng.pick([true, true, false])) return null;
        const wrong = others(right, [count, new Set(runs.map((r) => r.inside)).size, right - 1, taken.size, right + 1]);
        if (wrong.length < 3) return null;
        return {
          ...number("Nothing else is running on the machine. How many of these containers start?", right, {
            code: lines(
              runs.map(
                ({ outside, inside }) =>
                  `docker run -d ${outside === null ? "" : `-p ${outside}:${inside} `}lab/app:${inside}`,
              ),
            ),
            lang: "text",
            run: {
              docker: lines([
                "sed 's#lab.app:[0-9]*#alpine:3.22 sleep 1000#' compose.yaml > runs",
                ". ./runs > /dev/null 2>&1",
                "docker ps -q | wc -l",
              ]),
            },
            explanation:
              right === count
                ? "No port of the machine is asked for twice. The second number is a port of the container, and each container has all of its own."
                : `Only the first number, the machine's port, can be taken already. ${count - right === 1 ? "One container asks" : `${count - right} containers ask`} for a port that is, and ${count - right === 1 ? "does" : "do"} not start.`,
            hints: [
              "Which of the two numbers belongs to the machine?",
              "Can two containers have the same port inside?",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.container-networks.in-reach",
    concept: "ops.container-networks",
    slot: "net-names",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const all = rng.shuffle(["web", "api", "worker", "db", "cache", "search", "queue"]);
        const me = all[0];
        const nets = ["front", "back", "jobs"].map((net) => ({ net, names: rng.shuffle(all).slice(0, rng.int(2, 4)) }));
        const mine = nets.filter((n) => n.names.includes(me));
        if (mine.length !== 2) return null;
        const found = new Set(mine.flatMap((n) => n.names));
        const right = found.size - 1;
        if (right < 2) return null;
        return number(
          `Containers are on these networks. ${nets.map(({ net, names }) => `\`${net}\`: ${names.join(", ")}`).join(". ")}. How many other containers can \`${me}\` reach by name?`,
          right,
          {
            check: `len(${mine.map((n) => `{${n.names.map((x) => `"${x}"`).join(", ")}}`).join(" | ")}) - 1`,
            explanation: `${me} is on ${mine.map((n) => n.net).join(" and ")}, and reaches ${[...found].filter((n) => n !== me).join(", ")}. Each counts once, even on both networks.`,
            hints: [`Which networks is ${me} on?`, "A container on both of them is still one container."],
          },
        );
      });
    },
  }),

  // Compose.
  quick({
    id: "ops.compose.how-many-start",
    concept: "ops.compose",
    slot: "cmp-up",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const all = services(rng);
        const wanted = all[rng.int(0, 1)];
        const needed = closure(all, wanted.name);
        const right = needed.size;
        if (right < 2) return null;
        const wrong = others(right, [all.length, wanted.needs.length + 1, 1, right - 1, right + 1]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Nothing is running. You type \`docker compose up -d ${wanted.name}\`. How many containers are running then?`,
            right,
            {
              code: lines([
                "services:",
                ...all.flatMap(({ name, needs }) => [
                  `  ${name}:`,
                  "    image: alpine:3.22",
                  "    command: sleep 1000",
                  ...(needs.length ? [`    depends_on: [${needs.join(", ")}]`] : []),
                ]),
              ]),
              lang: "yaml",
              run: {
                docker: lines([`docker compose up -d ${wanted.name} 2> /dev/null`, "docker compose ps -q | wc -l"]),
              },
              explanation: `${wanted.name} starts with all that it needs, and all that those need: ${[...needed].join(", ")}. Nothing that depends on ${wanted.name} is started.`,
              hints: ["Begin with the service that was named, and add what it depends on.", "What do those depend on?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.compose.rows-left",
    concept: "ops.compose",
    slot: "cmp-up",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [a, b, c] = [rng.int(2, 9) * 10, rng.int(2, 9) * 10, rng.int(2, 9) * 10];
        const [first, second] = rng.pick([
          ["docker compose down", "docker compose down -v"],
          ["docker compose down -v", "docker compose down"],
          ["docker compose stop", "docker compose down -v"],
          ["docker compose down", "docker compose restart"],
          ["docker compose down -v", "docker compose restart"],
        ]);
        const after = first.endsWith("-v") ? b : a + b;
        const right = (second.endsWith("-v") ? 0 : after) + c;
        const wrong = others(right, [a + b + c, b + c, c, a + c, 0, a + b]);
        if (wrong.length < 3) return null;
        const keep = (cmd: string) =>
          cmd.endsWith("-v") ? "deletes the volume and its rows" : "leaves the volume as it is";
        return {
          ...number(
            `A database keeps its files in a named volume of the Compose file. You add ${a} rows, type \`${first}\` and \`docker compose up -d\`, and add ${b} rows. Then you type \`${second}\` and \`docker compose up -d\`, and add ${c}. How many rows are there?`,
            right,
            {
              check: `${[...(first.endsWith("-v") || second.endsWith("-v") ? [] : [a]), ...(second.endsWith("-v") ? [] : [b]), c].join(" + ")}`,
              explanation: `${first} ${keep(first)}, and ${second} ${keep(second)}. What is left is ${right}.`,
              hints: [
                "Containers come and go here. When does the volume go?",
                "Only one form of down deletes volumes.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.compose.ready-at",
    concept: "ops.compose",
    slot: "cmp-up",
    seconds: 120,
    make(rng) {
      const [db, cache, migrate, api] = [rng.int(4, 15), rng.int(2, 25), rng.int(2, 12), rng.int(1, 6)];
      const waits = rng.pick([true, false]);
      const start = waits ? Math.max(db + migrate, cache) : db + migrate;
      return number(
        `\`db\` is healthy ${db} s after it starts, and \`cache\` ${cache} s after. \`migrate\` waits until \`db\` is healthy and then runs for ${migrate} s. \`api\` waits until \`migrate\` has finished and until \`cache\` ${waits ? "is healthy" : "has started"}, and is healthy ${api} s after it starts. How many seconds after \`docker compose up\` is \`api\` healthy?`,
        start + api,
        {
          check: `max(${db} + ${migrate}, ${waits ? cache : 0}) + ${api}`,
          explanation: `migrate has finished at ${db} + ${migrate} = ${db + migrate}. cache ${waits ? `is healthy at ${cache}` : "starts at 0, and nothing waits for it to be healthy"}. So api starts at ${start} and is healthy at ${start + api}.`,
          hints: [
            "db and cache start at once.",
            "api starts at the later of the two things that it waits for.",
            ...(waits ? [] : ["Has started is not the same as is healthy."]),
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);

import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  copyFileSync,
  writeFileSync,
  chmodSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { shellEnv, type ShellResult } from "./shell";

/**
 * Runs a session that uses `docker` in real Docker, as a learner would type
 * it, in an empty folder of its own: the check behind every question on
 * images, containers and Compose, and their visuals. Nothing is pulled:
 * the images the questions start from, such as alpine:3.22 and
 * python:3.14-slim, are stood in for by one made here from busybox, whose
 * `pip` and `apt-get` only write a file for each package they are given.
 * Sessions run one at a time, and whatever a session makes is removed when
 * it ends, with anything else that was made meanwhile, and the build cache
 * is emptied now and then. So these checks run in CI, whose machine is thrown
 * away, and elsewhere only when BEDROCK_DOCKER=1 says that this machine's
 * Docker may be used so.
 */

const BUSYBOX = "/bin/busybox";
export const hasDocker =
  Boolean(process.env.CI || process.env.BEDROCK_DOCKER === "1") &&
  spawnSync("docker", ["info"], { stdio: "ignore" }).status === 0 &&
  existsSync(BUSYBOX);

/** The images the questions build on: each name is a stand-in's. */
const STAND_INS = ["alpine:3.22", "python:3.14-slim", "python:3.14", "ubuntu:24.04", "node:24-slim", "gcc:15"];
/** What a stand-in is called on this machine, so that a real image of its name is left alone. */
const LOCAL = "bedrock.test";

const isStandIn = new RegExp(`(?<![\\w./-])(${STAND_INS.map((n) => n.replace(".", "\\.")).join("|")})(?![\\w.-])`, "g");

const STUBS: Record<string, string> = {
  pip: '#!/bin/sh\nmkdir -p /site-packages\necho "$@" >> /site-packages/installed\nfor f in "$@"; do [ -f "$f" ] && cat "$f" >> /site-packages/installed; done\nexit 0\n',
  "apt-get": '#!/bin/sh\necho "$@" >> /apt.log\n',
  python: '#!/bin/sh\necho "python $*"\n',
  npm: '#!/bin/sh\nmkdir -p node_modules\necho "$@" >> node_modules/installed\n',
};

let root: string | null = null;

/** The folder of files every stand-in holds, made once. */
function rootFiles(): string {
  if (root) return root;
  root = join(mkdtempSync(join(tmpdir(), "bedrock-image-")), "root");
  for (const dir of ["bin", "tmp", "etc", "root", "usr/local/bin"]) mkdirSync(join(root, dir), { recursive: true });
  copyFileSync(BUSYBOX, join(root, "bin/busybox"));
  const names = spawnSync(BUSYBOX, ["--list"], { encoding: "utf8" }).stdout.trim().split("\n");
  for (const name of names) if (name !== "busybox") symlinkSync("busybox", join(root, "bin", name));
  writeFileSync(join(root, "etc/passwd"), "root:x:0:0:root:/root:/bin/sh\napp:x:1000:1000:app:/tmp:/bin/sh\n");
  for (const [name, text] of Object.entries(STUBS)) {
    writeFileSync(join(root, "usr/local/bin", name), text);
    chmodSync(join(root, "usr/local/bin", name), 0o755);
  }
  return root;
}

/**
 * Makes a stand-in for the image `name`, for one session. A file in it names
 * the session and the image, so that its layer is unlike any other's: Docker
 * may know a base by its layers alone, and a build would then find in the
 * cache the steps that another session, or a stage on another image, ran.
 */
function makeStandIn(name: string, session: string) {
  const files = rootFiles();
  writeFileSync(join(files, "etc/stand-in"), `${name} ${session}\n`);
  const tar = join(files, "..", "root.tar");
  spawnSync("tar", ["-C", files, "-cf", tar, "."]);
  const settings = ["ENV PATH=/usr/local/bin:/bin", 'CMD ["sh"]'].flatMap((line) => ["-c", line]);
  spawnSync("docker", ["import", ...settings, tar, `${LOCAL}/${name}`]);
}

/**
 * What a check's session may use besides Docker itself, so that it can ask
 * what a build did: `ran` builds the folder's Dockerfile and prints how many
 * of its instructions ran, those found in the cache left out; `ran_lines`
 * prints them, one to a line; `megabytes` prints the size of an image's
 * layers above its base, in whole megabytes.
 */
const HELPERS = String.raw`
ran_lines() {
  docker build --progress=plain -t bedrock-check "$@" . 2>&1 | awk '
    /^#[0-9]+ \[.*[0-9]+\/[0-9]+\] / { if (!($1 in at)) { at[$1] = ++n; id[n] = $1 }
      line = $0; sub(/^#[0-9]+ \[[^]]*\] /, "", line); text[$1] = line }
    /^#[0-9]+ CACHED/ { cached[$1] = 1 }
    /^ERROR/ { print; }
    END { for (i = 1; i <= n; i++) if (!(id[i] in cached) && text[id[i]] !~ /^FROM /) print text[id[i]] }'
}
ran() { ran_lines "$@" | wc -l | tr -d ' '; }
megabytes() {
  docker history --no-trunc --human=false --format '{{.Size}}|{{.Comment}}' "$1" |
    awk -F'|' '$2 !~ /^Imported/ { total += $1 } END { printf "%.0f\n", total / 1000000 }'
}
`;

const listed = (args: string[]) =>
  new Set(spawnSync("docker", args, { encoding: "utf8" }).stdout.split("\n").filter(Boolean));

const LISTS = {
  container: ["ps", "-aq", "--no-trunc"],
  volume: ["volume", "ls", "-q"],
  network: ["network", "ls", "-q", "--no-trunc"],
  image: ["image", "ls", "-q", "--no-trunc"],
} as const;
type Kind = keyof typeof LISTS;
const KINDS = Object.keys(LISTS) as Kind[];
const REMOVES: Record<Kind, string[]> = {
  container: ["rm", "-fv"],
  volume: ["volume", "rm", "-f"],
  network: ["network", "rm"],
  image: ["image", "rm", "-f"],
};

export type DockerJob = {
  script: string;
  /** A file saved in the folder before the session starts, such as a Dockerfile. */
  file?: { name: string; text: string };
};

let sessions = 0;

async function runOne({ script, file }: DockerJob): Promise<ShellResult> {
  const home = mkdtempSync(join(tmpdir(), "bedrock-docker-"));
  const work = join(home, "work");
  mkdirSync(work);
  const local = (text: string) => text.replace(isStandIn, `${LOCAL}/$1`);
  const used = new Set([...`${script}\n${file?.text ?? ""}`.matchAll(isStandIn)].map((m) => m[1]));
  const before = Object.fromEntries(KINDS.map((k) => [k, listed([...LISTS[k]])])) as Record<Kind, Set<string>>;
  const session = `${process.pid}-${++sessions}`;
  for (const name of used) makeStandIn(name, session);
  if (file) writeFileSync(join(work, file.name), local(file.text));
  try {
    return await new Promise((resolve) => {
      const env = { ...shellEnv(home), ...(process.env.DOCKER_HOST ? { DOCKER_HOST: process.env.DOCKER_HOST } : {}) };
      const child = spawn("bash", ["--noprofile", "--norc", "-c", `${HELPERS}\n${local(script)}`], {
        cwd: work,
        env,
        timeout: 60_000,
      });
      let stdout = "";
      let stderr = "";
      child.stdout.setEncoding("utf8").on("data", (d: string) => (stdout += d));
      child.stderr.setEncoding("utf8").on("data", (d: string) => (stderr += d));
      child.on("close", (status) => resolve({ stdout, stderr, status }));
    });
  } finally {
    for (const kind of KINDS) {
      const made = [...listed([...LISTS[kind]])].filter((id) => !before[kind].has(id));
      if (made.length) spawnSync("docker", [...REMOVES[kind], ...made], { stdio: "ignore" });
    }
    // Layers that a build made and then deleted stay in the cache, and would fill the disk.
    if (sessions % 20 === 0) spawnSync("docker", ["builder", "prune", "-af"], { stdio: "ignore" });
    rmSync(home, { recursive: true, force: true });
  }
}

let last: Promise<unknown> = Promise.resolve();

/** Runs one session once every session before it has ended. */
export function runDocker(job: DockerJob): Promise<ShellResult> {
  const next = last.then(() => runOne(job));
  last = next.catch(() => undefined);
  return next;
}

/** Whether a terminal session needs Docker to run. */
export const usesDocker = (script: string) => /^\s*(?:.*[|;&(]\s*)?docker\s/m.test(script);

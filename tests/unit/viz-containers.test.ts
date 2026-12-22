import { describe, expect, it } from "vitest";
import { capstoneSpec } from "@/content/capstones";
import { isCodePart } from "@/content/capstones/types";
import { commands, MOUNTS, moments } from "@/lib/viz/container-files";
import { CHANGES, DOCKERFILE_NAMES, DOCKERFILES, dockerfile, FILES, rebuild } from "@/lib/viz/layer-cache";
import { hasDocker, runDocker } from "./support/docker";
import { runPython } from "./support/python";

/** The visuals on images and containers, and the capstone's image builder, against real Docker (./support/docker.ts). */

const write = (name: string, text: string) => `cat > ${name} <<'EOF'\n${text.trimEnd()}\nEOF`;

describe.skipIf(!hasDocker && !process.env.CI)("which steps of a build run again", () => {
  for (const name of DOCKERFILE_NAMES)
    it(`is as Docker has it, with ${name}, whatever changed`, async () => {
      expect(hasDocker).toBe(true);
      const { ignored } = DOCKERFILES[name];
      const start = [
        ...Object.entries(FILES).map(([file, text]) => write(file, text)),
        write("Dockerfile", dockerfile(name, "nothing")),
        ...(ignored.length > 0 ? [write(".dockerignore", ignored.join("\n"))] : []),
      ];
      const sessions = CHANGES.map((change) =>
        runDocker({
          script: [
            ...start,
            "ran_lines > /dev/null",
            change === "the pip line"
              ? write("Dockerfile", dockerfile(name, change))
              : change === "nothing"
                ? "touch app.py"
                : `echo more >> ${change}`,
            "ran_lines",
          ].join("\n"),
        }),
      );
      for (const [i, change] of CHANGES.entries()) {
        const { stdout, stderr } = await sessions[i];
        expect(stderr).toBe("");
        const mine = rebuild(name, change).filter((s) => s.runs);
        expect(stdout, change).toBe(mine.map((s) => `${s.text}\n`).join(""));
      }
    }, 60_000);
});

describe.skipIf(!hasDocker && !process.env.CI)("what a container sees, and what outlives it", () => {
  for (const mount of MOUNTS)
    it(`is as Docker has it, with ${mount} mounted at /data`, async () => {
      expect(hasDocker).toBe(true);
      // The files the running container sees at /data and /tmp, and those left in the volume or the folder.
      const look = (name: string) => [
        `docker exec ${name} find /data /tmp -type f 2> /dev/null | sort`,
        "echo --",
        mount === "a volume"
          ? "docker run --rm -v rows:/look alpine:3.22 ls /look"
          : mount === "a folder"
            ? "ls mine"
            : "docker volume ls -q",
        "echo ==",
      ];
      const { stdout, stderr } = await runDocker({
        script: [
          write("Dockerfile", 'FROM alpine:3.22\nRUN mkdir /data && echo 1 > /data/seed\nCMD ["sleep", "1000"]'),
          "mkdir mine && touch mine/yours",
          "docker build -q -t lab/app . > /dev/null",
          ...commands(mount).flatMap((command, i) => [
            `${command.replace("restart", "restart -t 0")} > /dev/null`,
            ...look(i === 4 ? "two" : "one"),
          ]),
        ].join("\n"),
      });
      expect(stderr).toBe("");
      const mine = moments(mount).map(({ seen, outside }) =>
        [...(seen ?? []).map((f) => f.path), "--", ...outside, "==", ""].join("\n"),
      );
      expect(stdout).toBe(mine.join(""));
    }, 60_000);
});

describe.skipIf(!hasDocker && !process.env.CI)("the capstone's image builder", () => {
  const FILES = {
    "app.py": "print(1)",
    "needs.txt": "fast",
    "README.md": "read me",
    ".env": "secret",
    ".dockerignore": ".env",
  };
  const COMMANDS = {
    "echo fast > /lib && echo big > /tmp/big": { "/lib": "fast", "/tmp/big": "big" },
    "rm /tmp/big": { "/tmp/big": null },
    "echo tool > /out": { "/out": "tool" },
  };
  const GOOD = [
    "FROM alpine:3.22",
    "COPY needs.txt /app/needs.txt",
    "RUN echo fast > /lib && echo big > /tmp/big",
    "RUN rm /tmp/big",
    "COPY . /app/",
  ];
  const STAGES = [
    "FROM alpine:3.22 AS build",
    "COPY . /src/",
    "RUN echo tool > /out",
    "FROM alpine:3.22",
    "COPY --from=build /out /tool",
    "RUN rm /tmp/big",
  ];
  /** The builds in turn, each of a Dockerfile after one more change to the folder. */
  const BUILDS: [string[], string, string][] = [
    [GOOD, "app.py", "print(1)"],
    [GOOD, "app.py", "print(2)"],
    [GOOD, ".env", "another"],
    [GOOD, "needs.txt", "faster"],
    [GOOD, "app.py", "print(2)"],
    [STAGES.slice(0, 5), "app.py", "print(2)"],
    [STAGES.slice(0, 5), "README.md", "more"],
  ];

  it("runs the steps that real Docker runs, build after build, and leaves the same files", async () => {
    expect(hasDocker).toBe(true);
    const part = capstoneSpec("software-10")!.parts.find((p) => p.id === "image")!;
    if (!isCodePart(part)) throw new Error("a program");
    const builds = BUILDS.map(([file, name, text]) => [file.join("\n"), name, text]);
    const [model] = runPython([
      {
        code: `${part.solution}
import json
folder = json.loads(${JSON.stringify(JSON.stringify(FILES))})
builder = Builder({"alpine:3.22": {}}, json.loads(${JSON.stringify(JSON.stringify(COMMANDS))}))
found = []
for dockerfile, name, text in json.loads(${JSON.stringify(JSON.stringify(builds))}):
    folder[name] = text
    built = builder.build(dockerfile, folder)
    found.append(built["ran"] + ["--"] + sorted(built["files"]))
`,
        value: "found",
      },
    ]);
    expect(model.value?.ok, JSON.stringify(model.value)).toBe(true);
    const { stdout, stderr } = await runDocker({
      script: [
        "mkdir folder && cd folder",
        ...Object.entries(FILES).map(([name, text]) => `printf %s '${text}' > ${name}`),
        ...BUILDS.flatMap(([file, name, text]) => [
          `printf %s '${text}' > ${name}`,
          // The Dockerfile is kept out of the folder, as the capstone's is.
          `cat > ../Dockerfile <<'EOF'\n${file.join("\n")}\nEOF`,
          "ran_lines -f ../Dockerfile",
          "echo --",
          "docker run --rm bedrock-check find /app /lib /tmp /tool /out /src -type f 2> /dev/null | sort",
          "echo ==",
        ]),
      ].join("\n"),
    });
    expect(stderr).toBe("");
    const real = stdout
      .split("==\n")
      .slice(0, -1)
      .map((built) => built.trimEnd().split("\n"));
    expect(real).toEqual(model.value?.ok && model.value.json);
  }, 60_000);
});

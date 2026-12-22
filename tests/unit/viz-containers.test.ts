import { describe, expect, it } from "vitest";
import { commands, MOUNTS, moments } from "@/lib/viz/container-files";
import { CHANGES, DOCKERFILE_NAMES, DOCKERFILES, dockerfile, FILES, rebuild } from "@/lib/viz/layer-cache";
import { hasDocker, runDocker } from "./support/docker";

/** The visuals on images and containers, against real Docker (./support/docker.ts). */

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

import { describe, expect, it } from "vitest";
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

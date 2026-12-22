/**
 * Which steps of a Docker build run again after a change, for the lesson on
 * images: a step is taken from the cache if the one before it was and its
 * own input is the same. tests/unit/viz-containers.test.ts builds every Dockerfile
 * here in real Docker, before and after every change, and compares.
 */

/** What the folder holds: each file and its text. */
export const FILES: Record<string, string> = {
  "app.py": "print('serving')",
  "requirements.txt": "fastapi==0.136.1",
  "README.md": "How to run it.",
};

export const CHANGES = ["nothing", "app.py", "requirements.txt", "README.md", "the pip line"] as const;
export type Change = (typeof CHANGES)[number];

type Step = { text: string; seconds: number; reads?: "all" | string[] };

const PIP: Step = { text: "RUN pip install -r requirements.txt", seconds: 85 };
const ALL: Step = { text: "COPY . .", seconds: 1, reads: "all" };
const LIST: Step = { text: "COPY requirements.txt .", seconds: 1, reads: ["requirements.txt"] };
const FOLDER: Step = { text: "WORKDIR /app", seconds: 0 };

export const DOCKERFILES = {
  "all at once": { steps: [FOLDER, ALL, PIP], ignored: [] as string[] },
  "requirements first": { steps: [FOLDER, LIST, PIP, ALL], ignored: [] as string[] },
  "and README ignored": { steps: [FOLDER, LIST, PIP, ALL], ignored: ["README.md"] },
} satisfies Record<string, { steps: Step[]; ignored: string[] }>;
export type DockerfileName = keyof typeof DOCKERFILES;
export const DOCKERFILE_NAMES = Object.keys(DOCKERFILES) as DockerfileName[];

/** The text of a step once the change is made: only the pip line can differ. */
const textAfter = (step: Step, change: Change) =>
  step === PIP && change === "the pip line" ? step.text.replace("install", "install --no-cache-dir") : step.text;

/** The file as Docker reads it, after a change to it, or none. */
export const dockerfile = (name: DockerfileName, change: Change) =>
  [
    "FROM python:3.14-slim",
    ...DOCKERFILES[name].steps.map((s) => textAfter(s, change)),
    'CMD ["python", "app.py"]',
  ].join("\n") + "\n";

/** Each step of the second build, and whether it runs or comes from the cache. */
export function rebuild(name: DockerfileName, change: Change): { text: string; seconds: number; runs: boolean }[] {
  const { steps, ignored } = DOCKERFILES[name];
  let runs = false;
  return steps.map((step) => {
    const text = textAfter(step, change);
    // The Dockerfile is in the folder too, so COPY . . sees a change to one of its lines.
    const reads =
      step.reads === "all" ? CHANGES.filter((c) => c !== "nothing" && !ignored.includes(c)) : (step.reads ?? []);
    runs ||= text !== step.text || reads.includes(change);
    return { text, seconds: step.seconds, runs };
  });
}

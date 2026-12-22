import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ops-ci-speed",
  title: "Fast CI",
  dek: "Everyone on the team waits for the checks, many times a day. Learn to run one job over many versions without writing it out, to keep what does not change from one run to the next, and to find the few minutes that decide how long all of it takes.",
  minutes: 50,
  teaches: [
    {
      id: "ops.ci-matrices",
      title:
        "Matrices: strategy.matrix gives a job several lists of values, and the job runs once for each combination, so the numbers multiply; exclude takes combinations out; include adds a value to every combination it does not contradict, or a new combination when it fits none; one that fails cancels the rest unless fail-fast is false; and each run is a check of its own name, such as test (3.14, linux)",
    },
    {
      id: "ops.ci-caching",
      title:
        "Caches: files kept from one run to the next under a key; the key is made of everything that decides the files, such as the system, the Python version and a hash of the lockfile; an exact hit is used as it is and not saved again; on a miss a restore key, a prefix, brings the newest cache that begins with it, to be brought up to date and saved under the new key; a run sees caches of its own branch and of main; a cache may vanish, so a job must work without it",
    },
    {
      id: "ops.ci-speed",
      title:
        "Keeping it fast: the wait is the longest path through the jobs, so only shortening that path helps; tests split into shards take the setup and then the slowest shard, so split them by time and not by number; a shard costs its setup again; put cheap checks first, cancel the run of a commit that has been replaced, and leave out tests that a change cannot affect, but only when a later full run stands behind it",
    },
  ],
  requires: ["ops.ci-pipelines", "ops.ci-artefacts", "ops.ci-conditions", "conc.amdahl"],
  revisits: [
    "ops.branch-protection",
    "ops.merge-queues",
    "ops.code-owners",
    "net.caching",
    "py.git-objects",
    "ds.greedy",
  ],
  links: [
    {
      type: "applies",
      from: "conc.amdahl",
      to: "ops.ci-speed",
      note: "The setup of each shard is the part that does not shrink. Tests of 40 minutes behind a setup of 3 never take less than 3, however many machines share them.",
    },
    {
      type: "contrasts",
      from: "net.caching",
      to: "ops.ci-caching",
      note: "An HTTP cache keeps a response for a time and may be stale. A CI cache is kept under a hash of what went into it, so a new input has a new key, and nothing goes stale.",
    },
    {
      type: "applies",
      from: "py.git-objects",
      to: "ops.ci-caching",
      note: "Git names an object by a hash of what it holds. A cache key does the same with the files that decide a build, and for the same reason: the same name means the same thing.",
    },
    {
      type: "contrasts",
      from: "ops.ci-artefacts",
      to: "ops.ci-caching",
      note: "An artefact is a result that a later job must have, and it is an error if it is not there. A cache only saves time, and may be gone tomorrow.",
    },
  ],
});

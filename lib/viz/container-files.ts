/**
 * Where a container's files are, step by step, with nothing, a volume or a
 * folder mounted at /data, for the lesson on running containers.
 * tests/unit/viz-containers.test.ts takes the same steps in real Docker and
 * compares what the container sees and what is left outside it.
 */

export const MOUNTS = ["nothing", "a volume", "a folder"] as const;
export type Mount = (typeof MOUNTS)[number];

export type Place = "the image" | "the container's layer" | "the volume" | "your folder";
export type File = { path: string; place: Place };

/** The option that each kind of mount adds to docker run. */
const OPTION: Record<Mount, string> = {
  nothing: "",
  "a volume": " -v rows:/data",
  "a folder": " -v ./mine:/data",
};

/** What is typed at each step. */
export const commands = (mount: Mount) => [
  `docker run -d --name one${OPTION[mount]} lab/app`,
  "docker exec one sh -c 'touch /data/rows /tmp/notes'",
  "docker restart one",
  "docker rm -f one",
  `docker run -d --name two${OPTION[mount]} lab/app`,
];

export type Moment = {
  /** The files that the running container sees, or null when none is running. */
  seen: File[] | null;
  /** The files kept outside every container, in the volume or the folder. */
  outside: string[];
};

/** What there is after each of the five steps. */
export function moments(mount: Mount): Moment[] {
  const place: Place = mount === "a volume" ? "the volume" : "your folder";
  // A new, empty volume first gets a copy of what the image has there; a folder covers it.
  const kept = mount === "a volume" ? ["seed"] : mount === "a folder" ? ["yours"] : [];
  const at = (written: string[], kept: string[]): File[] =>
    [
      ...(mount === "nothing"
        ? [{ path: "/data/seed", place: "the image" as Place }]
        : kept.map((name) => ({ path: `/data/${name}`, place }))),
      ...written.map((path) => ({ path, place: "the container's layer" as Place })),
    ].sort((a, b) => (a.path < b.path ? -1 : 1));
  const after = mount === "nothing" ? [] : ["rows", ...kept].sort();
  const written = {
    seen: at(mount === "nothing" ? ["/data/rows", "/tmp/notes"] : ["/tmp/notes"], after),
    outside: after,
  };
  return [
    { seen: at([], kept), outside: kept },
    written,
    written,
    { seen: null, outside: after },
    { seen: at([], after), outside: after },
  ];
}

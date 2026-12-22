"use client";

import { useState } from "react";
import { commands, type File, type Mount, MOUNTS, moments } from "@/lib/viz/container-files";
import { Choice, Label, Steps } from "./controls";

const WORDS: Record<Mount, string[]> = {
  nothing: [
    "The container sees the image's files. Its own layer is empty.",
    "Both files go into the container's own layer.",
    "It stopped and started again, and it is the same container with the same layer.",
    "The container is gone, and its layer with it. Both files are lost.",
    "A new container begins with the image's files and an empty layer.",
  ],
  "a volume": [
    "The volume was new and empty, so it first got a copy of what the image has at /data.",
    "/data/rows goes into the volume. /tmp is not mounted, so the notes go into the container's layer.",
    "It is the same container, with the same layer and the same volume.",
    "The container is gone, and the notes with it. The volume is still there.",
    "The new container has the same volume at /data, and finds the rows. The notes are lost.",
  ],
  "a folder": [
    "Your folder covers what the image has at /data. The seed is still in the image, and nobody sees it.",
    "/data/rows goes into your folder, where you can open it. The notes go into the container's layer.",
    "It is the same container, with the same layer and the same folder.",
    "The container is gone, and the notes with it. Your folder is as it was left.",
    "The new container has your folder at /data, and finds the rows.",
  ],
};

/**
 * What a container sees and what outlives it, through a run, a write, a
 * restart, a removal and a second run. Built for the lesson on running
 * containers.
 */
export function ContainerFiles() {
  const [mount, setMount] = useState<Mount>("nothing");
  const [at, setAt] = useState(0);
  const typed = commands(mount);
  const { seen, outside } = moments(mount)[at];
  return (
    <div className="flex flex-col gap-4">
      <Choice label="What is mounted at /data" options={MOUNTS} value={mount} onChange={setMount} />
      <Steps
        step={at}
        count={typed.length}
        onStep={setAt}
        next="Next command"
        where={`Command ${at + 1} of ${typed.length}`}
      />
      <pre className="overflow-x-auto border border-hairline px-3 py-2 font-mono text-small text-ink">
        <code>{typed[at]}</code>
      </pre>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>What the container sees</Label>
          {seen === null ? (
            <p className="border border-hairline px-3 py-1.5 text-small text-ink-secondary">There is no container.</p>
          ) : (
            <Files files={seen} />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Label>{mount === "a folder" ? "In your folder" : "In the volume"}</Label>
          {mount === "nothing" ? (
            <p className="border border-hairline px-3 py-1.5 text-small text-ink-secondary">There is no volume.</p>
          ) : (
            <Files files={outside.map((path) => ({ path, place: null }))} />
          )}
        </div>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {WORDS[mount][at]}
      </p>
    </div>
  );
}

/** Files one to a line, each with where it is kept; the ones that a removal would take with it are filled. */
function Files({ files }: { files: { path: string; place: File["place"] | null }[] }) {
  return (
    <ul className="border border-hairline font-mono text-small">
      {files.map(({ path, place }) => (
        <li
          key={path}
          className={`flex flex-wrap justify-between gap-x-4 px-3 py-1.5 transition-colors duration-150 ease-standard ${
            place === "the container's layer" ? "bg-active-fill text-active-ink" : "text-ink-secondary"
          }`}
        >
          <span>{path}</span>
          {place && <span>{place}</span>}
        </li>
      ))}
    </ul>
  );
}

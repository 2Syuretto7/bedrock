"use client";

import { useState } from "react";
import {
  type Change,
  CHANGES,
  DOCKERFILE_NAMES,
  type DockerfileName,
  DOCKERFILES,
  rebuild,
} from "@/lib/viz/layer-cache";
import { Choice, Label, Readout, Reading } from "./controls";

/**
 * A Dockerfile built a second time after a change: which steps come from
 * the cache, which run again, and what that costs. Built for the lesson on
 * images.
 */
export function LayerCache() {
  const [name, setName] = useState<DockerfileName>("all at once");
  const [change, setChange] = useState<Change>("nothing");
  const steps = rebuild(name, change);
  const first = steps.find((s) => s.runs);
  const seconds = steps.reduce((n, s) => n + (s.runs ? s.seconds : 0), 0);
  const { ignored } = DOCKERFILES[name];
  return (
    <div className="flex flex-col gap-4">
      <Choice label="The Dockerfile" options={DOCKERFILE_NAMES} value={name} onChange={setName} />
      <Choice label="What changed since the last build" options={CHANGES} value={change} onChange={setChange} />
      <div className="flex flex-col gap-2">
        <Label>The build, step by step</Label>
        <ol className="border border-hairline font-mono text-small">
          <li className="flex flex-wrap justify-between gap-x-4 px-3 py-1.5 text-ink-secondary">
            <span>FROM python:3.14-slim</span>
            <span>is there</span>
          </li>
          {steps.map((step) => (
            <li
              key={step.text}
              className={`flex flex-wrap justify-between gap-x-4 px-3 py-1.5 transition-colors duration-150 ease-standard ${
                step.runs ? "bg-active-fill text-active-ink" : "text-ink-secondary"
              }`}
            >
              <span className="min-w-0 break-words">{step.text}</span>
              <span>{step.runs ? `runs, ${step.seconds} s` : "from the cache"}</span>
            </li>
          ))}
        </ol>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Steps that run">{steps.filter((s) => s.runs).length}</Reading>
        <Reading label="Seconds">{seconds}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {first
          ? `The first step whose input changed is ${first.text}, and every step from it on runs again.${
              change === "the pip line" && first.text === "COPY . ."
                ? " The Dockerfile lies in the folder too, so a change to one of its lines is a change to what COPY . . reads."
                : ""
            }`
          : change === "nothing"
            ? "No input changed, so every step is the one from last time."
            : ignored.includes(change)
              ? `${change} is in .dockerignore, so the build never sees it, and nothing it sees has changed.`
              : "No step has this as its input."}
      </p>
    </div>
  );
}

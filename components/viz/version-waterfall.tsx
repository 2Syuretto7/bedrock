"use client";

import { useState } from "react";
import { finished, TRIP, type Version, VERSIONS, waterfall } from "@/lib/viz/http";
import { Choice, Readout, Reading, Slider } from "./controls";
import { TimeBars } from "./time-bars";

const LOSS = ["none", "of file 1"] as const;
/** The clock runs to the longest the choices can take. */
const LONGEST = (files: number) => finished(waterfall(VERSIONS[0], files, true).fetched);

/**
 * The same small files fetched by each version of HTTP: how requests wait
 * their turn or share a connection, and whom one lost packet holds up.
 * Built for the lesson on DNS, HTTP and TLS.
 */
export function VersionWaterfall() {
  const [version, setVersion] = useState<Version>(VERSIONS[0]);
  const [files, setFiles] = useState(8);
  const [loss, setLoss] = useState<(typeof LOSS)[number]>(LOSS[0]);
  const { setup, fetched } = waterfall(version, files, loss === LOSS[1]);
  const clean = waterfall(version, files, false).fetched;
  const delayed = fetched.filter((f, i) => f.to > clean[i].to).length;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Version" options={VERSIONS} value={version} onChange={setVersion} />
      <Slider label="Files" value={files} min={2} max={10} onChange={setFiles} />
      <Choice label="A lost packet" options={LOSS} value={loss} onChange={setLoss} />
      <TimeBars
        label={`${files} files by ${version}`}
        end={LONGEST(files)}
        rows={fetched.map((f) => ({
          name: `file ${f.file}`,
          bars: [
            { from: f.asked, to: f.from, kind: "wait" },
            { from: f.from, to: f.to, kind: "work" },
          ],
        }))}
        legend={{ wait: "asked for, nothing back yet", work: "arriving" }}
      />
      <Readout className="flex flex-wrap gap-x-6 gap-y-1">
        <Reading label="Connection ready">{`${setup} ms`}</Reading>
        <Reading label="All arrived">{`${finished(fetched)} ms`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {version === VERSIONS[0]
          ? `Each request waits for the reply before it, so every file costs a round trip of ${TRIP} ms.`
          : version === VERSIONS[1]
            ? "Six connections carry six files at a time, and a seventh waits for one of them to finish."
            : version === "HTTP/2"
              ? "Every request leaves at once, and the replies share one TCP connection."
              : "Every request leaves at once, each a stream of its own over QUIC, which also opens a round trip sooner."}{" "}
        {loss === LOSS[0]
          ? ""
          : `The lost packet delays ${delayed === 1 ? "one file" : `${delayed} files`}${
              version === "HTTP/2" ? ", since TCP hands over nothing that comes after a gap." : "."
            }`}
      </p>
    </div>
  );
}

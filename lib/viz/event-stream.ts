/**
 * A stream of server-sent events as it reaches a client: bytes in chunks
 * that know nothing of the events in them. One reader keeps what it has
 * until a blank line ends an event; the other takes each chunk for one.
 */
export const STREAM = ["data: Kites", "data:  fly", "data:  high", "event: done\ndata: 3"]
  .map((e) => `${e}\n\n`)
  .join("");
export const READERS = ["wait for a blank line", "take each chunk as it is"] as const;
export type Reader = (typeof READERS)[number];

export type Step = {
  /** The chunk that has just come. */
  chunk: string;
  /** What the reader still holds, for an event that is not finished. */
  held: string;
  /** Every event read so far, each as its name and its data. */
  events: { event: string; data: string }[];
};

/** One event's lines, as the standard reads them: one space after the colon is dropped, and data lines are joined. */
export function parseEvent(block: string): { event: string; data: string } | null {
  let event = "message";
  const data: string[] = [];
  for (const line of block.split("\n")) {
    if (line === "" || line.startsWith(":")) continue;
    const at = line.indexOf(":");
    const field = at < 0 ? line : line.slice(0, at);
    const value = at < 0 ? "" : line.slice(at + 1).replace(/^ /, "");
    if (field === "data") data.push(value);
    if (field === "event") event = value;
  }
  return data.length ? { event, data: data.join("\n") } : null;
}

export function chunksOf(size: number): string[] {
  return Array.from({ length: Math.ceil(STREAM.length / size) }, (_, i) => STREAM.slice(i * size, (i + 1) * size));
}

export function readStream(size: number, reader: Reader): Step[] {
  const steps: Step[] = [];
  const events: Step["events"] = [];
  let held = "";
  for (const chunk of chunksOf(size)) {
    const blocks = reader === READERS[0] ? (held + chunk).split("\n\n") : [chunk, ""];
    held = blocks.pop()!;
    for (const block of blocks) {
      const read = parseEvent(block);
      if (read) events.push(read);
    }
    steps.push({ chunk, held, events: [...events] });
  }
  return steps;
}

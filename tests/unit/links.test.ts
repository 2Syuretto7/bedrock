/**
 * Optional links between ideas, as Axiom's formalises, applies and contrasts
 * edges (content/links.ts): they join Learn's graph beside revisits once both
 * ends are open, and only requires ever gates.
 */
import { describe, expect, it } from "vitest";
import { CAPSTONES } from "@/content/capstones";
import { BANK } from "@/content/bank";
import { moduleOf, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { buildGraph } from "@/lib/learn/graph";

const links = SEQUENCE.flatMap((id) => LESSONS[id].links ?? []);

describe("links between ideas", () => {
  it("joins Learn's graph as horizontal edges once both ends are open", () => {
    expect(links.length).toBeGreaterThan(0);
    const { edges } = buildGraph(BANK, CAPSTONES, { drafts: true });
    // Looked up by key: matching each link against every edge in turn took seconds, and timed out on CI.
    const key = (e: { from: string; to: string; type: string }) => `${e.from} ${e.type} ${e.to}`;
    const joined = new Set(edges.map((e) => JSON.stringify(e)));
    for (const link of links) {
      expect(joined.has(JSON.stringify({ from: link.from, to: link.to, type: link.type })), key(link)).toBe(true);
    }
  });

  it("never gates: the graph's requires are the lessons' own", () => {
    const { edges } = buildGraph(BANK, CAPSTONES, { drafts: true });
    const requires = edges.filter((e) => e.type === "requires").map((e) => `${e.from}>${e.to}`);
    const written = SEQUENCE.flatMap((id) =>
      LESSONS[id].teaches.flatMap((c) => LESSONS[id].requires.map((r) => `${r}>${c.id}`)),
    );
    expect(requires.sort()).toEqual(written.sort());
  });

  it("leaves out a link whose other end is in a draft module", () => {
    // Every link written so far crosses the strands, so drafting the module
    // that teaches its far end leaves the lesson that declares it open.
    const link = links[0];
    const lessonOf = (idea: string) => SEQUENCE.find((id) => LESSONS[id].teaches.some((c) => c.id === idea))!;
    const far = moduleOf(lessonOf(link.from))!.module;
    expect(far).not.toBe(moduleOf(lessonOf(link.to))!.module);
    const was = far.status;
    far.status = "draft";
    try {
      const graph = buildGraph(BANK, CAPSTONES, { drafts: false });
      expect(graph.concepts.has(link.to)).toBe(true);
      expect(graph.edges).not.toContainEqual({ from: link.from, to: link.to, type: link.type });
    } finally {
      far.status = was;
    }
  });
});

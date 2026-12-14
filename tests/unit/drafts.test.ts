/**
 * Draft and published modules, as Axiom's draft and published batches
 * (content/curriculum.ts): a draft is open in previews, development and
 * tests, and never in production unless BEDROCK_CONTENT=all asks for it.
 */
import { describe, expect, it } from "vitest";
import { CAPSTONES } from "@/content/capstones";
import { allModules, draftsVisible, lessonOpen, moduleOf, moduleOpen, SEQUENCE, TRACKS } from "@/content/curriculum";
import { BANK } from "@/content/bank";
import { LESSONS } from "@/content/lessons";
import { buildGraph } from "@/lib/learn/graph";

describe("draft and published modules", () => {
  it("keeps drafts out of production unless asked, as Axiom does", () => {
    expect(draftsVisible({ NODE_ENV: "production" })).toBe(false);
    expect(draftsVisible({ NODE_ENV: "production", VERCEL_ENV: "production" })).toBe(false);
    expect(draftsVisible({ NODE_ENV: "production", VERCEL_ENV: "preview" })).toBe(true);
    expect(draftsVisible({ NODE_ENV: "production", BEDROCK_CONTENT: "all" })).toBe(true);
    expect(draftsVisible({ NODE_ENV: "development" })).toBe(true);
    expect(draftsVisible({ NODE_ENV: "test" })).toBe(true);
    expect(draftsVisible({ NODE_ENV: "development", BEDROCK_CONTENT: "published" })).toBe(false);
    expect(draftsVisible({ NODE_ENV: "production", VERCEL_ENV: "preview", BEDROCK_CONTENT: "published" })).toBe(false);
  });

  it("says of every written module whether it is published, and a planned one is a draft", () => {
    for (const m of allModules()) {
      expect(["draft", "published"]).toContain(m.status);
      if (m.lessons.length === 0) expect(m.status, m.id).toBe("draft");
    }
  });

  it("puts every lesson of a published module in the order Learn walks, and every lesson in a module", () => {
    for (const m of allModules().filter((x) => x.status === "published")) {
      for (const id of m.lessons) expect(SEQUENCE, `${m.id}: ${id}`).toContain(id);
    }
    for (const id of Object.keys(LESSONS)) expect(moduleOf(id), id).not.toBeNull();
  });

  it("opens a draft module only where drafts are visible, and a planned one nowhere", () => {
    // Every written module may be published, so one is made a draft here, as in the test below.
    const [draft, published] = allModules().filter((m) => m.status === "published");
    const planned = allModules().find((m) => m.lessons.length === 0)!;
    draft.status = "draft";
    try {
      expect(moduleOpen(draft, false)).toBe(false);
      expect(moduleOpen(draft, true)).toBe(true);
      expect(moduleOpen(planned, true)).toBe(false);
      expect(moduleOpen(published, false)).toBe(true);
      expect(lessonOpen(draft.lessons[0], false)).toBe(false);
      expect(lessonOpen(draft.lessons[0], true)).toBe(true);
      expect(lessonOpen(published.lessons[0], false)).toBe(true);
      expect(lessonOpen("no-such-lesson", true)).toBe(false);
    } finally {
      draft.status = "published";
    }
  });

  it("leaves a draft module's lessons, ideas and capstone out of what Learn reasons over in production", () => {
    // First programs as a draft: the same content, with its module not yet published.
    const python1 = TRACKS[0].strands[0].modules[0];
    const was = python1.status;
    python1.status = "draft";
    try {
      const production = buildGraph(BANK, CAPSTONES, { drafts: false });
      const preview = buildGraph(BANK, CAPSTONES, { drafts: true });
      for (const id of python1.lessons) {
        expect(production.lessons.map((l) => l.id)).not.toContain(id);
        expect(preview.lessons.map((l) => l.id)).toContain(id);
        for (const idea of LESSONS[id].teaches) expect(production.concepts.has(idea.id)).toBe(false);
      }
      // Its mini-capstone closes ideas no open lesson teaches, so it is closed too.
      expect(production.capstones?.map((c) => c.id)).not.toContain("python-1");
      expect(preview.capstones?.map((c) => c.id)).toContain("python-1");
    } finally {
      python1.status = was;
    }
  });

  it("opens every published lesson in production as it does today", () => {
    const production = buildGraph(BANK, CAPSTONES, { drafts: false }).lessons.map((l) => l.id);
    const published = allModules()
      .filter((m) => m.status === "published")
      .flatMap((m) => m.lessons);
    expect(new Set(production)).toEqual(new Set(published));
  });
});

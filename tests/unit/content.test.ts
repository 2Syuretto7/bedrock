import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { allModules, moduleOf, SEQUENCE, TRACKS } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { lessonLinks } from "@/content/links";
import { LINK_TYPES } from "@/content/types";
import { BANK, BANKS } from "@/content/bank";
import { isCode, isLong, isQuick, isTimed } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { lessonTextOf } from "@/lib/tutor/lesson-text";

/**
 * The content checks: the rules every batch of lessons must pass before it
 * merges (see "Rules every batch must pass" in the plan).
 */

const ROOT = join(process.cwd(), "content/lessons");
const lessons = Object.values(LESSONS);
const body = (id: string) => readFileSync(join(ROOT, id, "body.tsx"), "utf8");
const strandOf = (id: string) =>
  TRACKS.flatMap((track) => track.strands).find((strand) =>
    strand.modules.some((module) => module.lessons.includes(id)),
  )?.id;

describe("the curriculum map", () => {
  it("has ten tracks, numbered 0 to 9, each with modules", () => {
    expect(TRACKS.map((track) => track.number)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const track of TRACKS) {
      expect(track.strands.flatMap((strand) => strand.modules).length, track.title).toBeGreaterThan(0);
    }
  });

  it("gives every module a unique id, and a unique title that names its topic, never a number", () => {
    const modules = allModules();
    expect(new Set(modules.map((module) => module.id)).size).toBe(modules.length);
    expect(new Set(modules.map((module) => module.title)).size).toBe(modules.length);
    for (const unit of modules) {
      expect(unit.title, unit.id).not.toMatch(/\d/);
      expect(Object.keys(unit), unit.id).not.toContain("label");
    }
  });

  it("places every written lesson in exactly one module, and lists no unwritten ones", () => {
    const placed = allModules().flatMap((module) => module.lessons);
    expect(new Set(placed).size).toBe(placed.length);
    expect([...placed].sort()).toEqual(Object.keys(LESSONS).sort());
  });

  it("keeps a folder for each lesson, named by its id", () => {
    const folders = readdirSync(ROOT, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    expect(folders.sort()).toEqual(Object.keys(LESSONS).sort());
  });

  it("walks the sequence through written lessons in each module's own order", () => {
    expect(new Set(SEQUENCE).size).toBe(SEQUENCE.length);
    for (const id of SEQUENCE) expect(LESSONS[id], id).toBeDefined();
    for (const unit of allModules()) {
      const inSequence = unit.lessons.filter((id) => SEQUENCE.includes(id));
      expect(inSequence, unit.title).toEqual([...inSequence].sort((a, b) => SEQUENCE.indexOf(a) - SEQUENCE.indexOf(b)));
    }
  });
});

describe("the concept graph", () => {
  const taughtBy = new Map<string, string>();
  for (const lesson of lessons) for (const concept of lesson.teaches) taughtBy.set(concept.id, lesson.id);

  it("teaches every concept in exactly one lesson", () => {
    const all = lessons.flatMap((lesson) => lesson.teaches.map((concept) => concept.id));
    expect(new Set(all).size).toBe(all.length);
    for (const lesson of lessons) expect(lesson.teaches.length, lesson.id).toBeGreaterThan(0);
  });

  it("builds each lesson in the sequence only on concepts taught earlier in it", () => {
    for (const [index, id] of SEQUENCE.entries()) {
      const lesson = LESSONS[id];
      for (const concept of [...lesson.requires, ...(lesson.revisits ?? [])]) {
        const teacher = taughtBy.get(concept);
        expect(teacher, `${id} needs ${concept}, which no lesson teaches`).toBeDefined();
        expect(SEQUENCE.indexOf(teacher!), `${id} needs ${concept} before it is taught`).toBeLessThan(index);
      }
    }
  });

  it("links ideas besides requires and revisits as Axiom does: a known kind, one end its own, never twice", () => {
    const seen = new Set<string>();
    for (const lesson of lessons) {
      const own = new Set(lesson.teaches.map((concept) => concept.id));
      for (const link of lesson.links ?? []) {
        const name = `${lesson.id}: ${link.from} ${link.type} ${link.to}`;
        expect(LINK_TYPES, name).toContain(link.type);
        expect(taughtBy.has(link.from), `${name}: no lesson teaches ${link.from}`).toBe(true);
        expect(taughtBy.has(link.to), `${name}: no lesson teaches ${link.to}`).toBe(true);
        expect(link.from, `${name} links an idea to itself`).not.toBe(link.to);
        expect(own.has(link.from) || own.has(link.to), `${name}: neither end is the lesson's own`).toBe(true);
        if (link.note !== undefined) expect(link.note, name).toMatch(/^[A-Z].*\.$/);
      }
      for (const link of lessonLinks(lesson)) {
        const key = `${link.from}>${link.to}>${link.type}`;
        expect(seen.has(key), `${key} appears twice`).toBe(false);
        seen.add(key);
      }
    }
    // The links written so far cross the strands, and use every kind.
    const links = lessons.flatMap((lesson) => lesson.links ?? []);
    expect(new Set(links.map((link) => link.type))).toEqual(new Set(LINK_TYPES));
  });

  it("connects every lesson after the first to an earlier one", () => {
    for (const id of SEQUENCE.slice(1)) expect(LESSONS[id].requires.length, id).toBeGreaterThan(0);
  });

  it("returns to every concept in a later lesson, except at the frontier of each strand", () => {
    const used = new Set(SEQUENCE.flatMap((id) => [...LESSONS[id].requires, ...(LESSONS[id].revisits ?? [])]));
    // The newest lesson of each strand has nothing after it yet.
    const frontier = new Set<string>();
    for (const strand of TRACKS.flatMap((track) => track.strands)) {
      const written = strand.modules.flatMap((module) => module.lessons).filter((id) => SEQUENCE.includes(id));
      if (written.length > 0) frontier.add(written.at(-1)!);
    }
    for (const id of SEQUENCE) {
      if (frontier.has(id)) continue;
      for (const concept of LESSONS[id].teaches) {
        expect(used.has(concept.id), `${concept.id} from ${id} is never used again`).toBe(true);
      }
    }
  });
});

describe("each lesson", () => {
  it("keeps its four files: the spec, the page, the questions written for it and its generators", () => {
    for (const lesson of lessons) {
      for (const file of ["lesson.ts", "body.tsx", "questions.ts", "generators.ts"]) {
        expect(existsSync(join(ROOT, lesson.id, file)), `${lesson.id}/${file}`).toBe(true);
      }
    }
    expect(Object.keys(BANKS).sort()).toEqual(Object.keys(LESSONS).sort());
  });

  it("gives every question, generator and try-it a unique id across all lessons", () => {
    const all = [...BANK.map((t) => t.id), ...lessons.flatMap((lesson) => (lesson.tries ?? []).map((t) => t.id))];
    expect(new Set(all).size).toBe(all.length);
  });

  it("places every try-it on its page once, in the order of its spec", () => {
    for (const lesson of lessons) {
      const tried = [...body(lesson.id).matchAll(/<TryIt\b[\s\S]*?\bid="([^"]+)"/g)].map((m) => m[1]);
      expect(tried, lesson.id).toEqual((lesson.tries ?? []).map((t) => t.id));
    }
  });

  it("serves each question just after a part of its own lesson, and leaves no place for questions empty", () => {
    for (const lesson of lessons) {
      const slots = lessonTextOf(lesson.id)?.slots ?? [];
      expect(new Set(slots).size, `${lesson.id} names a place twice`).toBe(slots.length);
      expect(slots.length, lesson.id).toBeGreaterThan(0);
      for (const t of BANKS[lesson.id]) expect(slots, `${t.id} follows no part of ${lesson.id}`).toContain(t.slot);
      for (const slot of slots) {
        expect(
          BANKS[lesson.id].some((t) => t.slot === slot),
          `${lesson.id}: no question follows ${slot}`,
        ).toBe(true);
      }
    }
  });

  it("practises only what the lesson teaches", () => {
    for (const lesson of lessons) {
      const taught = lesson.teaches.map((c) => c.id);
      for (const t of BANKS[lesson.id]) expect(taught, t.id).toContain(t.concept);
    }
  });

  it("has a bank of twelve questions or more for every idea, in both Systems, as in Axiom", () => {
    for (const lesson of lessons) {
      for (const { id } of lesson.teaches) {
        const bank = BANK.filter((t) => t.concept === id);
        expect(bank.length, `${id} has ${bank.length} questions`).toBeGreaterThanOrEqual(12);
        expect(bank.filter((t) => t.mode === "fluency").length, `${id} choices`).toBeGreaterThanOrEqual(5);
        expect(bank.filter((t) => t.mode === "reasoning").length, `${id} reasoning`).toBeGreaterThanOrEqual(4);
        // System 2 on every idea: a long answer, a proof or a program, as well as System 1's quick ones.
        expect(bank.filter((t) => isLong(t.make(seeded(1)))).length, `${id} long answers`).toBeGreaterThanOrEqual(1);
        // Spaced review asks only fresh questions, so every idea needs generators.
        expect(bank.filter((t) => !t.fixed && t.mode === "fluency").length, `${id} generators`).toBeGreaterThanOrEqual(
          2,
        );
      }
    }
  });

  it("times System 1, choices and short answers, and leaves System 2, proofs and programs, untimed", () => {
    for (const t of BANK) {
      expect(Math.abs(t.difficulty), t.id).toBeLessThanOrEqual(3);
      // A template makes one kind of question whatever its seed.
      const items = t.fixed ? [t.make(seeded(1))] : [1, 2, 3, 4, 5].map((n) => t.make(seeded(n * 7919)));
      expect(new Set(items.map(isQuick)).size, `${t.id} is one System`).toBe(1);
      const item = items[0];
      if (isQuick(item)) {
        // Timed from Start, with a target that leaves time to read it, work it out and answer.
        expect(t.seconds, t.id).toBeGreaterThanOrEqual(15);
        expect(isTimed({ mode: t.mode, seconds: t.seconds, item }), t.id).toBe(true);
        // A short answer is typed, so it is given longer than a choice.
        if (t.mode === "reasoning") expect(t.seconds, `${t.id}: a short answer`).toBeGreaterThanOrEqual(45);
      } else {
        expect(t.seconds, `${t.id}: a long answer has no clock`).toBeUndefined();
        expect(t.mode, `${t.id}: a long answer is reasoning`).toBe("reasoning");
        expect(isTimed({ mode: t.mode, seconds: t.seconds, item }), t.id).toBe(false);
      }
    }
  });

  it("has the kinds of question its strand needs", () => {
    for (const lesson of SEQUENCE.map((id) => LESSONS[id])) {
      const items = BANKS[lesson.id].map((t) => t.make(seeded(1)));
      const reading = items.filter((i) => !isCode(i) && "code" in i.question && i.question.code).length;
      const writing = items.filter(isCode).length;
      const maths = items.filter((i) => !isCode(i) && !("code" in i.question && i.question.code)).length;
      if (["python", "software"].includes(strandOf(lesson.id) ?? "")) {
        expect(reading, `${lesson.id} code reading`).toBeGreaterThanOrEqual(3);
        expect(writing, `${lesson.id} code writing`).toBeGreaterThanOrEqual(3);
      } else {
        expect(maths, `${lesson.id} maths questions`).toBeGreaterThanOrEqual(6);
      }
    }
  });

  it("never asks the learner to explain or teach something back", () => {
    const banned =
      /in your own words|explain (it |this )?back|teach (it |this )?back|explain to (a|your)|describe in words/i;
    for (const lesson of lessons) {
      expect(banned.test(body(lesson.id)), lesson.id).toBe(false);
      expect(banned.test(JSON.stringify(lesson)), lesson.id).toBe(false);
      for (const t of BANKS[lesson.id]) expect(banned.test(t.make(seeded(1)).prompt), t.id).toBe(false);
    }
  });

  it("keeps answers out of every file the browser could load", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory()
          ? entry.name === "node_modules" || entry.name.startsWith(".")
            ? []
            : files(join(dir, entry.name))
          : /\.(ts|tsx)$/.test(entry.name)
            ? [join(dir, entry.name)]
            : [],
      );
    const serverOnly = (file: string) => readFileSync(file, "utf8").startsWith('import "server-only";');
    for (const lesson of lessons) {
      for (const file of ["questions.ts", "generators.ts"])
        expect(serverOnly(join(ROOT, lesson.id, file)), `${lesson.id}/${file}`).toBe(true);
    }
    expect(serverOnly(join(process.cwd(), "content/bank.ts"))).toBe(true);
    for (const dir of ["app", "components", "content", "lib", "engine"]) {
      for (const file of files(join(process.cwd(), dir))) {
        const source = readFileSync(file, "utf8");
        // Only the bank reads a lesson's questions and generators.
        if (
          /from "(\.\/[^"]+\/)?(questions|generators)"|from "@\/content\/lessons\/[^"]+\/(questions|generators)"/.test(
            source,
          )
        ) {
          expect(file.endsWith("content/bank.ts"), `${file} reads answers`).toBe(true);
        }
        // Only server-only code reads the bank, and no client file reaches the store or the bank.
        if (/from "@\/content\/bank"/.test(source)) expect(serverOnly(file), `${file} reads the bank`).toBe(true);
        if (source.startsWith('"use client"')) {
          expect(
            /from "@\/(content\/bank|lib\/learn\/(store|graph|view))"/.test(source),
            `${file} is a client file`,
          ).toBe(false);
        }
      }
    }
  });

  it("has an interactive visual built for it, introduced in a sentence", () => {
    for (const lesson of lessons) {
      const page = body(lesson.id);
      const visuals = [...page.matchAll(/<Interactive name="([^"]+)">[\s\S]*?<\/Interactive>/g)];
      expect(visuals.length, lesson.id).toBeGreaterThanOrEqual(1);
      for (const [block, name] of visuals) {
        expect(name.trim(), lesson.id).not.toBe("");
        // A visual is a component from components/viz, introduced in a sentence.
        expect(block, `${lesson.id}: ${name}`).toMatch(
          /<p className="text-body text-ink-secondary">[\s\S]+<\/p>\s*<[A-Z]\w* /,
        );
        const component = block.match(/<\/p>\s*<([A-Z]\w*)/)![1];
        expect(page, `${lesson.id}: ${component}`).toMatch(
          new RegExp(`import \\{[^}]*\\b${component}\\b[^}]*\\} from "@/components/viz/`),
        );
      }
    }
  });

  it("has Axiom's lesson blocks: a Try it or more, each with its answer folded inside, and Where this goes to close", () => {
    for (const lesson of lessons) {
      const page = body(lesson.id);
      const checks = [...page.matchAll(/<Check>([\s\S]*?)<\/Check>/g)].map((m) => m[1]);
      expect(checks.length, `${lesson.id} has no Try it`).toBeGreaterThanOrEqual(1);
      for (const check of checks)
        expect(check.match(/<Answer>/g)?.length, `${lesson.id}: each Try it has one answer`).toBe(1);
      expect(page.match(/<Answer>/g)?.length, `${lesson.id}: an answer outside a Try it`).toBe(checks.length);
      expect(page.match(/<Next>/g)?.length, `${lesson.id}: one Where this goes`).toBe(1);
      // Nothing comes after it: it closes the lesson.
      expect(page, `${lesson.id}: Where this goes comes last`).toMatch(/<\/Next>\s*<\/>\s*\);\s*\}\s*$/);
    }
  });

  it("proves a theorem just after stating it", () => {
    for (const lesson of lessons) {
      const page = body(lesson.id);
      const proofs = page.match(/<Proof>/g)?.length ?? 0;
      // Each proof follows its theorem, with a sentence between at most.
      const proved = page.match(/<\/Theorem>\s*(<p>[^<]*<\/p>\s*)?<Proof>/g)?.length ?? 0;
      expect(proved, lesson.id).toBe(proofs);
      // The Proof block draws its own end mark, so a proof's words never write a second.
      for (const proof of page.match(/<Proof>[\s\S]*?<\/Proof>/g) ?? [])
        expect(proof, `${lesson.id}: a proof adds a second ∎`).not.toContain("∎");
    }
  });

  it("belongs to a module, so its page can say where it sits", () => {
    for (const lesson of lessons) expect(moduleOf(lesson.id), lesson.id).not.toBeNull();
  });
});

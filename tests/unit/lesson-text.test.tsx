/**
 * What the tutor reads of each lesson: the page's own text, with a note
 * where practice questions sit. It must find every such place, in order,
 * and it must never carry an answer: those stay in the bank on the server.
 */
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { Check } from "@/components/lesson/blocks";
import { BANKS } from "@/content/bank";
import { LESSONS } from "@/content/lessons";
import { BODIES } from "@/content/lessons/bodies";
import { isCode, isWritten } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { lessonText } from "@/lib/tutor/lesson-text";

/** The longest stretches of plain words in a text, as the end-to-end tests look for them on the page. */
const plainRuns = (text: string) => text.match(/[A-Za-z][A-Za-z ,.]{29,}/g) ?? [];

/** Every Try it on a lesson's page, found in its element tree. */
function checksIn(node: ReactNode): ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(checksIn);
  if (!isValidElement(node)) return [];
  if (node.type === Check) return [node];
  return checksIn((node.props as { children?: ReactNode }).children);
}

describe.each(Object.values(LESSONS))("the tutor's text of $id", (lesson) => {
  const text = lessonText(lesson, BODIES[lesson.id] as () => ReactNode);

  it("reads the lesson's own words", () => {
    expect(text.body.length).toBeGreaterThan(500);
    expect(text.body).not.toContain("[object Object]");
  });

  it("finds every place practice questions sit, in the order of the page", () => {
    const source = Object.values(BANKS[lesson.id]).map((t) => t.slot);
    expect(text.slots.length).toBeGreaterThan(0);
    for (const slot of source) expect(text.slots).toContain(slot);
    expect(text.body.split("(Practice questions on the ideas so far sit here.)").length - 1).toBe(text.slots.length);
  });

  it("reads the lesson's blocks by name, Where this goes last", () => {
    expect(text.body).toContain("Try it");
    expect(text.body).toContain("Answer");
    expect(text.body.lastIndexOf("Where this goes")).toBeGreaterThan(
      text.body.lastIndexOf("(Practice questions on the ideas so far sit here.)"),
    );
  });

  it("asks nothing in a Try it that a practice question asks or answers", () => {
    const checks = checksIn((BODIES[lesson.id] as () => ReactNode)()).map(
      (check) => lessonText(lesson, () => check).body,
    );
    expect(checks.length).toBeGreaterThan(0);
    for (const template of BANKS[lesson.id]) {
      for (let seed = 1; seed <= (template.fixed ? 1 : 20); seed++) {
        const item = template.make(seeded(seed));
        const words = [item.prompt, "explanation" in item ? (item.explanation ?? "") : ""].flatMap(plainRuns);
        for (const check of checks) for (const run of words) expect(check, `${template.id}: ${run}`).not.toContain(run);
      }
    }
  });

  it("never carries an explanation or a model program", () => {
    for (const template of BANKS[lesson.id]) {
      const item = template.make(seeded(1));
      if (isWritten(item)) {
        // No line of a model proof, beyond what any proof of the claim would say.
        for (const line of item.solution.split("\n").filter((l) => l.trim().length >= 40)) {
          expect(text.body, `${template.id}: ${line}`).not.toContain(line.trim());
        }
        continue;
      }
      if (!isCode(item)) {
        expect(text.body, template.id).not.toContain(item.explanation);
        continue;
      }
      const given = `${item.prompt}\n${item.question.starterCode}\n${item.question.tests}`;
      const solving = item.solution
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length >= 12 && !line.startsWith("#") && !given.includes(line));
      for (const line of solving) expect(text.body, `${template.id}: ${line}`).not.toContain(line);
    }
  });
});

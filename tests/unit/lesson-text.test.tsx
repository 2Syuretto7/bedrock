/**
 * What the tutor reads of each lesson: the page's own text, with a note
 * where practice questions sit. It must find every such place, in order,
 * and it must never carry an answer: those stay in the bank on the server.
 */
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { BANKS } from "@/content/bank";
import { LESSONS } from "@/content/lessons";
import { BODIES } from "@/content/lessons/bodies";
import { isCode, isWritten } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { lessonText } from "@/lib/tutor/lesson-text";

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

/**
 * What the tutor reads of each lesson: the page's own text, with every
 * question where it stands. It must find every question, and it must never
 * carry an answer: the keys stay with the marking action.
 */
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { LESSONS } from "@/content/lessons";
import { BODIES } from "@/content/lessons/bodies";
import { KEYS } from "@/content/lessons/keys";
import { lessonText } from "@/lib/tutor/lesson-text";

describe.each(Object.values(LESSONS))("the tutor's text of $id", (lesson) => {
  const text = lessonText(lesson, BODIES[lesson.id] as () => ReactNode);

  it("reads the lesson's own words", () => {
    expect(text.body.length).toBeGreaterThan(500);
    expect(text.body).not.toContain("[object Object]");
  });

  it("finds every question, in order, with the prompt the page shows", () => {
    expect([...text.questions.keys()].sort()).toEqual(lesson.questions.map((q) => q.id).sort());
    lesson.questions.forEach((question, index) => {
      const found = text.questions.get(question.id)!;
      expect(found.prompt.trim().length, question.id).toBeGreaterThan(10);
      expect(text.body).toContain(`<question number="${index + 1}" of="${lesson.questions.length}"`);
      for (const hint of found.hints) expect(hint.trim().length).toBeGreaterThan(0);
    });
  });

  it("never carries an explanation or a reference solution", () => {
    for (const [id, entry] of Object.entries(KEYS[lesson.id])) {
      if ("explanation" in entry) expect(text.body, id).not.toContain(entry.explanation);
      else {
        // The task, its starter code and its tests are on the page; the other lines that solve it are not.
        const given = text.questions.get(id)?.prompt ?? "";
        const solving = entry.solution
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line.length >= 12 && !line.startsWith("#") && !given.includes(line));
        for (const line of solving) expect(text.body, `${id}: ${line}`).not.toContain(line);
      }
    }
  });
});

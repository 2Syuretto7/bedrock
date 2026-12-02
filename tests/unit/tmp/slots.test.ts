import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { BANKS } from "@/content/bank";
import { LESSONS } from "@/content/lessons";
import { lessonTextOf } from "@/lib/tutor/lesson-text";
it("lists", () => {
  const out: string[] = [];
  for (const [id, lesson] of Object.entries(LESSONS)) {
    out.push(`## ${id}  slots: ${lessonTextOf(id)!.slots.join(" ")}`);
    for (const c of lesson.teaches) {
      const ts = BANKS[id].filter((t) => t.concept === c.id);
      out.push(`  ${c.id} (${c.title}): ${[...new Set(ts.map((t) => t.slot))].join(" ")}  ids: ${ts.map((t) => t.id + (t.fixed ? "" : "*") + "/" + t.mode[0]).join(", ")}`);
    }
  }
  writeFileSync("/tmp/claude-0/-home-claude/26f9488d-a1e2-5109-8b29-c651dc9ab44c/scratchpad/slots.txt", out.join("\n"));
});

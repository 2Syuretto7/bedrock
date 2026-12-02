import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { BANK, BANKS } from "@/content/bank";
import { lessonTextOf } from "@/lib/tutor/lesson-text";

it("counts", () => {
  const out: string[] = [];
  let need = 0;
  for (const id of SEQUENCE) {
    const lesson = LESSONS[id];
    out.push(`${id}  slots: ${lessonTextOf(id)?.slots.join(", ")}`);
    for (const c of lesson.teaches) {
      const bank = BANK.filter((t) => t.concept === c.id);
      const f = bank.filter((t) => t.mode === "fluency").length;
      const r = bank.filter((t) => t.mode === "reasoning").length;
      const gf = bank.filter((t) => !t.fixed && t.mode === "fluency").length;
      const n = Math.max(12 - bank.length, 0, 5 - f + Math.max(0, 4 - r));
      need += n;
      out.push(`  ${c.id}: total ${bank.length} fluency ${f} reasoning ${r} genfluency ${gf}  need ${n}  [${bank.map((t) => t.slot).join(" ")}]`);
    }
    void BANKS;
  }
  out.push(`need ${need}`);
  writeFileSync("/tmp/claude-0/-home-claude/26f9488d-a1e2-5109-8b29-c651dc9ab44c/scratchpad/counts.txt", out.join("\n"));
});

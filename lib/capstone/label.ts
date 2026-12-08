/**
 * How a capstone is named above its title, as Axiom names the batch it
 * closes, by the module's topic: "Mini-capstone · Arithmetic and number sense".
 */
import { allModules } from "@/content/curriculum";
import type { CapstoneSpec } from "@/content/capstones/types";

export function capstoneEyebrow(capstone: Pick<CapstoneSpec, "kind" | "module">): string {
  const kind = capstone.kind === "mini" ? "Mini-capstone" : "Capstone";
  const topic = allModules().find((m) => m.id === capstone.module)?.title;
  return topic ? `${kind} · ${topic}` : kind;
}

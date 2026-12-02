/**
 * How a capstone is named above its title, as Axiom names the batch it
 * closes: "Mini-capstone · Maths 1".
 */
import { allModules } from "@/content/curriculum";
import type { CapstoneSpec } from "@/content/capstones/types";

export function capstoneEyebrow(capstone: Pick<CapstoneSpec, "kind" | "module">): string {
  const kind = capstone.kind === "mini" ? "Mini-capstone" : "Capstone";
  const label = allModules().find((m) => m.id === capstone.module)?.label;
  return label ? `${kind} · ${label}` : kind;
}

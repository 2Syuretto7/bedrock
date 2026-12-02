import "server-only";
/**
 * Every capstone, in teaching order. Server only, since each part carries
 * its reference answer.
 */
import { maths1 } from "./maths-1";
import { maths2 } from "./maths-2";
import type { CapstoneSpec } from "./types";

export const CAPSTONES: CapstoneSpec[] = [maths1, maths2];

export function capstoneSpec(id: string): CapstoneSpec | undefined {
  return CAPSTONES.find((c) => c.id === id);
}

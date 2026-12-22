import { BANKS } from "@/content/bank";
import type { BankTemplate } from "@/engine/learn/items";

/**
 * The part of the bank a run of the bank's tests checks: all of it, one
 * lesson with BANK_LESSON=<lesson id>, while writing it, or a share of the
 * lessons with BANK_PART=2/3, as CI's machines take one each. Lessons are
 * dealt out in turn, so a module's, which take about as long as each other,
 * are spread between the parts.
 */
export function bankPart(
  banks: Record<string, BankTemplate[]> = BANKS,
  { lesson, part }: { lesson?: string; part?: string } = {
    lesson: process.env.BANK_LESSON,
    part: process.env.BANK_PART,
  },
): BankTemplate[] {
  if (lesson) return banks[lesson];
  if (!part) return Object.values(banks).flat();
  const [, which, of] = /^([1-9]\d*)\/([1-9]\d*)$/.exec(part)?.map(Number) ?? [];
  if (!which || which > of) throw new Error(`BANK_PART is a part such as 2/3, not ${part}`);
  return Object.values(banks)
    .filter((_, index) => index % of === which - 1)
    .flat();
}

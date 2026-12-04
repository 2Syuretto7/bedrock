/**
 * What every eval shares: the real client, and a meter that adds up what the
 * calls cost instead of writing it to Bedrock's database.
 */
import Anthropic from "@anthropic-ai/sdk";
import type { CallDeps, UsageRow } from "@/lib/ai/call";

export function realDeps(eval_: string): CallDeps & { spent: () => number } {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error(`${eval_} calls the real API: set ANTHROPIC_API_KEY.`);
  let total = 0;
  return {
    client: new Anthropic({ apiKey: key, maxRetries: 3 }),
    meter: {
      record: async (row: UsageRow) => {
        total += row.costUsd;
      },
    },
    spent: () => total,
  };
}

/** A cell of a Markdown table: no bars, no new lines. */
export const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

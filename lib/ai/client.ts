/**
 * The Anthropic client, as in Axiom. Server only: the key lives in a Vercel
 * environment variable and never reaches the browser.
 */
import "server-only";
import Anthropic from "@anthropic-ai/sdk";

let cached: Anthropic | null = null;

export function hasAi(): boolean {
  return (process.env.ANTHROPIC_API_KEY ?? "").trim().length > 0;
}

export function aiClient(): Anthropic {
  if (cached) return cached;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
  cached = new Anthropic({ apiKey, maxRetries: 2 });
  return cached;
}

/** A prompt's pieces: plain text, `code` between backticks, and $maths$ between dollar signs. */
export type PromptPart = { kind: "text" | "code" | "tex"; value: string };

export function promptParts(prompt: string): PromptPart[] {
  const parts: PromptPart[] = [];
  const pattern = /`([^`]*)`|\$([^$]+)\$/g;
  let last = 0;
  for (const match of prompt.matchAll(pattern)) {
    if (match.index > last) parts.push({ kind: "text", value: prompt.slice(last, match.index) });
    parts.push(match[1] !== undefined ? { kind: "code", value: match[1] } : { kind: "tex", value: match[2] });
    last = match.index + match[0].length;
  }
  if (last < prompt.length) parts.push({ kind: "text", value: prompt.slice(last) });
  return parts;
}

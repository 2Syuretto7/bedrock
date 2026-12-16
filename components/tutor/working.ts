"use client";

/**
 * A proof as it stands in its answer box, for the tutor. A written proof or
 * a Fitch proof says what it holds as the learner writes, and the tutor
 * sends it with each message, so asking "am I close?" needs no pasting. A
 * code question's code comes from its editor instead.
 */
const working = new Map<string, string>();

/** A question's proof as it stands now, or null once it is empty or done with. */
export function setWorking(id: string, text: string | null) {
  if (text === null || text.trim() === "") working.delete(id);
  else working.set(id, text);
}

/** The proof in a question's answer box now, if there is one. */
export const workingOf = (id: string): string | null => working.get(id) ?? null;

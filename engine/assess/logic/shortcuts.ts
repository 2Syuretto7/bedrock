/**
 * Shortcuts for logic sentences typed in plain text, as in Axiom: -> becomes
 * →, & becomes ∧, | becomes ∨, ~ becomes ¬, <-> becomes ↔ and _|_ becomes ⊥.
 * Longest first, so that <-> wins over ->.
 */
const LOGIC_SHORTCUTS: Array<[string, string]> = [
  ["_|_", "⊥"],
  ["<->", "↔"],
  ["<=>", "↔"],
  ["->", "→"],
  ["=>", "→"],
  ["&", "∧"],
  ["|", "∨"],
  ["~", "¬"],
  ["!", "¬"],
];

function replaceLogic(text: string): string {
  let out = "";
  outer: for (let i = 0; i < text.length;) {
    for (const [typed, symbol] of LOGIC_SHORTCUTS) {
      if (text.startsWith(typed, i)) {
        out += symbol;
        i += typed.length;
        continue outer;
      }
    }
    out += text[i++];
  }
  return out;
}

/** The text with its shortcuts made symbols, and where the caret now belongs. */
export function applyLogicShortcuts(text: string, caret: number): { text: string; caret: number } {
  return { text: replaceLogic(text), caret: replaceLogic(text.slice(0, caret)).length };
}

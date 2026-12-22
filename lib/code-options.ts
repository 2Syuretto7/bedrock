/**
 * A line may end after a hyphen, so a browser would cut a command's option in
 * two: "--" on one line and "mixed" on the next. Code in a sentence keeps its
 * options whole. Longer ones may still break, so that they fit a phone.
 */
const OPTION = /^--?[^\s-]\S{0,22}$/;

/** The text in pieces, each option such as --mixed or --format=%s a piece of its own. */
export function splitOptions(text: string): { text: string; whole: boolean }[] {
  const pieces: { text: string; whole: boolean }[] = [];
  for (const word of text.split(/(\s+)/)) {
    const last = pieces.at(-1);
    if (OPTION.test(word)) pieces.push({ text: word, whole: true });
    else if (last && !last.whole) last.text += word;
    else if (word) pieces.push({ text: word, whole: false });
  }
  return pieces;
}

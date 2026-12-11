/**
 * Draws a reply as it streams in, frame by frame, outside React so that a
 * frame touches only what changed (components/tutor/streaming-reply.tsx
 * drives it, lib/reveal.ts decides what to show).
 *
 * - Only the blocks whose HTML changed are replaced, usually just the last.
 * - Each new word fades in over a quarter of a second, in the order it was
 *   revealed, so the text flows on instead of ticking forward.
 * - A formula being written out is masked behind a soft edge that moves
 *   left to right across it, piece by piece where it wraps over two lines.
 * - The reply's height follows its content smoothly, so a new line, a
 *   display formula or a code block's next line opens out instead of
 *   pushing in at once.
 *
 * With reduced motion it does none of the fading, writing out or easing:
 * text still arrives at the same steady pace.
 */

/** How long a new word takes to fade in, in milliseconds. */
export const FADE_MS = 260;
/** How soft the moving edge of a formula is, in pixels. */
const SOFT_EDGE = 18;
/** How quickly the height follows the content, in seconds. */
const HEIGHT_EASE = 0.09;

const easeOut = (x: number) => 1 - (1 - x) ** 3;

/** A text node's words, each with the space after it. */
const pieces = (text: string) => text.split(/(?<=\s)(?=\S)/);

/** Visible text in reverse order: text nodes, and each formula as one piece. */
function* backwards(node: Node): Generator<Text | HTMLElement> {
  for (let child = node.lastChild; child; child = child.previousSibling) {
    if (child.nodeType === Node.TEXT_NODE) yield child as Text;
    else if (child instanceof HTMLElement) {
      if (child.classList.contains("katex")) yield child;
      else yield* backwards(child);
    }
  }
}

/** How much visible text a node holds: its letters, with a formula counted as one. */
function sizeOf(node: Node): number {
  if (node.nodeType === Node.TEXT_NODE) return (node as Text).data.length;
  if (node instanceof HTMLElement && node.classList.contains("katex")) return 1;
  let n = 0;
  for (let child = node.firstChild; child; child = child.nextSibling) n += sizeOf(child);
  return n;
}

const serialise = (node: Node) => (node instanceof Element ? node.outerHTML : (node.textContent ?? ""));

export class ReplyView {
  private html: string | null = null;
  private blocks: Array<{ html: string; size: number }> = [];
  /** Blocks changed by a fade or a formula's mask, to be drawn clean again. */
  private touched = new Set<Node>();
  private size = 0;
  /** When the visible text grew, and to what size: [time, size], oldest first. */
  private history: Array<[number, number]> = [];
  private height: number | null = null;
  private last: number | null = null;
  private readonly template: HTMLTemplateElement;

  constructor(
    private readonly clip: HTMLElement,
    private readonly content: HTMLElement,
    private readonly calm: boolean,
  ) {
    this.template = content.ownerDocument.createElement("template");
  }

  /**
   * Draws one frame: `html` typeset so far, `wipe` how much of its last
   * formula is written out (null when none is under way), and `floor` a
   * height to keep while the reply is still only a status line. Returns
   * whether everything has come to rest.
   */
  frame(html: string, wipe: number | null, floor: number, now: number): boolean {
    const dt = this.last === null ? 0 : (now - this.last) / 1000;
    this.last = now;
    if (html !== this.html || this.touched.size) this.sync(html);
    this.note(now);
    let still = true;
    if (!this.calm) {
      still = this.fade(now) && still;
      if (wipe !== null) still = this.write(wipe) && still;
    }
    return this.ease(floor, dt) && still;
  }

  /** Brings the drawn blocks up to `html`, replacing only those that changed or were touched. */
  private sync(html: string) {
    this.template.innerHTML = html;
    const fresh = [...this.template.content.childNodes];
    const live = [...this.content.childNodes];
    const blocks: Array<{ html: string; size: number }> = [];
    for (let i = 0; i < fresh.length; i += 1) {
      const node = fresh[i];
      const drawn = serialise(node);
      const old = live[i];
      if (old && this.blocks[i]?.html === drawn && !this.touched.has(old)) {
        blocks.push(this.blocks[i]);
        continue;
      }
      const size = sizeOf(node);
      if (old) this.content.replaceChild(node, old);
      else this.content.appendChild(node);
      blocks.push({ html: drawn, size });
    }
    for (let i = fresh.length; i < live.length; i += 1) live[i].remove();
    this.blocks = blocks;
    this.html = html;
    this.touched.clear();
  }

  private note(now: number) {
    const size = this.blocks.reduce((n, b) => n + b.size, 0);
    if (size !== this.size || !this.history.length) {
      this.size = size;
      this.history.push([now, size]);
    }
    // Keep one point older than a fade, to tell what has finished fading.
    while (this.history.length > 1 && this.history[1][0] < now - FADE_MS) this.history.shift();
  }

  /** When the visible text first reached `size`: long ago, if before the oldest point kept. */
  private reached(size: number): number {
    for (const [time, n] of this.history) if (n >= size) return time;
    return this.history.at(-1)![0];
  }

  private touch(node: Node) {
    let top: Node = node;
    while (top.parentNode && top.parentNode !== this.content) top = top.parentNode;
    this.touched.add(top);
  }

  /** Fades the newest words in, newest faintest. Returns whether nothing is fading. */
  private fade(now: number): boolean {
    let after = 0;
    let still = true;
    const opacity = (size: number) => easeOut(Math.min(1, Math.max(0, (now - this.reached(size)) / FADE_MS)));
    for (const piece of [...backwards(this.content)]) {
      if (piece instanceof HTMLElement) {
        const o = opacity(this.size - after);
        if (o >= 1) return still;
        piece.style.opacity = String(o);
        this.touch(piece);
        still = false;
        after += 1;
        continue;
      }
      const words = pieces(piece.data);
      let cut = piece.data.length;
      const faded: Array<{ text: string; o: number }> = [];
      let done = false;
      for (let w = words.length - 1; w >= 0; w -= 1) {
        const o = opacity(this.size - after);
        if (o >= 1) {
          done = true;
          break;
        }
        faded.unshift({ text: words[w], o });
        cut -= words[w].length;
        after += words[w].length;
      }
      if (faded.length) {
        const tail = cut > 0 ? piece.splitText(cut) : piece;
        const doc = piece.ownerDocument;
        const spans = doc.createDocumentFragment();
        for (const { text, o } of faded) {
          if (/^\s*$/.test(text)) spans.append(text);
          else {
            const span = doc.createElement("span");
            span.style.opacity = String(o);
            span.textContent = text;
            spans.append(span);
          }
        }
        this.touch(tail);
        tail.replaceWith(spans);
        still = false;
      }
      if (done) return still;
    }
    return still;
  }

  /** Masks the last formula to the part written so far. Returns false: it is under way. */
  private write(wipe: number): boolean {
    const all = this.content.querySelectorAll<HTMLElement>(".math");
    const formula = all[all.length - 1];
    if (!formula) return true;
    this.touch(formula);
    // KaTeX 0.19 names a piece of a formula katex-base; earlier versions, base.
    const bases = [...formula.querySelectorAll<HTMLElement>(".katex-html > .katex-base, .katex-html > .base")];
    if (!bases.length) {
      formula.style.opacity = String(wipe);
      return false;
    }
    const widths = bases.map((b) => b.offsetWidth);
    const total = widths.reduce((a, b) => a + b, 0);
    let edge = wipe * (total + SOFT_EDGE);
    bases.forEach((base, i) => {
      const w = widths[i];
      if (edge >= w + SOFT_EDGE) {
        // Written out.
      } else if (edge <= 0) {
        base.style.visibility = "hidden";
      } else {
        base.classList.add("tutor-wipe");
        base.style.setProperty("--wipe-solid", `${edge - SOFT_EDGE}px`);
        base.style.setProperty("--wipe-edge", `${edge}px`);
      }
      edge -= w;
    });
    return false;
  }

  /** Follows the content's height. Returns whether it has caught up. */
  private ease(floor: number, dt: number): boolean {
    const target = Math.max(this.content.offsetHeight, floor);
    if (this.height === null) this.height = this.calm ? target : Math.min(floor, target);
    if (this.calm) this.height = target;
    else this.height += (target - this.height) * (1 - Math.exp(-dt / HEIGHT_EASE));
    if (Math.abs(target - this.height) < 0.5) this.height = target;
    this.clip.style.height = `${this.height}px`;
    return this.height === target;
  }
}

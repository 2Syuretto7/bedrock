import type { Page } from "@playwright/test";

/** One animation frame of the newest reply, as the learner sees it. */
export type Frame = {
  time: number;
  /** Still streaming in, or the saved reply in its place. */
  streaming: boolean;
  /** The words shown, each formula as a single mark, so a formula counts as one step. */
  words: string;
  /** The reply's height, label and all. */
  height: number;
  /** Where the conversation's first message sits in the scrolled list: it never moves. */
  anchor: number;
  /** A formula part written out. */
  writing: boolean;
  /** A code block shown with less code than it will hold. */
  typing: boolean;
};

/**
 * Watches every animation frame of the newest message in the tutor's panel,
 * from now until `frames()` is called, the way a learner would see it.
 */
export async function watchReply(page: Page) {
  await page.evaluate(() => {
    const words = (el: Element) => {
      let out = "";
      const walk = (n: Node) => {
        if (n.nodeType === Node.TEXT_NODE) out += (n as Text).data;
        else if (n instanceof Element) {
          if (n.classList.contains("katex")) out += "§";
          else n.childNodes.forEach(walk);
        }
      };
      walk(el);
      return out.replace(/\s+/g, " ").trim();
    };
    const frames: unknown[] = [];
    const w = window as unknown as { __frames: unknown[]; __watching: boolean };
    w.__frames = frames;
    w.__watching = true;
    const list = document.querySelector("#tutor-panel [tabindex='0']")!;
    const tick = () => {
      const messages = [...document.querySelectorAll('[data-testid="tutor-message"]')];
      const last = messages.at(-1);
      const streaming = document.querySelector('[data-testid="tutor-streaming"]');
      const body = streaming ? streaming.lastElementChild : last?.querySelector(":scope > div");
      const pre = streaming?.querySelector("pre");
      frames.push({
        time: performance.now(),
        count: messages.length,
        streaming: Boolean(streaming),
        words: body ? words(body) : "",
        height: last?.getBoundingClientRect().height ?? 0,
        anchor: (messages[0]?.getBoundingClientRect().top ?? 0) + list.scrollTop,
        writing: Boolean(streaming?.querySelector(".tutor-wipe")),
        typing: Boolean(pre && !/print\(n, total\)/.test(pre.textContent ?? "")),
      });
      if (w.__watching) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  return async (): Promise<Frame[]> => {
    const all = (await page.evaluate(() => {
      const w = window as unknown as { __frames: unknown[]; __watching: boolean };
      w.__watching = false;
      return w.__frames;
    })) as Array<Frame & { count: number }>;
    // The frames of the newest reply, from when it took its place.
    const count = all.at(-1)!.count;
    return all.filter((f) => f.count === count);
  };
}

/** What the frames show about how the reply arrived. */
export function smoothness(frames: Frame[]) {
  const final = frames.at(-1)!.words;
  const shown = frames.filter((f) => f.streaming);
  const steps: number[] = [];
  const taken: string[] = [];
  let growing = 0;
  for (let i = 1; i < frames.length; i += 1) {
    const [a, b] = [frames[i - 1], frames[i]];
    if (!final.startsWith(b.words)) taken.push(b.words.slice(-60));
    const step = b.words.length - a.words.length;
    if (step > 0) {
      steps.push(step);
      growing += 1;
    }
  }
  const heights = shown.slice(1).map((f, i) => f.height - shown[i].height);
  const last = shown.at(-1)!;
  const saved = frames[frames.indexOf(last) + 1];
  return {
    /** Words shown that the finished reply does not have where they were: a flicker. */
    taken,
    /** Frames in which the reply grew. */
    growing,
    /** The most it grew in one frame, in letters. */
    biggestStep: Math.max(0, ...steps),
    /** The most its height changed in one frame while it streamed in. */
    biggestRise: Math.max(0, ...heights.slice(1)),
    /** Whether it ever got shorter while it streamed in. */
    shrank: heights.some((h) => h < -1),
    /** How far anything earlier in the conversation moved, in pixels. */
    moved: Math.max(...frames.map((f) => f.anchor)) - Math.min(...frames.map((f) => f.anchor)),
    /** How much the reply's height changed when the saved reply took its place. */
    swap: saved ? Math.abs(saved.height - last.height) : 0,
    /** Whether the words changed when the saved reply took its place. */
    swapChanged: saved ? saved.words !== last.words : false,
    /** Seconds from the first words to the whole reply. */
    seconds: (last.time - (shown.find((f) => f.words)?.time ?? last.time)) / 1000,
    wrote: frames.some((f) => f.writing),
    typed: frames.some((f) => f.typing),
  };
}

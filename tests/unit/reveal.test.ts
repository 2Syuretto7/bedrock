/**
 * The tutor's reply as it streams in (lib/reveal.ts): revealed at a
 * steady pace, and cut only where what is shown reads as it will in the end.
 *
 * The cut is checked the way a learner would notice it going wrong: replies
 * with maths, code, lists and bold are streamed in letter by letter, and at
 * every moment the words shown and the blocks they sit in must be the start
 * of the finished reply's. A `$`, a `**` or a "1." that later vanishes, or a
 * line that later becomes a list, would break that. Formulas are typeset
 * whole and written out as the reveal passes through them.
 */
import { micromark } from "micromark";
import { math } from "micromark-extension-math";
import type { HtmlExtension } from "micromark-util-types";
import { mathHtml } from "micromark-extension-math";
import { describe, expect, it } from "vitest";
import { renderMarkdown } from "@/lib/markdown";
import { cutReveal, PACE, readMarks, START, stepPace, type Pace } from "@/lib/reveal";

/** Formulas as a placeholder, so the words around them can be compared. */
const stubMaths: HtmlExtension = {
  enter: {
    mathFlow() {
      this.tag("<div>");
    },
    mathFlowFenceMeta() {
      this.buffer();
    },
    mathText() {
      this.buffer();
    },
  },
  exit: {
    mathFlow() {
      this.tag(`[${this.resume().trim()}]</div>`);
      this.setData("mathFlowOpen");
      this.setData("slurpOneLineEnding");
    },
    mathFlowFence() {
      if (!this.getData("mathFlowOpen")) {
        this.setData("mathFlowOpen", true);
        this.setData("slurpOneLineEnding", true);
        this.buffer();
      }
    },
    mathFlowFenceMeta() {
      this.resume();
    },
    mathFlowValue(token) {
      this.raw(this.sliceSerialize(token));
    },
    mathText() {
      this.tag(`[${this.resume()}]`);
    },
    mathTextData(token) {
      this.raw(this.sliceSerialize(token));
    },
  },
};

const render = (source: string) => micromark(source, { extensions: [math()], htmlExtensions: [stubMaths] });

const words = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const blocks = (html: string) => [...html.matchAll(/<(p|li|ol|ul|pre|h[1-6]|blockquote|hr|div)\b/g)].map((m) => m[1]);

/** Replies of the kind the tutor writes, with every construct it uses. */
const REPLIES = [
  "Good question. A name in Python points at a value, and the latest assignment is the one that counts.",
  "Think of $f(x) = x^2$ near $x = 3$. What happens to $\\frac{f(3+h) - f(3)}{h}$ as $h$ shrinks?",
  "Here is the idea:\n\n$$\n\\lim_{h \\to 0} \\frac{(x+h)^2 - x^2}{h} = 2x\n$$\n\nSo the slope at $x$ is **twice** $x$.",
  "Try it in steps:\n\n1. Expand $(x+h)^2$.\n2. Subtract $x^2$.\n3. Divide by $h$, then let $h \\to 0$.\n\nWhich step surprises you?",
  "Look at this loop:\n\n```python\ntotal = 0\nfor n in range(1, 4):\n    total += n\nprint(total)\n```\n\nWhat does `total` hold after the *second* pass?",
  "A list keeps order:\n\n- `append` adds at the end\n- `insert(i, x)` puts $x$ before index $i$\n- `pop()` takes the last one off\n\nWhich would you use for a **queue**?",
  "## Two ways to see it\n\nAlgebra says $a^2 - b^2 = (a - b)(a + b)$. A picture says the same: cut a $b \\times b$ square from an $a \\times a$ one.\n\n> The picture is the proof.\n\nWhich do you find *more* convincing, and **why**?",
  "**Bold first**, then plain. Then *italic with $x$ inside* and `code with $ in it`, and an escaped \\* star.",
  "It costs $5 at the shop, which is not maths.\n\nBut $5 + 5 = 10$ is.",
  "The rule $$x^2 \\ge 0$$ holds for every real $x$, since $x \\cdot x$ is a product of two numbers with the same sign.",
  "Notice that 2 * 3 is 6 and snake_case_names keep their underscores.",
  "Use _underscores_ for *emphasis*, or __strong__ too, and ***both*** at once.",
  "See [the docs](https://docs.python.org/3/) for more, or <https://python.org>.",
  "Nested:\n\n- one\n  - nested $x$\n  - nested two\n- back out",
  "> A quote that runs\n> over two lines with $y$.\n\nAfter it, plain text.",
  "Powers: 2**3 is 8 in Python, and x**2 squares x.",
  "A hard break here\\\nand the next line, then caf\u00e9 and na\u00efve.",
  "### A small heading\nText under it, with `code`.\n\n---\n\nAfter the rule.",
  "1. First the base case.\n\n   ```python\n   def f(n):\n       return 1 if n == 0 else n * f(n - 1)\n   ```\n\n2. Then the step: assume $f(k) = k!$.",
];

/** Every check of a cut against the finished reply. */
function expectFaithful(reply: string, received: string, at: number, whole: boolean) {
  const final = render(reply);
  const cut = cutReveal(readMarks(received), at, whole);
  expect(cut.at).toBeLessThanOrEqual(received.length);
  const shown = render(cut.source);
  const context = `${JSON.stringify(received)} cut at ${cut.at}: ${JSON.stringify(cut.source)}`;
  expect(words(final).startsWith(words(shown)), `${context} shows "${words(shown)}"`).toBe(true);
  const b = blocks(shown);
  expect(blocks(final).slice(0, b.length), `${context} has blocks ${b.join(" ")}`).toEqual(b);
  return cut;
}

describe("cutting a reply as it streams in", () => {
  // One test for each reply, so that each stays well within its time on a slow machine.
  it.for(REPLIES.map((reply, i) => [i + 1, reply] as const))(
    "shows only what finished reply %i shows, at every letter, while it streams in",
    ([, reply]) => {
      for (let j = 0; j <= reply.length; j += 1) {
        const received = reply.slice(0, j);
        // The reveal caught up with the text, and a little behind it.
        for (const at of new Set([j, j - 1, j - 3, Math.floor(j / 2)])) {
          if (at >= 0) expectFaithful(reply, received, at, false);
        }
      }
    },
  );

  it.for(REPLIES.map((reply, i) => [i + 1, reply] as const))(
    "shows only what finished reply %i shows, at every letter, once it is in",
    ([, reply]) => {
      for (let at = 0; at <= reply.length; at += 1) expectFaithful(reply, reply, at, true);
    },
  );

  it("reaches the whole reply, typeset exactly as the server types it", () => {
    for (const reply of REPLIES) {
      const cut = cutReveal(readMarks(reply), reply.length, true);
      expect(cut.at).toBe(reply.length);
      expect(cut.wipe).toBeNull();
      expect(renderMarkdown(cut.source)).toBe(renderMarkdown(reply));
    }
  });

  it("never moves back once the whole reply is in", () => {
    for (const reply of REPLIES) {
      const marks = readMarks(reply);
      let last = 0;
      for (let at = 0; at <= reply.length; at += 1) {
        const { at: k } = cutReveal(marks, at, true);
        expect(k).toBeGreaterThanOrEqual(last);
        last = k;
      }
    }
  });

  it("writes a formula out as the reveal passes through it, typeset whole at its final size", () => {
    const reply = "So $\\frac{a}{b}$ is a ratio.";
    const marks = readMarks(reply);
    const start = reply.indexOf("$");
    const end = reply.lastIndexOf("$") + 1;
    const before = cutReveal(marks, start, true);
    expect(before.source).toBe("So ");
    expect(before.wipe).toBeNull();
    const half = cutReveal(marks, Math.floor((start + end) / 2), true);
    expect(half.source).toBe("So $\\frac{a}{b}$");
    expect(half.wipe).toBeGreaterThan(0.3);
    expect(half.wipe).toBeLessThan(0.7);
    const after = cutReveal(marks, end + 1, true);
    expect(after.wipe).toBeNull();
    expect(after.source).toBe("So $\\frac{a}{b}$ ");
  });

  it("waits at a $ until its formula has arrived, and at display maths until its closing $$", () => {
    const inline = cutReveal(readMarks("Take $\\frac{1}{"), 16, false);
    expect(inline.source).toBe("Take ");
    const display = cutReveal(readMarks("Here:\n\n$$\nx^2 +"), 14, false);
    expect(display.source).toBe("Here:\n\n");
    // A $ that never closes is shown as it is once its line is done.
    const price = cutReveal(readMarks("It costs $5 there.\n"), 19, false);
    expect(price.source).toBe("It costs $5 there.\n");
  });

  it("closes bold, italics and code cut short, before the space at the end", () => {
    const marks = readMarks("A **very bold claim** and `some code` here.");
    expect(cutReveal(marks, 14, false).source).toBe("A **very bold** ");
    expect(cutReveal(marks, 31, false).source).toBe("A **very bold claim** and `some`");
    // The opening mark appears with the first letter inside it, never alone.
    expect(cutReveal(marks, 4, false).source).toBe("A **v**");
  });

  it("shows a list's marker with the first word of its item, never alone or in the line above", () => {
    const marks = readMarks("Steps:\n1. Expand it");
    expect(cutReveal(marks, 7, false).source).toBe("Steps:\n");
    expect(cutReveal(marks, 8, false).source).toBe("Steps:\n1. E");
    expect(cutReveal(readMarks("Steps:\n1"), 8, false).source).toBe("Steps:\n");
    expect(cutReveal(readMarks("Steps:\n\n- "), 10, false).source).toBe("Steps:\n\n");
  });

  it("opens a code block with its first letter, once its opening line is complete", () => {
    expect(cutReveal(readMarks("Look:\n\n```pyt"), 13, false).source).toBe("Look:\n\n");
    expect(cutReveal(readMarks("Look:\n\n```python\n"), 17, false).source).toBe("Look:\n\n");
    const typing = cutReveal(readMarks("Look:\n\n```python\nx = 1\ny"), 20, false);
    expect(typing.source).toBe("Look:\n\n```python\nx =");
  });
});

/** Runs the pace at 60 frames a second, with text arriving as `arrivals` says. */
function run(arrivals: Array<{ at: number; letters: number }>, total: number, wholeAt: number) {
  const frames: Pace[] = [];
  let pace = START;
  let received = 0;
  for (let t = 0; t < 30 && pace.shown < total; t += 1 / 60) {
    received = arrivals.filter((a) => a.at <= t).reduce((n, a) => n + a.letters, 0);
    pace = stepPace(pace, received, t >= wholeAt, 1 / 60);
    frames.push(pace);
  }
  return frames;
}

describe("the pace of the reveal", () => {
  it("reveals a hint that arrives whole at a steady pace, finishing within a couple of seconds", () => {
    const frames = run([{ at: 0, letters: 600 }], 600, 0);
    const seconds = frames.length / 60;
    expect(seconds).toBeLessThan(PACE.finishWithin + 0.4);
    expect(seconds).toBeGreaterThan(1);
    // No lurch: after the gentle start, each frame reveals much what the last did.
    const steps = frames.slice(1).map((f, i) => f.shown - frames[i].shown);
    const steady = steps.slice(Math.round(0.4 * 60), -2);
    expect(Math.max(...steady) - Math.min(...steady)).toBeLessThan(2.5);
  });

  it("keeps moving between bursts of a streaming reply, without running dry or racing", () => {
    // A burst of 40 letters every 150 ms: about 270 letters a second.
    const arrivals = Array.from({ length: 20 }, (_, i) => ({ at: i * 0.15, letters: 40 }));
    const frames = run(arrivals, 800, 3);
    const steps = frames.slice(1).map((f, i) => f.shown - frames[i].shown);
    // Once under way, every frame reveals something, and none reveals a burst at once.
    const moving = steps.slice(20, Math.round(2.9 * 60));
    expect(Math.min(...moving)).toBeGreaterThan(0);
    expect(Math.max(...moving)).toBeLessThan(12);
  });

  it("never reveals more than has arrived, and never goes back", () => {
    let pace = START;
    let received = 0;
    for (let i = 0; i < 600; i += 1) {
      if (i % 7 === 0) received += (i * 13) % 50;
      const next = stepPace(pace, received, i > 500, (i % 5) / 60);
      expect(next.shown).toBeLessThanOrEqual(received);
      expect(next.shown).toBeGreaterThanOrEqual(pace.shown);
      pace = next;
    }
  });

  it("does not jump when a hidden tab comes back after a long pause", () => {
    const pace = stepPace({ shown: 10, rate: 300 }, 1000, false, 5);
    expect(pace.shown - 10).toBeLessThan(PACE.maxRate * PACE.maxStep + 1);
  });
});

describe("typesetting", () => {
  it("gives exactly the HTML micromark's own maths extension gives, formulas remembered or not", () => {
    const options = {
      throwOnError: false,
      errorColor: "var(--color-error)",
      strict: "ignore" as const,
      trust: false,
      output: "htmlAndMathml" as const,
    };
    const plain = (s: string) =>
      micromark(s, { extensions: [math()], htmlExtensions: [mathHtml(options)] }).replace(
        /<pre>/g,
        '<pre tabindex="0">',
      );
    for (const reply of [
      ...REPLIES,
      "Broken $\\frac{1}{$ maths",
      "$$\n\\begin{aligned}a&=b\\\\c&=d\\end{aligned}\n$$",
    ]) {
      expect(renderMarkdown(reply)).toBe(plain(reply));
      // A second time, from the remembered formulas.
      expect(renderMarkdown(reply)).toBe(plain(reply));
    }
  });

  it("keeps a command's options whole in a sentence, and leaves a code block as it is", () => {
    const keep = (option: string) => `<span class="whitespace-nowrap">${option}</span>`;
    expect(renderMarkdown("Run `git reset --hard HEAD~1`, then `git log -1 --format=%s`.")).toBe(
      `<p>Run <code>git reset ${keep("--hard")} HEAD~1</code>, then <code>git log ${keep("-1")} ${keep("--format=%s")}</code>.</p>`,
    );
    expect(renderMarkdown("`5 - 3` and `a-b`, and `--` alone")).not.toContain("span");
    expect(renderMarkdown("```\ngit reset --hard\n```")).not.toContain("span");
    // Longer than a phone is wide: it may break, or the page would scroll sideways.
    expect(renderMarkdown("`--a-very-long-option-that-would-not-fit-a-phone`")).not.toContain("span");
  });
});

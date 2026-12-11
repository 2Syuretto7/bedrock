"use client";

import { useEffect, useRef } from "react";
import type { Marks, Pace } from "@/lib/reveal";
import { ReplyView } from "./reply-view";
import { loadTypesetter, typesetter, typesetterFailed } from "./typesetter";

/** The tutor's reply as it arrives, shared by the panel that reads the stream and the view that draws it. */
export class ReplyStream {
  /** The reply's text received so far. */
  text = "";
  /** All of its text has arrived. */
  whole = false;
  /** How far the reveal has gone, kept here so a panel closed and opened again carries on. */
  pace: Pace | null = null;
  /** Whether a view is drawing it now. */
  drawing = false;
  /** Resolves once the whole reply is drawn and at rest. */
  readonly settled: Promise<void>;
  private resolve!: () => void;

  constructor() {
    this.settled = new Promise<void>((resolve) => {
      this.resolve = resolve;
    });
  }

  append(text: string) {
    this.text += text;
  }

  /** Every word of the reply is in. */
  complete() {
    this.whole = true;
  }

  advance(pace: Pace) {
    this.pace = pace;
  }

  draw(drawing: boolean) {
    this.drawing = drawing;
    // Closed before the reply was drawn: the panel shows it whole when it opens again.
    if (!drawing && this.whole) this.settle();
  }

  settle() {
    this.resolve();
  }
}

/** The classes of a typeset message, shared with the finished reply so the two look the same. */
export const TYPESET =
  "[&_.katex-display]:overflow-x-auto [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 " +
  "[&_code]:font-mono [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-hairline [&_pre]:px-3 [&_pre]:py-2 [&_pre]:text-log " +
  "[&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5";

/**
 * A reply as it streams in (lib/reveal.ts, ./reply-view.ts): the
 * tutor's word for what it is doing until the first words, in the place
 * they will appear, then the reply revealed at a steady pace, typeset as it
 * goes. Once the whole reply is drawn and at rest it settles, and the panel
 * puts the saved reply, the same HTML, in its place.
 */
export function StreamingReply({ stream, status }: { stream: ReplyStream; status: string }) {
  const clip = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const view = new ReplyView(clip.current!, content.current!, calm);
    stream.draw(true);
    void loadTypesetter();
    let marks: Marks | null = null;
    let whole = false;
    let reach = 0;
    let source: string | null = null;
    let html = "";
    let last: number | null = null;
    let frame = 0;
    const tick = (now: number) => {
      const dt = last === null ? 0 : (now - last) / 1000;
      last = now;
      const t = typesetter();
      if (!t) {
        if (typesetterFailed() && stream.whole) return stream.settle();
        frame = requestAnimationFrame(tick);
        return;
      }
      if (marks?.text !== stream.text || whole !== stream.whole) {
        marks = t.readMarks(stream.text);
        whole = stream.whole;
        // As far as the text received so far can be shown: the reveal eases towards it, never into a wall.
        reach = t.cutReveal(marks, stream.text.length, whole).at;
      }
      const pace = t.stepPace(stream.pace ?? t.START, reach, whole, dt);
      const cut = t.cutReveal(marks, pace.shown, whole);
      // The cut may move past a link or back before an unfinished mark: the pace follows it.
      stream.advance(cut.at === Math.floor(pace.shown) ? pace : { ...pace, shown: cut.at });
      if (cut.source !== source) {
        source = cut.source;
        html = t.renderMarkdown(source);
      }
      const waiting = cut.at === 0;
      if (label.current) label.current.style.opacity = waiting ? "" : "0";
      const rest = view.frame(html, cut.wipe, waiting ? (label.current?.offsetHeight ?? 0) : 0, now);
      if (whole && cut.at >= stream.text.length && rest) return stream.settle();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      stream.draw(false);
    };
  }, [stream]);

  return (
    <div ref={clip} className="relative min-h-4 overflow-y-clip" data-testid="tutor-streaming">
      <p
        ref={label}
        aria-hidden="true"
        className="absolute inset-x-0 top-0 font-mono text-mono-label text-ink-faint uppercase transition-opacity duration-150 ease-standard"
      >
        <span className="tutor-waiting">{status}…</span>
      </p>
      <div ref={content} className={TYPESET} />
    </div>
  );
}

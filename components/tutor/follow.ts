"use client";

import { useCallback, useEffect, useRef } from "react";

/** How quickly the conversation glides down to the newest line, in seconds. */
const GLIDE = 0.1;
/** Within this many pixels of the end counts as at the end. */
const NEAR_END = 48;

/**
 * Keeps the conversation's newest line in view while a reply streams in,
 * gliding down as it grows rather than jumping, as long as the learner is
 * at the end. Scrolled up to read something earlier, they stay where they
 * are until they come back down. With reduced motion it keeps up at once.
 *
 * `list` goes on the scrolling list. `active` is whether a reply is under
 * way, and `shown` whether the list is on the page.
 */
export function useFollow(active: boolean, shown: boolean) {
  const list = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const ours = useRef<number | null>(null);
  const frame = useRef(0);
  const live = useRef(active);

  const glide = useCallback(() => {
    const el = list.current;
    if (!el || frame.current) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last: number | null = null;
    const tick = (now: number) => {
      const dt = last === null ? 1 / 60 : (now - last) / 1000;
      last = now;
      const end = el.scrollHeight - el.clientHeight;
      const gap = end - el.scrollTop;
      if (pinned.current && gap > 0.5) {
        // At least a pixel a frame, so a glide never stalls on rounding.
        const step = calm ? gap : Math.min(gap, Math.max(1, gap * (1 - Math.exp(-dt / GLIDE))));
        el.scrollTop += step;
        ours.current = el.scrollTop;
      }
      if (!live.current && (!pinned.current || end - el.scrollTop <= 0.5)) {
        frame.current = 0;
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    live.current = active;
    if (active) glide();
  }, [active, glide]);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const onScroll = () => {
      // The learner's own scrolling decides whether to keep following.
      if (ours.current !== null && Math.abs(el.scrollTop - ours.current) < 2) return;
      ours.current = null;
      pinned.current = el.scrollHeight - el.clientHeight - el.scrollTop < NEAR_END;
      if (pinned.current && live.current) glide();
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    if (live.current) glide();
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [glide, shown]);

  /** Follows from now on: the learner has just sent a message. */
  const pin = useCallback(() => {
    pinned.current = true;
    glide();
  }, [glide]);

  /** Shows the end at once, as when a conversation first loads. */
  const jump = useCallback(() => {
    const el = list.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    ours.current = el.scrollTop;
    pinned.current = true;
  }, []);

  return { list, pin, jump, glide };
}

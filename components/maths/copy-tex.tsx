"use client";

import { useEffect } from "react";

/**
 * Copying maths copies its TeX between dollar signs, such as "$d \le \sqrt{n}$",
 * which the tutor and any editor read, instead of the formula twice over
 * ("d d"), once from the MathML screen readers use and once from its drawing.
 * KaTeX's own copy handler does it; it needs the page, so it loads once the
 * page is running.
 */
export function CopyTex() {
  useEffect(() => {
    void import("katex/contrib/copy-tex");
  }, []);
  return null;
}

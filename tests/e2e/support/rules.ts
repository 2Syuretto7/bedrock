import type { Page } from "@playwright/test";

/**
 * Hairline rules drawn twice, as Arnav asked there never be: a rule with
 * another just below it over the same span and nothing between them, such
 * as a list's closing rule above the next section's, or one block's
 * closing rule above the next one's opening rule. Bedrock draws a rule only
 * where it divides something. Returns each pair found in `scope`, in
 * words, so that a test can expect none.
 *
 * A rule is the top or bottom border of an element with no side borders (a
 * box's edges are not rules). Anything between two rules counts as
 * something: text, a control, a picture, a box or a filled surface. What is
 * folded away in a closed disclosure does not. A pane that scrolls on its
 * own, such as the output under the editor, keeps its empty space for what
 * comes next, so a rule in it and one outside it are never a pair.
 */
export async function doubledRules(page: Page, scope = "main"): Promise<string[]> {
  return page
    .locator(scope)
    .first()
    .evaluate((root) => {
      type Rule = { y: number; x1: number; x2: number; what: string; el: Element };
      type Thing = { top: number; bottom: number; left: number; right: number };
      const name = (el: Element) => {
        const tag = el.tagName.toLowerCase();
        const test = el.getAttribute("data-testid");
        const classes = (el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean).slice(0, 4).join(".");
        return test ? `${tag}[data-testid=${test}]` : classes ? `${tag}.${classes}` : tag;
      };
      const shown = (colour: string) => colour !== "transparent" && !/rgba\([^)]*,\s*0\)$/.test(colour);
      const folded = (el: Element) => {
        const shut = el.parentElement?.closest("details:not([open])");
        return Boolean(shut) && !el.closest("summary");
      };
      const canvas = getComputedStyle(document.body).backgroundColor;
      const rules: Rule[] = [];
      const things: Thing[] = [];
      const panes: Element[] = [];
      const REPLACED = [
        "img",
        "svg",
        "canvas",
        "input",
        "textarea",
        "select",
        "button",
        "iframe",
        "video",
        "math-field",
      ];

      for (const el of [root, ...root.querySelectorAll("*")]) {
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") continue;
        const box = el.getBoundingClientRect();
        if (box.width === 0 || box.height === 0 || folded(el)) continue;
        const side = (s: "Top" | "Bottom" | "Left" | "Right") =>
          parseFloat(style.getPropertyValue(`border-${s.toLowerCase()}-width`)) > 0 &&
          style.getPropertyValue(`border-${s.toLowerCase()}-style`) !== "none" &&
          shown(style.getPropertyValue(`border-${s.toLowerCase()}-color`));
        const boxed = side("Left") || side("Right");
        if (!boxed) {
          if (side("Top")) rules.push({ y: box.top, x1: box.left, x2: box.right, what: `${name(el)} (top)`, el });
          if (side("Bottom")) {
            const width = parseFloat(style.borderBottomWidth);
            rules.push({ y: box.bottom - width, x1: box.left, x2: box.right, what: `${name(el)} (bottom)`, el });
          }
        }
        // A pane has a height of its own: its content scrolls in it, or leaves space below. A table
        // that scrolls sideways is as tall as the table, and is not one.
        if (el !== root && /(auto|scroll)/.test(style.overflowY)) {
          const end = Math.max(box.top, ...[...el.children].map((child) => child.getBoundingClientRect().bottom));
          if (el.scrollHeight > el.clientHeight + 1 || end < box.bottom - 8) panes.push(el);
        }
        const filled = shown(style.backgroundColor) && style.backgroundColor !== canvas;
        if (boxed || filled || REPLACED.includes(el.tagName.toLowerCase())) things.push(box);
      }
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!node.textContent?.trim() || !parent || folded(parent)) continue;
        if (getComputedStyle(parent).visibility === "hidden") continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) if (r.width && r.height) things.push(r);
      }

      rules.sort((a, b) => a.y - b.y);
      const found: string[] = [];
      for (const [i, upper] of rules.entries()) {
        if (upper.x2 - upper.x1 < 40) continue;
        for (const lower of rules.slice(i + 1)) {
          if (lower.x2 - lower.x1 < 40 || lower.y - upper.y < 1.5) continue;
          const x1 = Math.max(upper.x1, lower.x1);
          const x2 = Math.min(upper.x2, lower.x2);
          // Only a rule below over most of the same span is this one's neighbour.
          if (x2 - x1 < 0.6 * Math.min(upper.x2 - upper.x1, lower.x2 - lower.x1)) continue;
          if (panes.some((pane) => pane.contains(upper.el) !== pane.contains(lower.el))) break;
          const between = things.some(
            (t) => t.bottom > upper.y + 1 && t.top < lower.y - 0.5 && Math.min(x2, t.right) - Math.max(x1, t.left) > 4,
          );
          if (!between) found.push(`${upper.what} and ${lower.what}, ${Math.round(lower.y - upper.y)} px apart`);
          break;
        }
      }
      return found;
    });
}

/**
 * Code and output wider than its place that nothing scrolls, so that its end
 * runs off the page, out of reach on a phone. The page itself does not scroll
 * sideways then, so a check of its width alone misses it.
 */
export const cutOff = (page: Page, scope = "main"): Promise<string[]> =>
  page
    .locator(scope)
    .first()
    .evaluate((root) =>
      [...root.querySelectorAll("pre")]
        .filter((pre) => pre.scrollWidth > pre.clientWidth + 1 && getComputedStyle(pre).overflowX === "visible")
        .map((pre) => (pre.textContent ?? "").slice(0, 80)),
    );

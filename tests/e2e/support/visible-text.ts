import type { Page } from "@playwright/test";

/**
 * The words a sighted learner can see in `scope`, outside any button: text
 * that takes room on the screen, so neither a heading only screen readers
 * hear nor anything hidden counts. The home page expects none (Learn alone).
 */
export async function visibleTextOutsideButtons(page: Page, scope = "main"): Promise<string> {
  return page
    .locator(scope)
    .first()
    .evaluate((root) => {
      const words: string[] = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent?.trim();
        const parent = node.parentElement;
        if (!text || !parent || parent.closest("button")) continue;
        const box = parent.getBoundingClientRect();
        const style = getComputedStyle(parent);
        if (box.width <= 1 || box.height <= 1 || style.visibility === "hidden" || style.opacity === "0") continue;
        words.push(text);
      }
      return words.join(" ");
    });
}

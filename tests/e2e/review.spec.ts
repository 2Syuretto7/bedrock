import { expect, test, type Locator } from "@playwright/test";
import { SEQUENCE } from "@/content/curriculum";

/**
 * Every lesson opens with exactly three spaced-repetition review questions,
 * before its own first question. They are marked on the server like any
 * other question, and the same three stay until they are answered. The
 * first lesson reviews school arithmetic, which this test can work out from
 * the prompt's maths.
 */

/** The LaTeX source KaTeX keeps beside each formula. */
async function texOf(card: Locator) {
  return (await card.locator('annotation[encoding="application/x-tex"]').first().textContent()) ?? "";
}

/** The answer to a school arithmetic prompt, such as 1{,}234 + 567 or 84 \div 7. */
function work(tex: string): number {
  const clean = tex.replace(/\{,\}/g, "");
  const match = /(-?\d+)\s*(\+|-|\\times|\\div)\s*(-?\d+)/.exec(clean);
  if (!match) throw new Error(`Unexpected prompt: ${tex}`);
  const [a, op, b] = [Number(match[1]), match[2], Number(match[3])];
  return op === "+" ? a + b : op === "-" ? a - b : op === "\\times" ? a * b : a / b;
}

test.describe("the review at the top of each lesson", () => {
  for (const id of [SEQUENCE[0], SEQUENCE[1], SEQUENCE.at(-1)!, "mean-of-a-list"]) {
    test(`${id} opens with exactly three review questions`, async ({ page }) => {
      await page.goto(`/lab/${id}`);
      const region = page.getByRole("region", { name: "Lesson", exact: true });
      const reviews = region.locator("[data-review]");
      await expect(reviews).toHaveCount(3);
      for (const n of [1, 2, 3]) {
        await expect(reviews.nth(n - 1).getByRole("heading", { level: 3 })).toHaveText(`Review ${n} of 3`);
      }
      // The tutor knows the lesson's own questions only; reviews carry their own hints.
      await expect(reviews.getByRole("button", { name: "Ask the tutor about this question" })).toHaveCount(0);
      // All three come before the lesson's own first question.
      const order = await region.evaluate((root) =>
        Array.from(root.querySelectorAll("[data-review], [data-question]")).map((node) =>
          node.hasAttribute("data-review") ? "review" : "question",
        ),
      );
      expect(order.slice(0, 3)).toEqual(["review", "review", "review"]);
      expect(order.slice(3)).not.toContain("review");
    });
  }

  test("a review question is marked on the server, and stays answered", async ({ page }) => {
    await page.goto(`/lab/${SEQUENCE[0]}`);
    const reviews = page.locator("[data-review]");
    await expect(reviews).toHaveCount(3);
    const prompts = await reviews.evaluateAll((nodes) => nodes.map((node) => node.querySelector("form p")?.textContent));

    // Other screen sizes run this too; answer one that is still open, if any is.
    const firstOpen = page.locator("[data-review]:not([data-done])").first();
    let answered: string | null = null;
    if ((await firstOpen.count()) > 0) {
      answered = await firstOpen.getAttribute("data-review");
      // Held by its id: once solved, it is no longer the first open one.
      const open = page.locator(`[data-review="${answered}"]`);
      const answer = work(await texOf(open));
      const box = open.getByLabel("Your answer");
      await box.fill(String(answer + 1));
      await open.getByRole("button", { name: "Check", exact: true }).click();
      await expect(open.getByTestId("result")).toContainText("Not yet");
      await expect(open.getByTestId("explanation")).toHaveCount(0);

      await open.getByRole("button", { name: "Hint", exact: true }).click();
      await expect(open.getByRole("list", { name: "Hints" })).toBeVisible();

      await box.fill(String(answer));
      await open.getByRole("button", { name: "Check", exact: true }).click();
      await expect(open.getByTestId("result")).toContainText("Correct");
      await expect(open.getByTestId("explanation")).toBeVisible();
    }

    // The same three come back on reload, with the answered one still right.
    await page.reload();
    await expect(page.locator("[data-review]")).toHaveCount(3);
    const again = await page
      .locator("[data-review]")
      .evaluateAll((nodes) => nodes.map((node) => node.querySelector("form p")?.textContent));
    expect(again).toEqual(prompts);
    if (answered) {
      const card = page.locator(`[data-review="${answered}"]`);
      await expect(card).toHaveAttribute("data-done", "true");
      await expect(card.getByTestId("result")).toContainText("Correct");
      await expect(card.getByTestId("explanation")).toBeVisible();
    }
  });
});

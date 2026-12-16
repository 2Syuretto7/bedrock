import { expect, test } from "@playwright/test";

/**
 * Maths rendering (KaTeX, on the server) and the maths answer field
 * (MathLive), including its on-screen keyboard on touch screens.
 */

test.describe("maths rendering", () => {
  test("formulas are typeset on the server, with MathML for screen readers", async ({ page }) => {
    // Without running any script, the formulas are already in the HTML.
    const html = await (await page.request.get("/design")).text();
    expect(html).toContain('class="katex"');
    expect(html).toContain("<math");
    expect(html).toContain('display="block"');
  });

  test("lessons show their formulas", async ({ page }) => {
    await page.goto("/lessons/mean-of-a-list");
    await expect(page.locator(".tex-block .katex-display").first()).toBeVisible();
    await expect(page.locator(".tex-block math").first()).toHaveAttribute("display", "block");
    // KaTeX itself never ships to the browser.
    const scripts = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((entry) => entry.name)
        .filter((name) => name.endsWith(".js")),
    );
    for (const url of scripts) {
      const body = await (await page.request.get(url)).text();
      expect(body, url).not.toContain("KaTeX parse error");
    }
  });

  test("copying maths copies its TeX once, never the formula twice", async ({ page }) => {
    // The lesson whose proof that a composite number has a prime factor at most its square root was copied.
    await page.goto("/lessons/num-primes");
    await expect(page.locator(".tex .katex").first()).toBeVisible();
    // Selects a sentence with a formula in it and copies it, as the learner would to paste it to the tutor.
    const copy = () =>
      page.evaluate(() => {
        const maths = [...document.querySelectorAll(".katex")].find((k) => !k.closest(".katex-display"))!;
        const range = document.createRange();
        range.selectNodeContents(maths.closest("p") ?? maths.parentElement!.parentElement!);
        const selection = window.getSelection()!;
        selection.removeAllRanges();
        selection.addRange(range);
        const data = new DataTransfer();
        document.dispatchEvent(new ClipboardEvent("copy", { clipboardData: data, bubbles: true, cancelable: true }));
        return { text: data.getData("text/plain"), tex: maths.querySelector("annotation")!.textContent! };
      });
    const { tex } = await copy();
    await expect.poll(async () => (await copy()).text).toContain(`$${tex}$`);
  });

  test("loads the KaTeX fonts from Bedrock's own origin", async ({ page }) => {
    const fonts: string[] = [];
    page.on("response", (response) => {
      if (/KaTeX_.*\.woff2/.test(response.url())) fonts.push(`${response.status()} ${new URL(response.url()).origin}`);
    });
    await page.goto("/design");
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.fonts.check("20px KaTeX_Main"))).toBe(true);
    expect(fonts.length).toBeGreaterThan(0);
    for (const font of fonts) expect(font).toMatch(/^200 /);
    expect(new Set(fonts.map((font) => font.split(" ")[1]))).toEqual(new Set([new URL(page.url()).origin]));
  });
});

test.describe("maths answer field", () => {
  test("turns typing into LaTeX", async ({ page }) => {
    await page.goto("/design");
    await expect(page.getByTestId("maths-field")).toHaveAttribute("data-status", "ready");
    const field = page.locator("math-field");
    await field.click();
    await expect(field).toBeFocused();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.press("Backspace");
    await expect(page.getByTestId("maths-latex")).toHaveText("");
    await page.keyboard.type("x^2/2");
    await expect(page.getByTestId("maths-latex")).toHaveText("\\frac{x^2}{2}");
  });

  test("is labelled for screen readers", async ({ page }) => {
    await page.goto("/design");
    const field = page.locator("math-field");
    await expect(field).toHaveAttribute("aria-labelledby", /.+/);
    const labelId = await field.getAttribute("aria-labelledby");
    await expect(page.locator(`[id="${labelId}"]`)).toHaveText("Your answer");
  });

  test("opens a maths keyboard on touch screens", async ({ page, isMobile }) => {
    test.skip(!isMobile, "The keyboard opens by itself on touch screens only");
    await page.goto("/design");
    await expect(page.getByTestId("maths-field")).toHaveAttribute("data-status", "ready");
    const field = page.locator("math-field");
    await field.scrollIntoViewIfNeeded();
    await field.tap();
    await expect.poll(() => page.evaluate(() => window.mathVirtualKeyboard?.visible)).toBe(true);

    // Once it has slid in, the keyboard fills the bottom of the screen.
    const height = page.viewportSize()!.height;
    await expect
      .poll(() => page.evaluate(() => Math.round(window.mathVirtualKeyboard.boundingRect.bottom)))
      .toBeLessThanOrEqual(height + 1);
    expect(await page.evaluate(() => window.mathVirtualKeyboard.boundingRect.height)).toBeGreaterThan(150);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

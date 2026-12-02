import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

/**
 * The lesson workbench: Python runs in the browser, tests report
 * expected and actual values, Stop ends an endless loop, and the layout
 * fits phones, tablets and laptops. From tablet width up the editor sits
 * beside the lesson; on phones it opens inside the code question, so the
 * lesson stays one page. Only the standard library is used, so no package
 * downloads are needed.
 */

const SOLUTION = `def mean(xs):
    if not xs:
        raise ValueError("an empty list has no mean")
    return sum(xs) / len(xs)


print("mean is", mean([2, 4, 9]))
`;

const RUNNING_SOLUTION = `def running_mean(xs):
    out = []
    total = 0
    for i, x in enumerate(xs):
        total += x
        out.append(total / (i + 1))
    return out
`;

const isPhone = (info: TestInfo) => info.project.name === "mobile";

async function openLab(page: Page) {
  await page.goto("/lab/mean-of-a-list");
  const workbench = page.getByTestId("workbench");
  await expect(workbench).toHaveAttribute("data-layout", /phone|tablet|desktop/);
  // Python loads while the learner reads; wait for it so timings are fair.
  await expect(workbench).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
  return workbench;
}

async function setCode(page: Page, code: string) {
  const editor = page.getByRole("textbox", { name: /Code editor/ });
  await editor.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText(code);
  await expect(editor).toContainText(code.split("\n")[0]);
}

const runButton = (page: Page) => page.getByRole("button", { name: "Run", exact: true });
const consoleLog = (page: Page) => page.getByRole("log", { name: "Console output" });

test.describe("workbench", () => {
  test("is cross-origin isolated, so Stop is instant", async ({ page }) => {
    await openLab(page);
    expect(await page.evaluate(() => crossOriginIsolated)).toBe(true);
  });

  test("runs code and shows what it prints", async ({ page }) => {
    await openLab(page);
    await setCode(page, SOLUTION);
    await runButton(page).click();

    // On phones the output sits under the editor and scrolls into view.
    await expect(consoleLog(page)).toBeVisible();
    await expect(consoleLog(page)).toContainText("mean is 5.0");
    await expect(consoleLog(page)).toContainText(/Finished in/);
  });

  test("shows expected and actual values for failing tests", async ({ page }) => {
    await openLab(page);
    await page.getByRole("button", { name: "Run tests" }).click();

    const results = page.getByRole("region", { name: "Test results" });
    await expect(results).toContainText("1 of 5 tests passed");
    const first = results.getByRole("listitem").filter({ hasText: "test_three_numbers" });
    await expect(first).toContainText("Failed");
    await expect(first.getByRole("definition").first()).toHaveText("2");
    await expect(first.getByRole("definition").nth(1)).toHaveText("0");

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });

  test("passes every test with a correct answer, and marks the question done", async ({ page }) => {
    await openLab(page);
    await setCode(page, SOLUTION);
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(page.getByRole("region", { name: "Test results" })).toContainText("All 5 tests passed");

    const question = page.locator("#question-lab-mean");
    await expect(question).toHaveAttribute("data-done", "true");
    await expect(question.getByText("Every test passes")).toBeVisible();
    await expect(page.getByTestId("practice-note")).toContainText("One of eight questions done");
  });

  test("Stop ends an endless loop within two seconds and Python stays ready", async ({ page }) => {
    await openLab(page);
    await setCode(page, "count = 0\nwhile True:\n    count += 1\n");
    await runButton(page).click();

    const workbench = page.getByTestId("workbench");
    await expect(workbench).toHaveAttribute("data-runtime", "running");
    await page.waitForTimeout(500);

    const started = Date.now();
    await page.getByRole("button", { name: "Stop" }).click();
    await expect(runButton(page)).toBeVisible();
    expect(Date.now() - started).toBeLessThan(2000);
    await expect(consoleLog(page)).toContainText("Stopped");

    // The interpreter survives the interrupt, so the next run starts at once.
    await setCode(page, 'print("still here")\n');
    await runButton(page).click();
    await expect(consoleLog(page)).toContainText("still here");
  });

  test("points to the line of an error and jumps there", async ({ page }) => {
    await openLab(page);
    await setCode(page, "x = 1\ny = 0\nprint(x / y)\n");
    await runButton(page).click();
    await expect(consoleLog(page)).toContainText("ZeroDivisionError");
    // The traceback names the question's own file, as the editor does.
    await expect(consoleLog(page)).toContainText('File "mean.py", line 3');

    await page.getByRole("tab", { name: /^Errors/ }).click();
    const errors = page.getByRole("region", { name: "Errors" });
    await expect(errors).toContainText("division by zero");
    await errors.getByRole("button", { name: "Go to line 3 in mean.py" }).click();

    const editor = page.getByRole("textbox", { name: /Code editor/ });
    await expect(editor).toBeVisible();
    await expect(editor).toBeFocused();
    const selected = await page.evaluate(() => window.getSelection()?.toString());
    expect(selected).toBe("print(x / y)");
  });

  test("keeps the code after a reload", async ({ page }) => {
    await openLab(page);
    await setCode(page, 'print("kept")\n');
    await page.waitForTimeout(600);
    await page.reload();
    await expect(page.getByRole("textbox", { name: /Code editor/ })).toContainText('print("kept")');
  });
});

test.describe("code questions in the lesson", () => {
  test("each code question takes the editor in turn, and keeps its own code", async ({ page }, info) => {
    const workbench = await openLab(page);
    const first = page.locator("#question-lab-mean");
    const second = page.locator("#question-lab-running-mean");
    const label = page.getByTestId("editor-label");
    const editor = page.getByRole("textbox", { name: /Code editor/ });

    // The first code question holds the editor when the lesson opens.
    await expect(workbench).toHaveAttribute("data-active-question", "lab-mean");
    await expect(label).toContainText("mean.py");
    await setCode(page, 'print("first")\n');

    const turnTo = isPhone(info) ? "Write the code here" : "Open in the editor";
    await second.getByRole("button", { name: turnTo }).click();
    await expect(workbench).toHaveAttribute("data-active-question", "lab-running-mean");
    await expect(label).toContainText("running_mean.py");
    await expect(editor).toBeFocused();
    await expect(editor).toContainText("def running_mean(xs):");
    await expect(first.getByRole("button", { name: turnTo })).toBeVisible();
    if (isPhone(info)) {
      // On phones the editor and output move into the question itself.
      await expect(second.getByTestId("inline-work")).toBeVisible();
      await expect(first.getByTestId("inline-work")).toHaveCount(0);
    } else {
      await expect(second.getByTestId("in-editor")).toBeVisible();
    }

    // Back to the first: its code is as the learner left it.
    await first.getByRole("button", { name: turnTo }).click();
    await expect(workbench).toHaveAttribute("data-active-question", "lab-mean");
    await expect(editor).toContainText('print("first")');
  });

  test("the running mean passes its tests with a correct answer", async ({ page }, info) => {
    await openLab(page);
    const question = page.locator("#question-lab-running-mean");
    await question.getByRole("button", { name: isPhone(info) ? "Write the code here" : "Open in the editor" }).click();
    await expect(page.getByTestId("editor-label")).toContainText("running_mean.py");

    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(page.getByRole("region", { name: "Test results" })).toContainText(/of 5 tests passed/);

    await setCode(page, RUNNING_SOLUTION);
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(page.getByRole("region", { name: "Test results" })).toContainText("All 5 tests passed");
    await expect(question).toHaveAttribute("data-done", "true");
  });
});

test.describe("workbench shortcuts", () => {
  test.skip(({ isMobile }) => isMobile, "Phones have no keyboard shortcuts");

  test("runs with Ctrl+Enter and stops with Ctrl+.", async ({ page }) => {
    await openLab(page);
    await setCode(page, "while True:\n    pass\n");
    await page.keyboard.press("ControlOrMeta+Enter");
    await expect(page.getByTestId("workbench")).toHaveAttribute("data-runtime", "running");

    // From outside the editor too.
    await page.getByRole("heading", { level: 1 }).click();
    await page.keyboard.press("ControlOrMeta+.");
    await expect(page.getByTestId("workbench")).toHaveAttribute("data-runtime", "ready");
    await expect(consoleLog(page)).toContainText("Stopped");
  });
});

type Box = { x: number; y: number; width: number; height: number };

/** Lesson on the left half; code over output on the right, two thirds to one third. */
function expectSplit(lesson: Box, code: Box, output: Box, whole: Box) {
  // Side by side: code and output start where the lesson ends (after the 1 px divider).
  expect(code.x).toBeGreaterThan(lesson.x + lesson.width - 2);
  expect(Math.abs(output.x - code.x)).toBeLessThan(2);
  expect(output.y).toBeGreaterThan(code.y + code.height - 2);
  // Half and half, within the divider and rounding.
  expect(Math.abs(lesson.width - whole.width / 2)).toBeLessThan(2);
  expect(Math.abs(code.width - whole.width / 2)).toBeLessThan(2);
  // Two thirds and one third of the right half's height.
  const right = code.height + output.height;
  expect(Math.abs(code.height - (right * 2) / 3)).toBeLessThan(2);
  expect(Math.abs(output.height - right / 3)).toBeLessThan(2);
}

test.describe("workbench layout", () => {
  test("lesson on the left half, code top right two thirds, output bottom right third", async ({ page }) => {
    test.skip(test.info().project.name === "mobile", "Phones keep the editor inside the lesson");
    const workbench = await openLab(page);
    await expect(workbench).toHaveAttribute("data-layout", "desktop");

    const lesson = (await page.getByRole("region", { name: "Lesson", exact: true }).boundingBox())!;
    const code = (await page.getByRole("region", { name: "Code", exact: true }).boundingBox())!;
    const output = (await page.getByRole("region", { name: "Output", exact: true }).boundingBox())!;
    const whole = (await workbench.boundingBox())!;
    expectSplit(lesson, code, output, whole);
    // The workbench fills the screen below the fixed top bar.
    expect(lesson.y).toBe(56);
    expect(Math.round(output.y + output.height)).toBe(page.viewportSize()!.height);

    // Keyboard resizing, remembered after a reload.
    const divider = page.getByRole("separator", { name: "Resize lesson" });
    await divider.focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
    const wider = (await page.getByRole("region", { name: "Lesson", exact: true }).boundingBox())!.width;
    expect(wider).toBeGreaterThan(lesson.width + 20);

    await page.reload();
    await expect(page.getByTestId("workbench")).toHaveAttribute("data-layout", "desktop");
    const restored = (await page.getByRole("region", { name: "Lesson", exact: true }).boundingBox())!.width;
    expect(Math.abs(restored - wider)).toBeLessThan(2);
  });

  test("phones keep the lesson as one page, with the editor inside the code question", async ({ page }) => {
    test.skip(test.info().project.name !== "mobile", "Phone layout");
    const workbench = await openLab(page);
    await expect(workbench).toHaveAttribute("data-layout", "phone");

    // No tabs or separate screens: the editor and output open in the question.
    await expect(page.getByRole("tablist", { name: "Output views" })).toHaveCount(1);
    await expect(page.getByRole("tab", { name: /^(Lesson|Code)$/ })).toHaveCount(0);
    const lesson = page.getByRole("region", { name: "Lesson", exact: true });
    const question = page.locator("#question-lab-mean");
    await expect(question.getByRole("region", { name: "Code", exact: true })).toHaveCount(1);
    await expect(question.getByRole("region", { name: "Output", exact: true })).toHaveCount(1);
    await expect(lesson.locator("#question-lab-mean")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // The extra keys type into the editor without closing the keyboard.
    const editor = page.getByRole("textbox", { name: /Code editor/ });
    await editor.click();
    await expect(page.getByRole("toolbar", { name: "Extra keys" })).toBeVisible();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText("x = ");
    await page.getByRole("button", { name: "Open square bracket" }).click();
    await expect(editor).toContainText("x = [");
    await expect(editor).toBeFocused();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test.describe("tablet in portrait", () => {
    test.use({ viewport: { width: 820, height: 1180 } });

    test("keeps the lesson on the left half, with code over output on the right", async ({ page }) => {
      test.skip(test.info().project.name !== "tablet", "Runs once, at tablet size");
      const workbench = await openLab(page);
      await expect(workbench).toHaveAttribute("data-layout", "tablet");

      const lesson = (await page.getByRole("region", { name: "Lesson", exact: true }).boundingBox())!;
      const code = (await page.getByRole("region", { name: "Code", exact: true }).boundingBox())!;
      const output = (await page.getByRole("region", { name: "Output", exact: true }).boundingBox())!;
      expectSplit(lesson, code, output, (await workbench.boundingBox())!);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  });
});

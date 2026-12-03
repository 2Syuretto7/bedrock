import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { LESSONS } from "@/content/lessons";
import { laneFor, openPractice, question, startQuestions, type Served } from "./support/practice";

/**
 * The lesson workbench: Python runs in the browser, tests report
 * expected and actual values, Stop ends an endless loop, and the layout
 * fits phones, tablets and laptops. From tablet width up the editor sits
 * beside the lesson; on phones it opens inside the code question, so the
 * lesson stays one page. Only the standard library is used, so no package
 * downloads are needed.
 *
 * When a lesson opens, the editor holds the lesson's code to try. Code
 * questions from the set take it in turn, each keeping its own code, and
 * are marked by their tests. They are served afresh, so the tests read
 * what was served, tests and solution, from the local test database.
 */

test.describe.configure({ mode: "serial" });

let lesson: string;
/** The set the code question tests work on: started once, then answered test by test. */
let served: Served[];

test.beforeAll(({}, info) => {
  lesson = laneFor("workbench", info);
});

const isPhone = (info: TestInfo) => info.project.name === "mobile";
const turnTo = (info: TestInfo) => (isPhone(info) ? "Write the code here" : "Open in the editor");

/** The lesson's first code to try, which holds the editor when the lesson opens. */
const tryIt = () => LESSONS[lesson].tries![0];

type Code = { fileName: string; starterCode: string; tests: string };
const task = (s: Served) => s.item.question as Code;
const isCode = (s: Served) => s.item.question.kind === "code";
const codeQuestions = () => served.filter((s) => s.slot !== null && isCode(s));
const testCount = (s: Served) => task(s).tests.match(/^def test_/gm)?.length ?? 0;

/**
 * A test that compares everything the program printed with what it should
 * print, so a program printing something else fails it with both values to show.
 */
// One that compares the output with a literal, so a program that prints something else fails it
// rather than raising an error (a test that also reads the program's own names would raise one).
const printedTest = (s: Served) => /^def (test_\w+)\(\):\n {4}expect_equal\(output\(\), ["']/m.exec(task(s).tests)?.[1] ?? null;

/** The code question with such a test, and another to turn the editor between. */
const withPrinted = () => codeQuestions().find((s) => printedTest(s))!;
const other = () => codeQuestions().find((s) => s.instanceId !== withPrinted().instanceId)!;

async function openLab(page: Page) {
  await page.goto(`/lab/${lesson}`);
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

/** Puts a served code question in the editor, as the learner does. */
async function turnToQuestion(page: Page, s: Served, info: TestInfo) {
  await question(page, s).getByRole("button", { name: turnTo(info) }).click();
  await expect(page.getByTestId("workbench")).toHaveAttribute("data-active-question", `q${s.instanceId}`);
  await expect(page.getByTestId("editor-label")).toContainText(task(s).fileName);
}

const runButton = (page: Page) => page.getByRole("button", { name: "Run", exact: true });
const consoleLog = (page: Page) => page.getByRole("log", { name: "Console output" });

test.describe("workbench", () => {
  test("is cross-origin isolated, so Stop is instant", async ({ page }) => {
    await openLab(page);
    expect(await page.evaluate(() => crossOriginIsolated)).toBe(true);
  });

  test("holds the lesson's code to try when the lesson opens, and runs it", async ({ page }) => {
    const workbench = await openLab(page);
    await expect(workbench).toHaveAttribute("data-active-question", tryIt().id);
    await expect(page.getByTestId("editor-label")).toContainText(tryIt().fileName);

    await setCode(page, 'print("sum is", 2 + 3)\n');
    await runButton(page).click();
    // On phones the output sits under the editor and scrolls into view.
    await expect(consoleLog(page)).toBeVisible();
    await expect(consoleLog(page)).toContainText("sum is 5");
    await expect(consoleLog(page)).toContainText(/Finished in/);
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
    const file = tryIt().fileName;
    await setCode(page, "x = 1\ny = 0\nprint(x / y)\n");
    await runButton(page).click();
    await expect(consoleLog(page)).toContainText("ZeroDivisionError");
    // The traceback names the file in the editor, as the editor does.
    await expect(consoleLog(page)).toContainText(`File "${file}", line 3`);

    await page.getByRole("tab", { name: /^Errors/ }).click();
    const errors = page.getByRole("region", { name: "Errors", exact: true });
    await expect(errors).toContainText("division by zero");
    await errors.getByRole("button", { name: `Go to line 3 in ${file}` }).click();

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

/** Lesson on the left half; code over output on the right, half and half. */
function expectSplit(lesson: Box, code: Box, output: Box, whole: Box) {
  // Side by side: code and output start where the lesson ends (after the 1 px divider).
  expect(code.x).toBeGreaterThan(lesson.x + lesson.width - 2);
  expect(Math.abs(output.x - code.x)).toBeLessThan(2);
  expect(output.y).toBeGreaterThan(code.y + code.height - 2);
  // Half and half, within the divider and rounding.
  expect(Math.abs(lesson.width - whole.width / 2)).toBeLessThan(2);
  expect(Math.abs(code.width - whole.width / 2)).toBeLessThan(2);
  // The top half and the bottom half of the right side.
  const right = code.height + output.height;
  expect(Math.abs(code.height - right / 2)).toBeLessThan(2);
  expect(Math.abs(output.height - right / 2)).toBeLessThan(2);
}

test.describe("workbench layout", () => {
  test("lesson on the left half, code the top right half, output the bottom right half", async ({ page }) => {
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

  test("phones keep the lesson as one page, with the editor inside the code to try", async ({ page }) => {
    test.skip(test.info().project.name !== "mobile", "Phone layout");
    const workbench = await openLab(page);
    await expect(workbench).toHaveAttribute("data-layout", "phone");

    // No tabs or separate screens: the editor and output open in the lesson itself.
    await expect(page.getByRole("tablist", { name: "Output views" })).toHaveCount(1);
    await expect(page.getByRole("tab", { name: /^(Lesson|Code)$/ })).toHaveCount(0);
    const region = page.getByRole("region", { name: "Lesson", exact: true });
    const tryHere = region.locator(`[data-try="${tryIt().id}"]`);
    await expect(tryHere).toHaveCount(1);
    await expect(tryHere.getByRole("region", { name: "Code", exact: true })).toHaveCount(1);
    await expect(tryHere.getByRole("region", { name: "Output", exact: true })).toHaveCount(1);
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

test.describe("code questions in the lesson", () => {
  /** Opens the set with Python loaded, so a run's results come as fast as the run. */
  async function openWithPython(page: Page) {
    await openPractice(page, lesson);
    await expect(page.getByTestId("workbench")).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
  }

  test("each code question takes the editor in turn, and keeps its own code", async ({ page }, info) => {
    served = await startQuestions(page, lesson, (own) => {
      const code = own.filter(isCode);
      return code.length >= 2 && code.some((s) => printedTest(s));
    });
    const workbench = page.getByTestId("workbench");
    await expect(workbench).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
    const [first, second] = [withPrinted(), other()];
    const editor = page.getByRole("textbox", { name: /Code editor/ });

    // The code to try holds the editor until a question takes it.
    await expect(workbench).toHaveAttribute("data-active-question", tryIt().id);
    await turnToQuestion(page, first, info);
    await setCode(page, 'print("first")\n');

    await turnToQuestion(page, second, info);
    await expect(editor).toBeFocused();
    await expect(editor).toContainText(task(second).starterCode.split("\n")[0]);
    await expect(question(page, first).getByRole("button", { name: turnTo(info) })).toBeVisible();
    if (isPhone(info)) {
      // On phones the editor and output move into the question itself.
      await expect(question(page, second).getByTestId("inline-work")).toBeVisible();
      await expect(question(page, first).getByTestId("inline-work")).toHaveCount(0);
    } else {
      await expect(question(page, second).getByTestId("in-editor")).toBeVisible();
    }

    // Back to the first: its code is as the learner left it.
    await turnToQuestion(page, first, info);
    await expect(editor).toContainText('print("first")');
  });

  test("shows expected and actual values for a failing test", async ({ page }, info) => {
    await openWithPython(page);
    const s = withPrinted();
    await turnToQuestion(page, s, info);
    await setCode(page, 'print("nothing")\n');
    await page.getByRole("button", { name: "Run tests" }).click();

    const results = page.getByRole("region", { name: "Test results" });
    await expect(results).toContainText(new RegExp(`\\d+ of ${testCount(s)} tests passed`));
    const failed = results.getByRole("listitem").filter({ hasText: printedTest(s)! });
    await expect(failed).toContainText("Failed");
    // Expected first, then what the program printed, as Python writes them.
    await expect(failed.getByRole("definition").first()).not.toHaveText("");
    await expect(failed.getByRole("definition").nth(1)).toHaveText("'nothing\\n'");
    await expect(question(page, s)).not.toHaveAttribute("data-done", "true");

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });

  test("passes every test with a correct answer, and marks the question done", async ({ page }, info) => {
    await openWithPython(page);
    const s = withPrinted();
    await turnToQuestion(page, s, info);
    await setCode(page, s.item.solution!);
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(page.getByRole("region", { name: "Test results" })).toContainText(`All ${testCount(s)} tests passed`);

    const q = question(page, s);
    await expect(q).toHaveAttribute("data-done", "true");
    await expect(q.getByText("Every test passes")).toBeVisible();
    await expect(page.getByTestId("practice-note")).toContainText(/^One of (\d+|[a-z]+) questions answered\./);
  });

  test("the other code question passes its tests with its own correct answer", async ({ page }, info) => {
    await openWithPython(page);
    const s = other();
    await turnToQuestion(page, s, info);
    await setCode(page, s.item.solution!);
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(page.getByRole("region", { name: "Test results" })).toContainText(`All ${testCount(s)} tests passed`);
    await expect(question(page, s)).toHaveAttribute("data-done", "true");
    await expect(page.getByTestId("practice-note")).toContainText(/^Two of (\d+|[a-z]+) questions answered\./);
  });
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { LESSONS } from "@/content/lessons";
import {
  answer,
  isTimedServed,
  laneFor,
  numberOf,
  openPractice,
  placeOf,
  question,
  startQuestions,
  uncover,
  type Served,
} from "./support/practice";
import { doubledRules } from "./support/rules";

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
 * print, written out in full, so a program printing something else fails it
 * with both values to show. One whose expected value names something from
 * the program, such as `title + "\n"`, stops with a NameError instead once
 * the program is replaced, so it will not do.
 */
const printedTest = (s: Served) => {
  for (const [, name, expected] of task(s).tests.matchAll(
    /^def (test_\w+)\(\):\n {4}expect_equal\(output\(\), (.*)\)$/gm,
  )) {
    const outsideStrings = expected.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "");
    if (!/[A-Za-z_]/.test(outsideStrings)) return name;
  }
  return null;
};

/** The code question with such a test, and another to turn the editor between. */
const withPrinted = () => codeQuestions().find((s) => printedTest(s))!;
const other = () => codeQuestions().find((s) => s.instanceId !== withPrinted().instanceId)!;

async function openLab(page: Page) {
  await page.goto(`/lessons/${lesson}`);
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
  await question(page, s)
    .getByRole("button", { name: turnTo(info) })
    .click();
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

      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(
        axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
      ).toEqual([]);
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

    // The code to try holds the editor until a question takes it. On phones the editor sits inside
    // it, its rule the block's closing one, so no rule is drawn twice.
    await expect(workbench).toHaveAttribute("data-active-question", tryIt().id);
    expect(await doubledRules(page)).toEqual([]);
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

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(
      axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
    ).toEqual([]);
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
    await expect(page.getByTestId("practice-note")).toContainText(/^One of (\d+|[a-z]+) questions done\./);
  });

  test("the other code question passes its tests with its own correct answer", async ({ page }, info) => {
    await openWithPython(page);
    const s = other();
    await turnToQuestion(page, s, info);
    await setCode(page, s.item.solution!);
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(page.getByRole("region", { name: "Test results" })).toContainText(`All ${testCount(s)} tests passed`);
    await expect(question(page, s)).toHaveAttribute("data-done", "true");
    await expect(page.getByTestId("practice-note")).toContainText(/^Two of (\d+|[a-z]+) questions done\./);
  });
});

/**
 * The lesson scrolls on its own and the page never does. Beside the editor,
 * scrolling past the end of the lesson leaves the editor in the top half of
 * the right side and the output in the bottom half; on phones the lesson is
 * the page, and it too stays under the top bar. Hidden labels for screen
 * readers sit all through a set of questions, and once one of them reached
 * past the screen and made the page itself as long as the lesson, so that
 * scrolling on past the end carried the editor and output away.
 */
test.describe("scrolling", () => {
  /** Where the page and its panes are now. */
  function where(page: Page) {
    return page.evaluate(() => {
      const box = (selector: string) => {
        const rect = document.querySelector(selector)?.getBoundingClientRect();
        return rect ? { top: Math.round(rect.top), bottom: Math.round(rect.bottom) } : null;
      };
      return {
        pageScroll: window.scrollY,
        pageHeight: document.documentElement.scrollHeight,
        mainScroll: document.querySelector("main")!.scrollTop,
        lesson: box("section[aria-label=Lesson]"),
        code: box("section[aria-label=Code]"),
      };
    });
  }

  test("the lesson scrolls on its own to its end, and the page never moves", async ({ page }, info) => {
    await openPractice(page, lesson);
    const workbench = page.getByTestId("workbench");
    await expect(workbench).toHaveAttribute("data-layout", /phone|tablet|desktop/);
    const pane = page.getByTestId("lesson-scroll");
    const height = page.viewportSize()!.height;

    // A hidden label at the very end of the lesson, as each question has its own.
    await pane.evaluate((element) => {
      const label = document.createElement("span");
      label.className = "sr-only";
      label.textContent = "The end of the lesson";
      element.querySelector("article")!.append(label);
    });

    // The page is exactly the screen, and nothing can scroll it.
    await page.evaluate(() => {
      window.scrollTo(0, 100_000);
      document.querySelector("main")!.scrollTop = 100_000;
    });
    const atStart = await where(page);
    expect(atStart.pageHeight).toBe(height);
    expect(atStart.pageScroll).toBe(0);
    expect(atStart.mainScroll).toBe(0);
    expect(atStart.lesson).toEqual({ top: 56, bottom: height });

    // Scroll the lesson with the wheel, as a mouse or trackpad does, to its end.
    const lessonBox = (await page.getByRole("region", { name: "Lesson", exact: true }).boundingBox())!;
    await page.mouse.move(lessonBox.x + lessonBox.width / 2, lessonBox.y + lessonBox.height / 2);
    await expect(async () => {
      await page.mouse.wheel(0, 5000);
      expect(
        await pane.evaluate((element) => element.scrollHeight - element.clientHeight - element.scrollTop),
      ).toBeLessThanOrEqual(1);
    }).toPass();
    await expect(pane.getByTestId("lesson-end")).toBeInViewport();

    // Then on past it, in a fresh gesture: nothing else moves.
    await page.waitForTimeout(400);
    for (let i = 0; i < 5; i++) await page.mouse.wheel(0, 2000);
    await page.waitForTimeout(400);
    const atEnd = await where(page);
    expect(atEnd.pageScroll).toBe(0);
    expect(atEnd.mainScroll).toBe(0);
    expect(atEnd.pageHeight).toBe(height);
    expect(atEnd.lesson).toEqual({ top: 56, bottom: height });
    if (!isPhone(info)) {
      // The editor holds the top half of the right side, the output the bottom half.
      expect(atEnd.code).toEqual(atStart.code);
      expect(atEnd.code!.top).toBe(56);
      const output = (await page.getByRole("region", { name: "Output", exact: true }).boundingBox())!;
      expect(Math.round(output.y + output.height)).toBe(height);
    }
  });

  /** How far an element sits below the top of the lesson's pane. */
  const fromTop = (element: Locator) =>
    element.evaluate((el) =>
      Math.round(
        el.getBoundingClientRect().top - el.closest("[data-testid=lesson-scroll]")!.getBoundingClientRect().top,
      ),
    );
  /** After two frames, once the pane's scroll has been noted. */
  const settled = (page: Page) =>
    page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

  test("keeps the reader's place, and what they typed, through every layout and the tutor", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Resizes from a laptop's window through every layout");
    // A typed question on code: what it prints, or a number to find. Not every set holds one, so start one that does if need be.
    const typed = (x: Served) =>
      x.slot !== null && (x.item.question.kind === "output" || x.item.question.kind === "number");
    let set = await openPractice(page, lesson);
    if (!set.some(typed)) set = await startQuestions(page, lesson, (own) => own.some(typed));
    const workbench = page.getByTestId("workbench");
    await expect(workbench).toHaveAttribute("data-layout", "desktop");
    const s = set.find(typed)!;
    await uncover(page, s);
    const q = question(page, s);
    const field = q.getByLabel(s.item.question.kind === "output" ? "What it prints" : "Your answer");
    const heading = q.getByRole("heading", { level: 3 });

    // An answer typed but not yet checked, with the question's heading at the top of the pane.
    await field.fill("typed, not yet checked");
    await heading.evaluate((el) => {
      const pane = el.closest("[data-testid=lesson-scroll]")!;
      pane.scrollTop += el.getBoundingClientRect().top - pane.getBoundingClientRect().top;
    });
    await settled(page);
    expect(await fromTop(heading)).toBe(0);
    expect(await page.getByTestId("lesson-scroll").evaluate((el) => el.scrollTop)).toBeGreaterThan(1000);

    const stays = async (where: string) => {
      await expect.poll(async () => Math.abs(await fromTop(heading)), { message: where }).toBeLessThanOrEqual(2);
      await expect(field, where).toHaveValue("typed, not yet checked");
      await expect(field, where).toBeFocused();
      expect(await page.evaluate(() => window.scrollY), where).toBe(0);
    };

    // Narrower, to a tablet's layout, a phone's (across the phone's own breakpoint too), and back.
    for (const [width, height, layout] of [
      [1000, 768, "tablet"],
      [700, 900, "phone"],
      [375, 812, "phone"],
      [820, 1180, "tablet"],
      [1440, 900, "desktop"],
    ] as const) {
      await page.setViewportSize({ width, height });
      await expect(workbench).toHaveAttribute("data-layout", layout);
      await stays(`${width} by ${height}`);
    }

    // The tutor opening and closing narrows and widens the lesson.
    const tab = page.getByTestId("top-bar").getByRole("button", { name: "Tutor", exact: true });
    await tab.click();
    await expect(page.locator("#tutor-panel")).toBeVisible();
    await expect.poll(async () => Math.abs(await fromTop(heading)), { message: "tutor open" }).toBeLessThanOrEqual(2);
    await tab.click();
    await expect.poll(async () => Math.abs(await fromTop(heading)), { message: "tutor closed" }).toBeLessThanOrEqual(2);
    await expect(field).toHaveValue("typed, not yet checked");

    // Its clock ran all along, so the editor stayed locked; answered, the question gives it back.
    await expect(page.getByTestId("editor-lock")).toBeAttached();
    await answer(page, s, true);
    await expect(page.getByTestId("editor-lock")).toHaveCount(0);
  });

  test("locks the editor and Run while a timed question's clock runs, and gives them back once it is answered", async ({
    page,
  }, info) => {
    const set = await openPractice(page, lesson);
    const workbench = page.getByTestId("workbench");
    await expect(workbench).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
    // A timed question of the lesson's own that is still covered.
    let s: Served | undefined;
    for (const x of set.filter((x) => x.slot !== null && isTimedServed(x) && x.item.key)) {
      if ((await question(page, x).getAttribute("data-covered")) === "true") {
        s = x;
        break;
      }
    }
    expect(s, "a timed question still covered").toBeDefined();
    const lock = page.getByTestId("editor-lock");
    const editor = page.getByRole("textbox", { name: /Code editor/ });
    await expect(lock).toHaveCount(0);
    await expect(runButton(page)).toBeEnabled();
    await expect(editor).not.toHaveAttribute("aria-readonly", "true");

    // Started, its clock runs: the code is read, not run, so nothing in the editor runs or changes.
    // Nothing moves either: the question stays where Start was pressed, and the notice that the
    // editor is locked sits under the code, so the code beside the lesson stays put too.
    const start = question(page, s!).getByRole("button", { name: "Start", exact: true });
    await start.scrollIntoViewIfNeeded();
    const codeTop = () =>
      page
        .locator(".cm-content .cm-line")
        .first()
        .evaluate((el) => el.getBoundingClientRect().top);
    const before = { question: await placeOf(question(page, s!)), code: isPhone(info) ? null : await codeTop() };
    await uncover(page, s!);
    const number = await numberOf(question(page, s!));
    await expect(lock).toContainText(`Locked while question ${number} is timed.`);
    expect(await placeOf(question(page, s!)), "the question, as it stood before Start").toEqual(before.question);
    // On phones the editor sits in its own block of the lesson, which the question opening above it moves on.
    if (!isPhone(info)) expect(await codeTop(), "the code beside the lesson").toBe(before.code);
    await expect(lock.getByRole("link", { name: `Go to question ${number}` })).toHaveAttribute(
      "href",
      `#question-${s!.instanceId}`,
    );
    await expect(runButton(page)).toBeDisabled();
    await expect(editor).toHaveAttribute("aria-readonly", "true");

    // A reload never stops the clock, so the lock holds.
    await page.reload();
    await expect(workbench).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
    await expect(lock).toContainText(`Locked while question ${number} is timed.`);
    await expect(runButton(page)).toBeDisabled();

    // Once answered, wrong as here or right, the clock stops and the editor runs again.
    await answer(page, s!, false);
    await expect(lock).toHaveCount(0);
    await expect(runButton(page)).toBeEnabled();
    await expect(editor).not.toHaveAttribute("aria-readonly", "true");
    await setCode(page, 'print("unlocked")\n');
    await runButton(page).click();
    await expect(consoleLog(page)).toContainText("unlocked");
  });

  test("a timed question running in one tab locks the editor in the others, until it is answered", async ({
    page,
    context,
  }, info) => {
    test.skip(info.project.name !== "desktop", "Two tabs at laptop size");
    const set = await openPractice(page, lesson);
    await expect(page.getByTestId("workbench")).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
    const covered: Served[] = [];
    for (const x of set.filter((x) => x.slot !== null && isTimedServed(x) && x.item.key)) {
      if ((await question(page, x).getAttribute("data-covered")) === "true") covered.push(x);
    }
    expect(covered.length, "two timed questions still covered").toBeGreaterThanOrEqual(2);
    const other = await context.newPage();
    await openLab(other);
    const lock = other.getByTestId("editor-lock");
    await expect(lock).toHaveCount(0);

    await uncover(page, covered[0]);
    await expect(lock).toHaveText("Locked while a timed question is open in another tab. It opens once you answer.");
    await expect(runButton(other)).toBeDisabled();
    await answer(page, covered[0], true);
    await expect(lock).toHaveCount(0);
    await expect(runButton(other)).toBeEnabled();

    // A tab opened while a question runs holds it too; once it is answered elsewhere, that older page holds no other tab.
    await uncover(page, covered[1]);
    await other.reload();
    const number = await numberOf(question(other, covered[1]));
    await expect(lock).toContainText(`Locked while question ${number} is timed.`);
    await answer(page, covered[1], true);
    await expect(page.getByTestId("editor-lock")).toHaveCount(0);
    await expect(runButton(page)).toBeEnabled();
    await other.close();
  });

  test("a long run's output scrolls in its own pane, and the lesson and editor stay put", async ({ page }, info) => {
    test.skip(isPhone(info), "On phones the output sits inside the lesson");
    await openLab(page);
    const lessonPane = page.getByTestId("lesson-scroll");
    await lessonPane.evaluate((el) => el.scrollTo(0, 2000));
    await settled(page);
    const before = await where(page);

    await setCode(page, 'for i in range(2000):\n    print(i, "long line " * 30)\n');
    await runButton(page).click();
    await expect(consoleLog(page)).toContainText(/Finished in/, { timeout: 30_000 });

    // Up through the output to its start, and on down past its end.
    const log = (await consoleLog(page).boundingBox())!;
    await page.mouse.move(log.x + log.width / 2, log.y + Math.min(40, log.height / 2));
    const scroller = consoleLog(page);
    const outputTop = () =>
      scroller.evaluate((el) => {
        let box: Element | null = el;
        while (box && !(box.scrollHeight > box.clientHeight && getComputedStyle(box).overflowY === "auto"))
          box = box.parentElement;
        return box!.scrollTop;
      });
    await expect(async () => {
      await page.mouse.wheel(0, -20_000);
      expect(await outputTop()).toBe(0);
    }).toPass();
    await expect(async () => {
      await page.mouse.wheel(0, 20_000);
      expect(await outputTop()).toBeGreaterThan(10_000);
    }).toPass();
    await page.waitForTimeout(400);
    for (let i = 0; i < 5; i++) await page.mouse.wheel(0, 5000);
    await page.waitForTimeout(400);

    const after = await where(page);
    expect(after.pageScroll).toBe(0);
    expect(after.pageHeight).toBe(page.viewportSize()!.height);
    expect(after.code).toEqual(before.code);
    expect(await lessonPane.evaluate((el) => el.scrollTop)).toBe(2000);
    // Long lines scroll sideways inside the output, never the page.
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

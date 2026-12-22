import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { maths1 } from "@/content/capstones/maths-1";
import { python1 } from "@/content/capstones/python-1";
import { software10 } from "@/content/capstones/software-10";
import { software8 } from "@/content/capstones/software-8";
import { software9 } from "@/content/capstones/software-9";
import { isCodePart, type CapstoneSpec } from "@/content/capstones/types";
import { testDatabase } from "./support/owner";
import { routePyodidePackages } from "./support/pyodide-packages";
import { doubledRules } from "./support/rules";

/**
 * The Arithmetic and number sense mini-capstone in a real browser, as Axiom's test runs its
 * first: closed until its ideas are mastered; then the brief and the rubric
 * before starting, answers that save as they are written and survive a
 * reload, the hint-only tutor, a submission graded in the background that
 * falls short on one part, a revision, a pass, and the printable Portfolio,
 * at laptop, tablet and phone widths.
 *
 * Bedrock has one learner, so this runs once, in a project of its own
 * after the three screen sizes (playwright.config.ts), so that the pages
 * they check before anything is passed stay that way, and it changes the
 * window size as it goes. Mastering all twenty-one ideas of
 * Arithmetic and number sense in a browser would take hours, so the test opens the capstone by
 * starting a draft in the database directly, as a first save would. The
 * stand-in grader (tests/support/mock-anthropic.mjs) passes an answer that
 * is the reference answer, and finds a gap at the second line of any other.
 *
 * Then the First programs mini-capstone, whose parts are programs written in the
 * page and marked by their tests, run in the browser. Last, two whose
 * programs are in more than one language: Networking and web APIs, in Python,
 * FastAPI among them, and TypeScript, and Databases and SQL, in SQL and
 * Python; and Git, CI and containers, whose six programs are all in Python.
 * They run in order, since all end in the Portfolio.
 */

test.describe.configure({ mode: "serial" });

const PATH = "/capstones/maths-1";
const SIZES = {
  laptop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  phone: { width: 375, height: 812 },
};
const solution = (id: string) => maths1.parts.find((p) => p.id === id)!.solution;
const DIVISORS_SLIP = "Suppose $d$ divides $n$ and $n + 1$.\nThen $d$ divides their sum, $2n + 1$.\nSo $d = 1$.";

async function fits(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, "page scrolls sideways").toBeLessThanOrEqual(0);
}

async function withDatabase<T>(run: (sql: ReturnType<typeof testDatabase>) => Promise<T>): Promise<T> {
  const sql = testDatabase();
  try {
    return await run(sql);
  } finally {
    await sql.end();
  }
}

const answerBox = (page: Page, n: number) => page.getByRole("textbox", { name: `Your answer to part ${n}` });
const panel = (page: Page) => page.getByRole("dialog", { name: "Tutor" });
const tutorTab = (page: Page) => page.getByTestId("top-bar").getByRole("button", { name: "Tutor", exact: true });

async function waitForGrade(page: Page) {
  await expect(page.getByTestId("capstone-status").getByText("Grading", { exact: true })).toBeVisible();
  // Grading runs in the background; the page looks for the grade every few seconds.
  await expect(page.getByTestId("capstone-verdict")).toBeVisible({ timeout: 60_000 });
}

async function submit(page: Page, n: number) {
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByText(`this is submission ${n} of 3 in this round`)).toBeVisible();
  await page.getByRole("button", { name: "Submit for grading" }).click();
  await waitForGrade(page);
}

test.describe("the Arithmetic and number sense mini-capstone", () => {
  test("from the brief to a pass, through a revision, at every size", async ({ page }) => {
    test.setTimeout(240_000);
    await withDatabase((sql) => sql`delete from capstone_submissions`);

    // Closed at first: its ideas have not all passed Practice, and there is no tutor to ask.
    await page.setViewportSize(SIZES.laptop);
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Whole numbers, proved");
    await expect(page.getByText("Mini-capstone · Arithmetic and number sense", { exact: true })).toBeVisible();
    await expect(page.getByTestId("brief")).toContainText("every criterion needs at least 1");
    await expect(page.getByTestId("capstone-locked")).toContainText("Still to practise");
    await expect(page.getByRole("textbox", { name: /Your answer/ })).toHaveCount(0);
    await expect(tutorTab(page)).toHaveAttribute("aria-disabled", "true");

    // Opened, as a first save would.
    await withDatabase(
      (sql) =>
        sql`insert into capstone_submissions (capstone_id, draft, answers, status) values ('maths-1', 1, '{}', 'draft')`,
    );
    await page.reload();
    await expect(page.getByTestId("capstone-meta")).toHaveText("About 1.5 hours · 4 parts · Graded by rubric");
    // The rubric is there to read before starting.
    const rubric = page.getByTestId("part-signs").getByTestId("part-rubric");
    await rubric.locator("summary").click();
    await expect(rubric).toContainText("Definitions are used exactly as stated");
    await expect(page.getByRole("button", { name: "Submit", exact: true })).toBeDisabled();
    await expect(page.getByText("Still empty: part 1, part 2, part 3, part 4.")).toBeVisible();

    // Answers save as they are written, and survive a reload.
    await answerBox(page, 1).fill(solution("bits"));
    await answerBox(page, 2).fill(solution("signs"));
    await answerBox(page, 3).fill(solution("squares"));
    await answerBox(page, 4).fill(DIVISORS_SLIP);
    await expect(page.getByTestId("save-state")).toContainText("Saved at", { timeout: 15_000 });
    await page.reload();
    await expect(answerBox(page, 3)).toHaveValue(solution("squares"));
    // The preview numbers the lines as the grader will see them.
    await expect(
      page.getByTestId("part-divisors").getByRole("region", { name: "Preview" }).getByRole("listitem"),
    ).toHaveCount(3);
    await fits(page);
    const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(scan.violations).toEqual([]);

    // The tutor gives hints only, on the part being written.
    await answerBox(page, 2).focus();
    await tutorTab(page).click();
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).getByTestId("tutor-mode")).toHaveText("Hints only, on part 2, A law of signs.");
    await expect(panel(page).getByText("Loading the conversation…")).toHaveCount(0);
    const box = panel(page).getByLabel("Your message to the tutor");
    await box.fill("I am stuck on where to start.");
    await box.press("Enter");
    await expect(panel(page).getByRole("status")).toHaveText("The tutor replied.");
    const reply = panel(page).locator('[data-testid="tutor-message"][data-role="tutor"]').last();
    await expect(reply).toContainText("Here is a nudge");
    await expect(panel(page).getByRole("button", { name: "Show me a worked example" })).toHaveCount(0);
    await panel(page).getByRole("button", { name: "Close the tutor" }).click();

    // Submitted, and graded in the background: the divisors part falls short.
    await submit(page, 1);
    const verdict = page.getByTestId("capstone-verdict");
    await expect(verdict).toContainText("Not yet passed");
    await expect(verdict).toContainText("2 submissions left in this round");
    const divisors = page.getByTestId("part-divisors");
    await expect(divisors.getByTestId("failing-line")).toHaveCount(1);
    await expect(divisors.getByTestId("criteria")).toContainText("0 of 2");
    await expect(page.getByTestId("part-bits").getByTestId("failing-line")).toHaveCount(0);
    // Each part's marks end it, and the next part's rule divides them from it: no rule is drawn twice.
    expect(await doubledRules(page)).toEqual([]);
    // While it is not being written, there is no tutor to ask.
    await expect(tutorTab(page)).toHaveAttribute("aria-disabled", "true");
    await fits(page);

    // A revision on a tablet starts from the answers submitted.
    await page.setViewportSize(SIZES.tablet);
    await page.getByRole("button", { name: "Revise" }).click();
    await expect(page.getByText("Revision 1 of 2.")).toBeVisible();
    await expect(answerBox(page, 1)).toHaveValue(solution("bits"));
    await answerBox(page, 4).fill(solution("divisors"));
    await fits(page);

    // Passed on a phone, and kept in the Portfolio.
    await page.setViewportSize(SIZES.phone);
    await submit(page, 2);
    await expect(verdict).toContainText("Passed with 100 per cent");
    await fits(page);

    await page.getByRole("link", { name: "Open your portfolio" }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    const entry = page.getByTestId("portfolio-entry");
    await expect(entry).toHaveCount(1);
    await expect(entry.getByRole("heading", { level: 2 })).toHaveText("Whole numbers, proved");
    await expect(entry).toContainText("at draft 2");
    await expect(entry.getByTestId("portfolio-answer")).toHaveCount(4);
    await expect(page.getByTestId("portfolio-empty")).toHaveCount(0);
    await fits(page);
    const portfolioScan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(portfolioScan.violations).toEqual([]);

    // Printed, it is a plain document: dark ink on white, without the app around it.
    await page.setViewportSize(SIZES.laptop);
    await page.emulateMedia({ media: "print" });
    await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeHidden();
    // The page it came from may be kept, hidden, for going back: no bar of either shows.
    await expect(page.getByTestId("top-bar").filter({ visible: true })).toHaveCount(0);
    const colours = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      return { background: body.backgroundColor, text: body.color };
    });
    expect(colours.background).toBe("rgb(255, 255, 255)");
    expect(colours.text).toBe("rgb(13, 13, 13)");
    await page.emulateMedia({ media: "screen" });

    // Back on the capstone, it is done.
    await page.goto(PATH);
    await expect(page.getByTestId("capstone-verdict")).toContainText("Passed with 100 per cent");
    await expect(page.getByRole("textbox", { name: /Your answer/ })).toHaveCount(0);
  });

  test("opens again for an idea it has gained since it was passed, its pass kept", async ({ page }) => {
    // As if passed before its module was written again with one more idea: the pass marks every idea but the first.
    const closedThen = maths1.closes.slice(1);
    const passing = (sql: ReturnType<typeof testDatabase>) =>
      sql`capstone_id = 'maths-1' and status = 'graded' and (feedback->>'passed')::boolean is true`;
    await withDatabase(
      (sql) => sql`update capstone_submissions set feedback = feedback || ${sql.json({ closes: closedThen })}
        where ${passing(sql)}`,
    );
    try {
      for (const size of [SIZES.laptop, SIZES.phone]) {
        await page.setViewportSize(size);
        await page.goto(PATH);
        const again = page.getByTestId("capstone-again");
        await expect(again).toContainText("You passed this mini-capstone on");
        await expect(again).toContainText("and that pass stays in your portfolio");
        await expect(again).toContainText("Pass it again to master that idea.");
        await expect(page.getByTestId("capstone-verdict")).toHaveCount(0);
        await fits(page);
        expect(await doubledRules(page)).toEqual([]);
        const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(scan.violations).toEqual([]);
      }
      await page.goto("/portfolio");
      await expect(page.getByTestId("portfolio-entry").getByRole("heading", { level: 2 })).toHaveText(
        "Whole numbers, proved",
      );
    } finally {
      await withDatabase(
        (sql) => sql`update capstone_submissions set feedback = feedback - 'closes' where ${passing(sql)}`,
      );
    }
    // With what it closes passed again, it is done.
    await page.goto(PATH);
    await expect(page.getByTestId("capstone-again")).toHaveCount(0);
    await expect(page.getByTestId("capstone-verdict")).toContainText("Passed with 100 per cent");
  });
});

const program = (id: string) => {
  const part = python1.parts.find((p) => p.id === id)!;
  if (!isCodePart(part)) throw new Error(`${id} is not a program`);
  return part;
};
const editorOf = (page: Page, n: number) =>
  page.getByRole("textbox", { name: new RegExp(`^Your program for part ${n}, `) });

/** Types a program into a part's editor, as the learner does. */
async function setProgram(page: Page, n: number, code: string) {
  const editor = editorOf(page, n);
  await editor.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText(code);
  await expect(editor).toContainText(code.trim().split("\n").at(-1)!);
}

test.describe("the First programs mini-capstone", () => {
  test("programs written in the page, marked by their tests, revised and passed", async ({ page }) => {
    test.setTimeout(240_000);
    await withDatabase((sql) => sql`delete from capstone_submissions where capstone_id = 'python-1'`);
    await withDatabase(
      (sql) =>
        sql`insert into capstone_submissions (capstone_id, draft, answers, status) values ('python-1', 1, '{}', 'draft')`,
    );

    await page.setViewportSize(SIZES.laptop);
    await page.goto("/capstones/python-1");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Programs that pay their way");
    await expect(page.getByText("Mini-capstone · First programs", { exact: true })).toBeVisible();
    await expect(page.getByTestId("capstone-meta")).toHaveText("About 1 hour · 4 parts · Marked by tests");

    // Each program starts from its starter code, with the tests it must pass there to read.
    const bill = page.getByTestId("part-bill");
    await expect(editorOf(page, 1)).toContainText("total_paise = 4730");
    await bill.getByTestId("part-tests").locator("summary").click();
    await expect(bill.getByTestId("part-tests")).toContainText("def test_each():");
    await expect(bill.getByTestId("part-rubric")).toContainText("Passes every test");

    // Run tests shows what is still to do.
    await bill.getByRole("button", { name: "Run tests" }).click();
    await expect(bill.getByRole("region", { name: "Test results" })).toContainText("1 of 4 tests passed", {
      timeout: 60_000,
    });

    // The order program crashes as given, and the traceback says why, under its own editor.
    const order = page.getByTestId("part-order");
    await order.getByRole("button", { name: "Run", exact: true }).click();
    await expect(order.getByTestId("console")).toContainText("TypeError", { timeout: 30_000 });
    await expect(bill.getByRole("region", { name: "Output" })).toHaveCount(0);

    // Three programs written, the clock left as it started; they save and survive a reload.
    await setProgram(page, 1, program("bill").solution);
    await setProgram(page, 2, program("order").solution);
    await setProgram(page, 4, program("number").solution);
    await expect(page.getByTestId("save-state")).toContainText("Saved at", { timeout: 15_000 });
    await page.reload();
    await expect(editorOf(page, 2)).toContainText("total = int(quantity) * float(price)");
    await expect(editorOf(page, 3)).toContainText("duration = 98765");
    await fits(page);
    const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(scan.violations).toEqual([]);

    // The tutor gives hints on the program being written.
    await editorOf(page, 1).click();
    await tutorTab(page).click();
    await expect(panel(page).getByTestId("tutor-mode")).toHaveText("Hints only, on part 1, Split the bill.");
    await expect(panel(page).getByText("Loading the conversation…")).toHaveCount(0);
    const box = panel(page).getByLabel("Your message to the tutor");
    await box.fill("How do I get the paise on their own?");
    await box.press("Enter");
    await expect(panel(page).locator('[data-testid="tutor-message"][data-role="tutor"]').last()).toContainText(
      "Here is a nudge",
    );
    await panel(page).getByRole("button", { name: "Close the tutor" }).click();

    // Submitted: the tests run once more and mark it at once, and it falls short.
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    await expect(page.getByText("Submit now? This is submission 1 of 3 in this round.")).toBeVisible();
    await page.getByRole("button", { name: "Submit for grading" }).click();
    const verdict = page.getByTestId("capstone-verdict");
    await expect(verdict).toContainText("Not yet passed", { timeout: 60_000 });
    // Said in parts and tests, not in criteria, and shown where the learner is taken, far above Submit.
    await expect(verdict).toContainText("3 of 4 parts pass every test. To pass, every part must.");
    await expect(verdict).toBeInViewport();
    // A part's rubric and its tests share their rules, and its test results end it without one of their own.
    expect(await doubledRules(page)).toEqual([]);
    const clock = page.getByTestId("part-clock");
    await expect(clock).toContainText("The program does not pass every test yet: 1 of 4 tests passed.");
    await expect(clock.getByTestId("test-results").getByRole("listitem")).toHaveCount(4);
    await expect(clock.getByTestId("submitted-code")).toContainText("duration = 98765");
    await expect(page.getByTestId("part-bill")).toContainText("The program passes every test.");
    await fits(page);

    // Revised on a tablet, from the programs submitted.
    await page.setViewportSize(SIZES.tablet);
    await page.getByRole("button", { name: "Revise" }).click();
    await expect(page.getByText("Revision 1 of 2.")).toBeVisible();
    await expect(editorOf(page, 1)).toContainText("each = total_paise // people");
    await setProgram(page, 3, program("clock").solution);
    await fits(page);

    // Passed on a phone, and kept in the Portfolio as code.
    await page.setViewportSize(SIZES.phone);
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    await page.getByRole("button", { name: "Submit for grading" }).click();
    await expect(verdict).toContainText("Passed with 100 per cent", { timeout: 60_000 });
    await fits(page);

    await page.getByRole("link", { name: "Open your portfolio" }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    const entry = page.getByTestId("portfolio-entry").filter({ hasText: "Programs that pay their way" });
    await expect(entry).toContainText("Mini-capstone · First programs");
    await expect(entry.getByTestId("portfolio-program")).toHaveCount(4);
    await expect(entry.getByTestId("portfolio-program").first()).toContainText("each = total_paise // people");
    await expect(entry).toContainText("Passes every test 2 of 2");
    await expect(page.getByTestId("portfolio-entry")).toHaveCount(2);
    await fits(page);
  });
});

/** A capstone of programs alone: each part's model program written in, run by its tests, submitted and passed. */
async function passPrograms(page: Page, spec: CapstoneSpec, meta: string) {
  await routePyodidePackages(page);
  await withDatabase((sql) => sql`delete from capstone_submissions where capstone_id = ${spec.id}`);
  await withDatabase(
    (sql) =>
      sql`insert into capstone_submissions (capstone_id, draft, answers, status) values (${spec.id}, 1, '{}', 'draft')`,
  );
  await page.setViewportSize(SIZES.laptop);
  await page.goto(`/capstones/${spec.id}`);
  await expect(page.getByTestId("capstone-meta")).toHaveText(meta);

  // Each part's tests run in its own language.
  for (const [i, part] of spec.parts.entries()) {
    if (!isCodePart(part)) throw new Error(`${part.id} is not a program`);
    await setProgram(page, i + 1, part.solution);
    const box = page.getByTestId(`part-${part.id}`);
    await box.getByRole("button", { name: "Run tests" }).click();
    // The first part to need a package, such as FastAPI, fetches it.
    await expect(box.getByRole("region", { name: "Test results" }), part.id).toContainText(/All \d+ tests passed/, {
      timeout: 90_000,
    });
  }
  await fits(page);

  await page.setViewportSize(SIZES.phone);
  await fits(page);
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await page.getByRole("button", { name: "Submit for grading" }).click();
  await expect(page.getByTestId("capstone-verdict")).toContainText("Passed with 100 per cent", { timeout: 90_000 });
  await fits(page);
  expect(await doubledRules(page)).toEqual([]);
  await page.getByRole("link", { name: "Open your portfolio" }).click();
  const entry = page.getByTestId("portfolio-entry").filter({ hasText: spec.title });
  await expect(entry.getByTestId("portfolio-program")).toHaveCount(spec.parts.length);
  await fits(page);
}

test.describe("mini-capstones in several languages", () => {
  test("Networking and web APIs: a server and a TypeScript client on one page, passed", async ({ page }) => {
    test.setTimeout(300_000);
    await passPrograms(page, software8, "About 3.5 hours · 6 parts · Marked by tests");
  });

  test("Databases and SQL: tables, queries and a queue in Python on one page, passed", async ({ page }) => {
    test.setTimeout(300_000);
    await passPrograms(page, software9, "About 3 hours · 6 parts · Marked by tests");
  });
});

test("the Git, CI and containers mini-capstone: six Python programs on one page, passed", async ({ page }) => {
  test.setTimeout(300_000);
  await passPrograms(page, software10, "About 3.5 hours · 6 parts · Marked by tests");
});

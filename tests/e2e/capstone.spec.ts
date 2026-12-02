import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { maths1 } from "@/content/capstones/maths-1";
import { testDatabase } from "./support/owner";

/**
 * The Maths 1 mini-capstone in a real browser, as Axiom's test runs its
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
 * Maths 1 in a browser would take hours, so the test opens the capstone by
 * starting a draft in the database directly, as a first save would. The
 * stand-in grader (tests/support/mock-anthropic.mjs) passes an answer that
 * is the reference answer, and finds a gap at the second line of any other.
 */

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

test.describe("the Maths 1 mini-capstone", () => {
  test("from the brief to a pass, through a revision, at every size", async ({ page }) => {
    test.setTimeout(240_000);
    await withDatabase((sql) => sql`delete from capstone_submissions where capstone_id = 'maths-1'`);

    // Closed at first: its ideas are not all mastered, and there is no tutor to ask.
    await page.setViewportSize(SIZES.laptop);
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Whole numbers, proved");
    await expect(page.getByText("Mini-capstone · Maths 1", { exact: true })).toBeVisible();
    await expect(page.getByTestId("brief")).toContainText("every criterion must score at least 1");
    await expect(page.getByTestId("capstone-locked")).toContainText("Still to master");
    await expect(page.getByRole("textbox", { name: /Your answer/ })).toHaveCount(0);
    await expect(tutorTab(page)).toHaveAttribute("aria-disabled", "true");

    // Opened, as a first save would.
    await withDatabase(
      (sql) => sql`insert into capstone_submissions (capstone_id, draft, answers, status) values ('maths-1', 1, '{}', 'draft')`,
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
    await expect(page.getByTestId("part-divisors").getByRole("region", { name: "Preview" }).getByRole("listitem")).toHaveCount(3);
    await fits(page);
    const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(scan.violations).toEqual([]);

    // The tutor gives hints only, on the part being written.
    await answerBox(page, 2).focus();
    await tutorTab(page).click();
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).getByTestId("tutor-mode")).toHaveText(
      "Hints only, on part 2, A law of signs. The tutor can point you to an idea or an approach, and never writes any part for you.",
    );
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

    await page.getByRole("link", { name: "Open your Portfolio" }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    const entry = page.getByTestId("portfolio-entry");
    await expect(entry).toHaveCount(1);
    await expect(entry.getByRole("heading", { level: 2 })).toHaveText("Whole numbers, proved");
    await expect(entry).toContainText("at draft 2");
    await expect(entry.getByTestId("portfolio-answer")).toHaveCount(4);
    await expect(page.getByTestId("portfolio-empty")).toHaveCount(0);
    await fits(page);
    const portfolioScan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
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
});

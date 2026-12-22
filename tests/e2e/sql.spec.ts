import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { LESSONS } from "@/content/lessons";
import { answer, laneFor, question, startQuestions, uncover, type Served } from "./support/practice";
import { cutOff, doubledRules } from "./support/rules";

/**
 * The databases lessons in a real browser. SQL runs in the editor as Python
 * does, in the SQLite that Python carries: the lesson's script prints its
 * rows, an error is shown at its line, a query with no end is stopped, a code
 * question is marked by its tests, and an answer that is rows is typed as rows.
 */

const isPhone = (info: TestInfo) => info.project.name === "mobile";
const editor = (page: Page) => page.getByRole("textbox", { name: /Code editor/ });
const consoleLog = (page: Page) => page.getByRole("log", { name: "Console output" });
const run = (page: Page) => page.getByRole("button", { name: "Run", exact: true });
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

type Code = { fileName: string; starterCode: string; tests: string };
const task = (s: Served) => s.item.question as Code;

async function open(page: Page, lesson: string) {
  await page.goto(`/lessons/${lesson}`);
  await expect(page.getByTestId("workbench")).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
}

async function setCode(page: Page, code: string) {
  await editor(page).click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText(code);
  await expect(editor(page)).toContainText(code.split("\n")[0]);
}

test.describe("SQL in the editor", () => {
  test("runs the lesson's script, and one of the learner's own, each in a new database", async ({ page }, info) => {
    const lesson = laneFor("sql", info);
    await open(page, lesson);
    await expect(page.getByTestId("editor-label")).toContainText(LESSONS[lesson].tries![0].fileName);
    await run(page).click();
    await expect(consoleLog(page)).toContainText(/\(\d+ rows?\)/, { timeout: 20_000 });
    await expect(consoleLog(page)).toContainText(/Finished in/);
    const script =
      "CREATE TABLE kites (id INTEGER PRIMARY KEY, colour TEXT);\nINSERT INTO kites (id, colour) VALUES (1, 'red'), (2, NULL);\nSELECT colour, COUNT(*) AS n FROM kites GROUP BY colour ORDER BY n, colour DESC;\n";
    // Twice, since a table left from the first run would refuse the second.
    for (let time = 0; time < 2; time++) {
      await setCode(page, script);
      await run(page).click();
      await expect(consoleLog(page)).toContainText("colour | n");
      await expect(consoleLog(page)).toContainText("NULL   | 1");
      await expect(consoleLog(page)).toContainText("(2 rows)");
      await expect(consoleLog(page)).toContainText(/Finished in/);
    }
    expect(await fits(page)).toBe(true);
  });

  test("shows what the database refuses at its line, and nothing after it", async ({ page }, info) => {
    await open(page, laneFor("sql", info));
    await setCode(
      page,
      "CREATE TABLE kites (id INTEGER PRIMARY KEY);\nINSERT INTO kites (id) VALUES (1);\nINSERT INTO kites (id) VALUES (1);\nSELECT 'after' AS word;\n",
    );
    await run(page).click();
    await page.getByRole("tab", { name: /Errors/ }).click();
    const errors = page.getByRole("tabpanel", { name: /Errors/ });
    await expect(errors).toContainText("UNIQUE constraint failed: kites.id", { timeout: 20_000 });
    await expect(errors).toContainText(/line 3/i);
    await page.getByRole("tab", { name: /Console/ }).click();
    await expect(consoleLog(page)).not.toContainText("after");
    expect(await doubledRules(page)).toEqual([]);
    expect(await fits(page)).toBe(true);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test("Stop ends a query with no end, and the next one runs", async ({ page }, info) => {
    await open(page, laneFor("sql", info));
    // It gives no row, so only its own steps are there to be stopped at.
    await setCode(page, "WITH RECURSIVE n (i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n)\nSELECT COUNT(*) FROM n;\n");
    await run(page).click();
    await page.getByRole("button", { name: "Stop", exact: true }).click();
    await expect(run(page)).toBeVisible({ timeout: 5_000 });
    await setCode(page, "SELECT 'still here' AS word;\n");
    await run(page).click();
    await expect(consoleLog(page)).toContainText("still here", { timeout: 45_000 });
  });

  test("a query to write is marked by its tests, wrong and then right", async ({ page }, info) => {
    const lesson = laneFor("sql", info);
    const served = await startQuestions(page, lesson, (own) => own.some((s) => s.item.question.kind === "code"));
    const s = served.find((one) => one.slot !== null && one.item.question.kind === "code")!;
    await expect(page.getByTestId("workbench")).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
    await question(page, s)
      .getByRole("button", { name: isPhone(info) ? "Write the code here" : "Open in the editor" })
      .click();
    await expect(page.getByTestId("editor-label")).toContainText(task(s).fileName);
    const results = page.getByRole("region", { name: "Test results" });
    const count = task(s).tests.match(/^def test_/gm)!.length;

    // The starter code is there, and does not pass yet.
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(results).toContainText(/Failed|did not run|error/i, { timeout: 20_000 });
    await expect(question(page, s)).not.toHaveAttribute("data-done", "true");
    expect(await fits(page)).toBe(true);

    await setCode(page, s.item.solution!);
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(results).toContainText(`All ${count} tests passed`, { timeout: 20_000 });
    await expect(question(page, s)).toHaveAttribute("data-done", "true");
    expect(await fits(page)).toBe(true);
  });

  test("the rows a query gives are typed one to a line, wrong and then right", async ({ page }, info) => {
    const lesson = laneFor("rows", info);
    const typesRows = (s: Served) =>
      s.slot !== null && s.item.question.kind === "output" && s.item.question.lang === "sql";
    const served = await startQuestions(page, lesson, (own) => own.some(typesRows));
    const s = served.find(typesRows)!;
    await uncover(page, s);
    const q = question(page, s);
    await expect(q).toContainText("One line for each row");
    await expect(q).toContainText("In SQL");
    await answer(page, s, false);
    await expect(q).not.toHaveAttribute("data-done", "true");
    // As a learner may type them: no spaces round the lines, and NULL in small letters.
    const key = s.item.key as { expected: string };
    await q.getByLabel("The rows it gives").fill(key.expected.replaceAll(" | ", "|").replaceAll("NULL", "null"));
    await q.getByRole("button", { name: "Check" }).click();
    await expect(q).toHaveAttribute("data-done", "true");
    expect(await doubledRules(page)).toEqual([]);
    expect(await cutOff(page)).toEqual([]);
    expect(await fits(page)).toBe(true);
  });
});

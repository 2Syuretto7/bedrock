import { expect, test } from "@playwright/test";
import { routePyodidePackages } from "./support/pyodide-packages";

/**
 * Testing with pytest's files of tests run with pytest in the browser. The first time
 * a file named test_*.py runs, Pyodide fetches pytest from its CDN, as in
 * production, and the console shows pytest's report, which fits the page
 * at every size without scrolling it sideways.
 */
test("a file of tests runs with pytest, and the console shows its report", async ({ page }) => {
  test.setTimeout(150_000);
  await routePyodidePackages(page);
  await page.goto("/lessons/py-pytest");
  const workbench = page.getByTestId("workbench");
  await expect(workbench).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
  await expect(page.getByTestId("editor-label")).toContainText("test_digits.py");

  await page.getByRole("button", { name: "Run", exact: true }).click();
  const log = page.getByRole("log", { name: "Console output" });
  await expect(log).toContainText("$ pytest -q test_digits.py", { timeout: 120_000 });
  // The lesson's tests catch last_digit(-17), which is 3 in Python, not 7.
  await expect(log).toContainText("1 failed, 2 passed");
  await expect(log).toContainText("test_negative");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // A second run reuses pytest, already loaded.
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(log).toContainText("1 failed, 2 passed", { timeout: 20_000 });
});

/**
 * When pytest cannot be fetched, as on a dropped connection, the run says so,
 * rather than report "No module named 'pytest'" as if the learner's code had failed.
 */
test("a package that does not download is said to, and never blamed on the code", async ({ page }) => {
  test.setTimeout(120_000);
  await page.context().route(/cdn\.jsdelivr\.net\/pyodide\/.*\/pytest-[^/]*\.whl$/, (route) => route.abort());
  await page.goto("/lessons/py-pytest");
  await expect(page.getByTestId("workbench")).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await page.getByRole("tab", { name: /Errors/ }).click();
  await expect(
    page.getByText("Python could not download a package this needs. Check your connection, then run it again."),
  ).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("No module named 'pytest'")).toHaveCount(0);
});

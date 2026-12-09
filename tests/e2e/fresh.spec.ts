import { expect, test } from "@playwright/test";
import { SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import baseline from "./parity/axiom-baseline.json" with { type: "json" };
import { differences, measure, PAGES, SIZES } from "./parity/parity.mjs";
import { OWNER_STATE } from "./support/owner";
import { answer, questions, servedIn } from "./support/practice";

/**
 * A learner who has done nothing yet, as Axiom meets one: the Map has the
 * first lesson's ideas ready and the rest locked, and it and an idea's page
 * match Axiom's baseline, which was measured on a new account too. The home
 * page offers the first lesson, and Learn opens it with its questions among
 * its parts and no spaced review, since nothing has been learnt to review. This runs in
 * its own project, before every other page test, which then find the first
 * lesson under way and one of its ideas being learnt, so every other
 * lesson's questions open with five review questions.
 */

test.describe.configure({ mode: "serial" });

const first = LESSONS[SEQUENCE[0]];

test("the Map has the first lesson's ideas next to learn and the next lesson's locked", async ({ page }) => {
  await page.goto("/map");
  const map = page.getByTestId("map");
  await expect(map.getByTestId("map-totals")).toContainText(/0 of \d+ mastered/);
  // A row says it in a word, as Axiom's do.
  await expect(map.locator(`[data-concept="${first.teaches[0].id}"]`)).toContainText("Next");
  await expect(map.locator(`[data-concept="${LESSONS[SEQUENCE[1]].teaches[0].id}"]`)).toContainText("Locked");
  // Its key says what each word means, in the order an idea moves through them.
  await expect(map.getByTestId("map-key").locator("dt")).toHaveText([
    "Locked",
    "Next",
    "Started",
    "Learnt",
    "Practised",
    "Review due",
    "Mastered",
  ]);
  await expect(map.getByTestId("map-key").locator("dd").first()).toHaveText("Its lesson comes later on the path.");
});

test("the Map and an idea's page match Axiom's at every size, before anything is learnt, as its baseline was", async ({
  browser,
  baseURL,
}) => {
  type Measured = Record<string, Record<string, string> | null>;
  const fresh = Object.entries(PAGES).filter(([, paths]) => "fresh" in paths);
  expect(fresh.map(([name]) => name)).toEqual(["map", "concept"]);
  const found: string[] = [];
  for (const [size, options] of Object.entries(SIZES)) {
    const context = await browser.newContext({
      ...options,
      baseURL,
      reducedMotion: "reduce",
      storageState: OWNER_STATE,
    });
    const page = await context.newPage();
    for (const [name, paths] of fresh) {
      await page.goto(paths.bedrock);
      await page.waitForLoadState("networkidle");
      const expected = (baseline[size as keyof typeof baseline] as Record<string, Measured>)[name];
      const actual = (await measure(page, name, "bedrock")) as Measured;
      found.push(...differences(expected, actual).map((d: string) => `${size} ${name}: ${d}`));
    }
    await context.close();
  }
  expect(found).toEqual([]);
});

test("the home page offers the first lesson, with nothing mastered", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(main.getByText("First programs", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("From first code to the frontier.");
  // One short line, as Axiom's: the lesson, and where it stands.
  await expect(page.getByTestId("learn-line")).toHaveText(`${first.title}: where it all starts`);
  const footer = (await page.getByRole("contentinfo").textContent()) ?? "";
  expect(footer).toMatch(/^\d+ concepts · 0 mastered · 0 lessons complete$/i);

  // The footer counts the ideas the Map lists, as Axiom's does.
  await page.goto("/map");
  const total = (await page.getByTestId("map-totals").textContent())?.match(/0 of (\d+) mastered/)?.[1];
  expect(footer).toMatch(new RegExp(`^${total} concepts`, "i"));
});

test("Learn opens the first lesson with its questions, and no review before anything is learnt", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Learn" }).click();
  await expect(page).toHaveURL(new RegExp(`/lessons/${first.id}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(first.title);

  // Learn starts the questions: they sit among the lesson's parts, with no spaced review at the top.
  await expect(questions(page).first()).toBeAttached();
  const served = await servedIn(first.id);
  expect(served.length).toBeGreaterThan(0);
  expect(served.filter((s) => s.slot === null)).toEqual([]);
  await expect(questions(page)).toHaveCount(served.length);
  await expect(page.locator("[data-review]")).toHaveCount(0);
  await expect(page.getByTestId("spaced-review")).toHaveCount(0);
  await expect(page.getByTestId("practice-note")).toHaveText(/^\d+ questions\. Get them all right to finish\.$/);
});

test("the Lab picks the lesson up, and a right answer is the first thing learnt", async ({ page }) => {
  await page.goto("/lessons");
  await expect(page).toHaveURL(new RegExp(`/lessons/${first.id}$`));
  await expect(questions(page).first()).toBeAttached();

  const served = await servedIn(first.id);
  const quick = served.find((s) => s.item.key && s.item.key.kind !== "expression");
  expect(quick, "a question with a typed or chosen answer").toBeDefined();
  await answer(page, quick!, true);
  await expect(page.getByTestId("practice-note")).toContainText(/^One of (\d+|[a-z]+) questions done\./);

  await page.goto("/map");
  await expect(page.getByTestId("map").locator(`[data-concept="${quick!.concept}"]`)).toContainText(
    /Started|Practised/,
  );
});

import { expect, test } from "@playwright/test";
import { SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import baseline from "./parity/axiom-baseline.json" with { type: "json" };
import { differences, measure, PAGES, SIZES } from "./parity/parity.mjs";
import { OWNER_STATE } from "./support/owner";
import { answer, questions, servedIn } from "./support/practice";

/**
 * A learner who has done nothing yet, as Axiom meets one: the Map lists
 * lessons alone, the first next and the rest locked, and the first lesson
 * lists its ideas, each next to learn. The Map and an idea's page match
 * Axiom's baseline, which was measured on a new account too. The home
 * page offers the first lesson, and Learn opens it with its questions among
 * its parts and no spaced review, since nothing has been learnt to review. This runs in
 * its own project, before every other page test, which then find the first
 * lesson under way and one of its ideas being learnt, so every other
 * lesson's questions open with five review questions.
 */

test.describe.configure({ mode: "serial" });

const first = LESSONS[SEQUENCE[0]];

test("the Map lists lessons alone, the first next and the next locked, and the first lists its ideas inside it", async ({
  page,
}) => {
  await page.goto("/map");
  const map = page.getByTestId("map");
  await expect(map.getByTestId("map-totals")).toContainText(/^0 of \d+ mastered/);
  // A row says it in a word, as Axiom's do.
  await expect(map.locator(`[data-lesson="${first.id}"]`)).toContainText("Next");
  await expect(map.locator(`[data-lesson="${SEQUENCE[1]}"]`)).toContainText("Locked");
  // Lessons, never ideas, as Arnav set.
  await expect(map.locator("[data-concept]")).toHaveCount(0);
  for (const idea of first.teaches) await expect(map).not.toContainText(idea.title);
  await expect(map.locator("section[data-module] [data-part=eyebrow]").first()).not.toContainText(/idea|concept/i);
  // Its key says what each word means, in the order a lesson moves through them.
  await expect(map.getByTestId("map-key").locator("dt")).toHaveText([
    "Locked",
    "Next",
    "Started",
    "Complete",
    "Review due",
    "Mastered",
  ]);
  await expect(map.getByTestId("map-key").locator("dd").first()).toHaveText("It comes later on the path.");

  // A lesson opened shows its ideas, each next to learn and opening its own page.
  await map.locator(`[data-lesson="${first.id}"]`).click();
  await expect(page).toHaveURL(new RegExp(`/lessons/${first.id}$`));
  const ideas = page.getByTestId("lesson-ideas");
  await expect(ideas.getByRole("heading", { level: 2 })).toHaveText("Ideas in this lesson");
  expect(await ideas.locator("[data-concept]").evaluateAll((rows) => rows.map((a) => a.dataset.concept))).toEqual(
    first.teaches.map((idea) => idea.id),
  );
  for (const idea of first.teaches) {
    const row = ideas.locator(`[data-concept="${idea.id}"]`);
    await expect(row).toContainText(idea.title);
    await expect(row).toContainText("Next");
    await expect(row).toHaveAttribute("href", `/map/${idea.id}`);
  }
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
  // In lessons alone, as Arnav set: every lesson, none complete, none mastered, and no ideas counted.
  const footer = (await page.getByRole("contentinfo").textContent()) ?? "";
  expect(footer).toMatch(/^\d+ lessons · 0 complete · 0 mastered$/i);
  expect(footer).not.toMatch(/concept|idea/i);

  // The footer counts the lessons the Map lists, module by module.
  await page.goto("/map");
  const eyebrows = await page.getByTestId("module-lessons").allTextContents();
  expect(eyebrows.length).toBeGreaterThan(0);
  // A new learner's eyebrows show only how many lessons each module has.
  for (const line of eyebrows) expect(line).toMatch(/^\d+ lessons?$/);
  const total = eyebrows.reduce((sum, line) => sum + Number(line.match(/^(\d+) lessons?/)![1]), 0);
  expect(footer).toMatch(new RegExp(`^${total} lessons ·`, "i"));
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

  // The lesson's own list of ideas says so at once, and the Map has the lesson started.
  await expect(page.getByTestId("lesson-ideas").locator(`[data-concept="${quick!.concept}"]`)).toContainText(
    /Started|Practised/,
  );
  await page.goto("/map");
  await expect(page.getByTestId("map").locator(`[data-lesson="${first.id}"]`)).toContainText("Started");
});

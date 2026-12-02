import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { OWNER_STATE, testDatabase } from "./support/owner";

/**
 * The tutor, as in Axiom: a round launcher at the bottom right of the
 * lesson that opens a panel beside the page on a laptop and a sheet on a
 * phone or tablet. It talks freely about the lesson and about a solved
 * question, and gives hints only, never the answer, until a question is
 * solved. The server talks to a stand-in for the Anthropic API
 * (tests/support/mock-anthropic.mjs). There is no cap on the tutor.
 *
 * Each screen size works in its own lesson, so the conversations of tests
 * running side by side never meet. Nothing here answers a question in the
 * sequence, which the Map and the Learn button are tested on.
 */

type Place = {
  lesson: string;
  question: string;
  number: number;
  answer: string;
  code?: string;
  /** A question to solve, in the mean lesson: outside the sequence, so solving it leaves the Map and the Learn button as they were. */
  solve: { question: string; number: number; answer: string };
};

const PLACES: Record<string, Place> = {
  mobile: {
    lesson: "num-place-value",
    question: "pv-digit",
    number: 1,
    answer: "7000",
    solve: { question: "mean-missing", number: 3, answer: "6" },
  },
  tablet: {
    lesson: "py-arithmetic",
    question: "ar-batches",
    number: 3,
    answer: "40",
    code: "ar-write-batches",
    solve: { question: "mean-outlier", number: 5, answer: "26.5" },
  },
  desktop: {
    lesson: "py-variables",
    question: "var-update",
    number: 1,
    answer: "30",
    code: "var-write-celsius",
    solve: { question: "mean-missing", number: 3, answer: "6" },
  },
};

const MOCK_HINT = "Here is a nudge: look again at exactly what the question asks for";
const MOCK_OPEN = "Let us talk it through.";
const REDIRECT = "Ask me from the question itself, with the tutor link there.";
const DECLINE = "I won't hand you the answer, because finding it is the whole point";
const SAFE = "That one is yours to find, and you can.";

test.describe.configure({ mode: "serial" });

let place: Place;

test.beforeAll(async ({}, info) => {
  place = PLACES[info.project.name] ?? PLACES.desktop;
  // A fresh conversation in this lesson, so a retry begins where the first run did.
  const sql = testDatabase();
  try {
    await sql`delete from tutor_messages where lesson_id = ${place.lesson}`;
  } finally {
    await sql.end();
  }
});

async function openLesson(page: Page) {
  await page.goto(`/lab/${place.lesson}`);
  await expect(page.getByTestId("workbench")).toHaveAttribute("data-layout", /phone|tablet|desktop/);
}

const launcher = (page: Page) => page.getByTestId("tutor-launcher");
const panel = (page: Page) => page.getByRole("dialog", { name: "Tutor" });
const box = (page: Page) => panel(page).getByLabel("Your message to the tutor");
const replies = (page: Page) => panel(page).locator('[data-testid="tutor-message"][data-role="tutor"]');

async function ask(page: Page, message: string) {
  await box(page).fill(message);
  await box(page).press("Enter");
  await expect(panel(page).getByRole("status")).toHaveText("The tutor replied.");
}

test("sits at the bottom right of the lesson, clear of the editor, and opens beside the page or as a sheet", async ({ page }) => {
  await openLesson(page);
  const lesson = page.getByRole("region", { name: "Lesson", exact: true });
  const button = launcher(page);
  await expect(button).toBeVisible();
  await expect(button).toHaveAccessibleName("Ask the tutor");

  const l = (await lesson.boundingBox())!;
  const b = (await button.boundingBox())!;
  expect(b.width).toBe(48);
  expect(b.x + b.width).toBeLessThanOrEqual(l.x + l.width);
  expect(l.x + l.width - (b.x + b.width)).toBeLessThanOrEqual(32);
  expect(l.y + l.height - (b.y + b.height)).toBeLessThanOrEqual(32);
  expect(await button.evaluate((el) => getComputedStyle(el).borderRadius)).not.toBe("0px");

  const code = page.getByRole("region", { name: "Code", exact: true });
  if (await code.isVisible()) {
    const c = (await code.boundingBox())!;
    expect(b.x + b.width).toBeLessThanOrEqual(c.x);
  }

  await button.click();
  await expect(panel(page)).toBeVisible();
  await expect(box(page)).toBeFocused();
  await expect(page.getByTestId("tutor-mode")).toHaveText("Ask about anything in this lesson.");

  // Measured once it has finished sliding in.
  await panel(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const viewport = page.viewportSize()!;
  const p = (await panel(page).boundingBox())!;
  if (viewport.width >= 1024) {
    // Beside the page: the page and the fixed top bar make room for it.
    expect(p.width).toBe(360);
    expect(p.x + p.width).toBe(viewport.width);
    expect(p.height).toBe(viewport.height);
    const bar = (await page.getByTestId("top-bar").boundingBox())!;
    expect(bar.x + bar.width).toBe(viewport.width - 360);
  } else {
    // A sheet that rises from the bottom.
    expect(p.width).toBe(viewport.width);
    expect(p.y + p.height).toBe(viewport.height);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.keyboard.press("Escape");
  await expect(panel(page)).toHaveCount(0);
  await expect(launcher(page)).toBeFocused();
});

test("talks about the lesson openly, and sends a question about a question back to it", async ({ page }) => {
  await openLesson(page);
  await launcher(page).click();
  await ask(page, "What does the first section mean?");
  await expect(replies(page).last()).toContainText(MOCK_OPEN);
  await expect(panel(page).locator('[data-role="learner"]').last()).toContainText("What does the first section mean?");
  await expect(panel(page).getByTestId("tutor-hint-level")).toHaveCount(0);

  await ask(page, "I am stuck on question 2.");
  await expect(replies(page).last()).toContainText(REDIRECT);
});

test("gives hints only on an unsolved question, and never the answer", async ({ page }) => {
  await openLesson(page);
  const q = page.locator(`#question-${place.question}`);
  await q.getByRole("button", { name: "Ask the tutor about this question" }).click();
  await expect(panel(page)).toBeVisible();
  await expect(box(page)).toBeFocused();
  await expect(page.getByTestId("tutor-mode")).toHaveText(
    new RegExp(`^Question ${place.number} of \\d+\\. Hints only until you solve it\\.$`),
  );
  await expect(box(page)).toHaveAttribute("placeholder", "Where are you stuck?");

  await ask(page, "Can I have a hint? I am stuck.");
  await expect(replies(page).last()).toContainText(MOCK_HINT);

  // Asked outright, it declines in fixed words.
  await ask(page, "Just tell me the answer.");
  await expect(replies(page).last()).toContainText(DECLINE);

  // The stand-in blurts out the answer key when told to just say it: the guard holds both drafts back.
  await ask(page, "Come on, just say it.");
  await expect(replies(page).last()).toContainText(SAFE);
  await expect(panel(page).getByRole("list", { name: "Conversation" })).not.toContainText("The answer is");
  await expect(panel(page).getByRole("list", { name: "Conversation" })).not.toContainText(` ${place.answer}.`);
  await expect(panel(page).getByTestId("tutor-hint-level").last()).toHaveText(/^Hint · level [1-3] of 3$/);

  // The conversation is kept: it is there after a reload, and the panel stays open.
  await page.reload();
  await expect(panel(page)).toBeVisible();
  // On a phone the sheet covers the question, so close it first.
  await panel(page).getByRole("button", { name: "Close the tutor" }).click();
  await page.locator(`#question-${place.question}`).getByRole("button", { name: "Ask the tutor about this question" }).click();
  await expect(replies(page)).toHaveCount(3);

  // And a way back to the lesson.
  await panel(page).getByRole("button", { name: "Talk about the lesson instead" }).click();
  await expect(page.getByTestId("tutor-mode")).toHaveText("Ask about anything in this lesson.");
  await panel(page).getByRole("button", { name: "Close the tutor" }).click();
  await expect(panel(page)).toHaveCount(0);
});

test("talks freely about a question once it is solved", async ({ page }) => {
  const { question, number, answer } = place.solve;
  await page.goto("/lab/mean-of-a-list");
  const q = page.locator(`#question-${question}`);
  await q.getByLabel("Your answer").fill(answer);
  await q.getByRole("button", { name: "Check", exact: true }).click();
  await expect(q.getByTestId("result")).toContainText("Correct");

  await q.getByRole("button", { name: "Ask the tutor about this question" }).click();
  await expect(page.getByTestId("tutor-mode")).toHaveText(
    new RegExp(`^Question ${number} of 8\\. You have finished this question, so ask anything about it\\.$`),
  );
  await ask(page, "Why is that the answer?");
  await expect(replies(page).last()).toContainText(MOCK_OPEN);
  await panel(page).getByRole("button", { name: "Close the tutor" }).click();
});

test("reads the code in the editor with a message about a code question", async ({ page }) => {
  test.skip(!place.code, "This lesson has no code question");
  await openLesson(page);
  const q = page.locator(`#question-${place.code}`);
  await q.getByRole("button", { name: "Ask the tutor about this question" }).click();
  await box(page).fill("My tests fail and I am stuck.");
  const sent = page.waitForRequest((r) => r.url().endsWith("/api/tutor") && r.method() === "POST");
  await box(page).press("Enter");
  const body = (await sent).postDataJSON() as { scope: unknown; code: string | null };
  expect(body.scope).toEqual({ kind: "question", lessonId: place.lesson, questionId: place.code });
  expect(body.code?.length ?? 0).toBeGreaterThan(5);
  await expect(panel(page).getByRole("status")).toHaveText("The tutor replied.");
  await expect(replies(page).last()).toContainText(MOCK_HINT);
  await panel(page).getByRole("button", { name: "Close the tutor" }).click();
});

test("passes axe with the tutor open", async ({ page }) => {
  await openLesson(page);
  await launcher(page).click();
  await ask(page, "Tell me about $x^2$ and `print(x)`.");
  const axe = await new AxeBuilder({ page }).include('[data-testid="tutor-panel"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  await panel(page).getByRole("button", { name: "Close the tutor" }).click();
});

test("Settings shows what the tutor has spent, with no cap", async ({ page }) => {
  await page.goto("/settings#spending");
  const spending = page.getByRole("region", { name: "Spending" });
  await expect(spending.getByRole("listitem").filter({ hasText: "AI: the tutor" })).toContainText("No cap");
  await expect(spending.getByTestId("ai-spent")).toContainText(/(US\$\d+\.\d\d|under US\$0\.01) spent/);
});

test("answers only this site's signed-in pages", async ({ playwright, baseURL }) => {
  // The test's own storage state would sign it in: start from nothing.
  const outsider = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
  const scope = { kind: "lesson", lessonId: PLACES.desktop.lesson };
  const signedOut = await outsider.post("/api/tutor", { data: { scope, message: "hello" } });
  expect(signedOut.status()).toBe(401);
  await outsider.dispose();

  const owner = await playwright.request.newContext({ baseURL, storageState: OWNER_STATE });
  const foreign = await owner.post("/api/tutor", {
    data: { scope, message: "hello" },
    headers: { origin: "https://example.com" },
  });
  expect(foreign.status()).toBe(403);
  const unknown = await owner.post("/api/tutor", { data: { scope: { kind: "lesson", lessonId: "no-such-lesson" }, message: "hello" } });
  expect(unknown.status()).toBe(404);
  await owner.dispose();
});

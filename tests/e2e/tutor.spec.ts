import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { OWNER_STATE, testDatabase } from "./support/owner";

/**
 * The tutor, which behaves as Axiom's does, shown as a tab rather than a
 * floating button: from tablet width up it is the first tab of the output,
 * under the code editor, and on a phone its tab sits along the bottom of the
 * lesson. It talks freely about the lesson and about a solved question, and
 * gives hints only, never the answer, until a question is solved. The server
 * talks to a stand-in for the Anthropic API (tests/support/mock-anthropic.mjs).
 * There is no cap on the tutor.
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

const wide = (page: Page) => page.viewportSize()!.width >= 768;
const outputTab = (page: Page) => page.getByRole("tab", { name: "Tutor", exact: true });
const phoneTab = (page: Page) => page.getByRole("button", { name: "Tutor", exact: true });
const panel = (page: Page) => page.getByTestId("tutor-panel");
const box = (page: Page) => panel(page).getByLabel("Your message to the tutor");
const replies = (page: Page) => panel(page).locator('[data-testid="tutor-message"][data-role="tutor"]');

/** Shows the Tutor tab: in the output beside the lesson, or along the bottom on a phone. */
async function showTutorTab(page: Page) {
  await (wide(page) ? outputTab(page) : phoneTab(page)).click();
  await expect(panel(page)).toBeVisible();
}

/** On a phone the tutor takes the lower part of the screen: put it away to reach the lesson's links. */
async function backToLesson(page: Page) {
  if (wide(page)) return;
  await phoneTab(page).click();
  await expect(panel(page)).toBeHidden();
}

async function ask(page: Page, message: string) {
  await box(page).fill(message);
  await box(page).press("Enter");
  await expect(panel(page).getByRole("status")).toHaveText("The tutor replied.");
}

test("is a tab, never a floating button: the output's first tab, or along the bottom on a phone", async ({ page }) => {
  await openLesson(page);
  await expect(page.getByTestId("tutor-launcher")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const viewport = page.viewportSize()!;

  if (wide(page)) {
    // The first of the output's tabs, under the code editor.
    const output = page.getByRole("region", { name: "Output", exact: true });
    const tabs = output.getByRole("tablist", { name: "Output views" }).getByRole("tab");
    await expect(tabs.first()).toHaveText("Tutor");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "false");
    await expect(panel(page)).toBeHidden();

    await tabs.first().click();
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    await expect(panel(page)).toBeVisible();
    await expect(page.getByTestId("tutor-mode")).toHaveText("Ask about anything in this lesson.");
    const o = (await output.boundingBox())!;
    const p = (await panel(page).boundingBox())!;
    expect(p.x).toBeGreaterThanOrEqual(o.x);
    expect(p.y).toBeGreaterThan(o.y);
    expect(p.x + p.width).toBeLessThanOrEqual(o.x + o.width + 1);
    expect(p.y + p.height).toBeLessThanOrEqual(o.y + o.height + 1);
    const code = (await page.getByRole("region", { name: "Code", exact: true }).boundingBox())!;
    expect(o.y).toBeGreaterThanOrEqual(code.y + code.height - 1);

    // A tab like the others: the arrow keys move between the tutor and the run's views.
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(output.getByRole("tab", { name: "Console" })).toHaveAttribute("aria-selected", "true");
    await expect(panel(page)).toBeHidden();
    await page.keyboard.press("ArrowLeft");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    await expect(tabs.first()).toBeFocused();
    await expect(panel(page)).toBeVisible();
  } else {
    // Along the bottom of the lesson, the full width of the screen.
    const tab = phoneTab(page);
    await expect(tab).toHaveAttribute("aria-expanded", "false");
    await expect(panel(page)).toBeHidden();
    const t = (await tab.boundingBox())!;
    expect(t.width).toBe(viewport.width);
    expect(Math.round(t.y + t.height)).toBe(viewport.height);

    await tab.click();
    await expect(tab).toHaveAttribute("aria-expanded", "true");
    await expect(panel(page)).toBeVisible();
    await expect(box(page)).toBeFocused();
    await expect(page.getByTestId("tutor-mode")).toHaveText("Ask about anything in this lesson.");
    // The lesson stays in view above it.
    const lesson = (await page.getByRole("region", { name: "Lesson", exact: true }).boundingBox())!;
    const p = (await panel(page).boundingBox())!;
    expect(lesson.height).toBeGreaterThan(200);
    expect(p.y).toBeGreaterThanOrEqual(lesson.y + lesson.height);
    expect(Math.round(p.y + p.height)).toBe(viewport.height);

    await page.keyboard.press("Escape");
    await expect(panel(page)).toBeHidden();
    await expect(tab).toBeFocused();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("talks about the lesson openly, and sends a question about a question back to it", async ({ page }) => {
  await openLesson(page);
  await showTutorTab(page);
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

  // The conversation is kept: it is there after a reload, and the Tutor tab stays shown.
  await page.reload();
  await expect(panel(page)).toBeVisible();
  await backToLesson(page);
  await page.locator(`#question-${place.question}`).getByRole("button", { name: "Ask the tutor about this question" }).click();
  await expect(replies(page)).toHaveCount(3);

  // And a way back to the lesson.
  await panel(page).getByRole("button", { name: "Talk about the lesson instead" }).click();
  await expect(page.getByTestId("tutor-mode")).toHaveText("Ask about anything in this lesson.");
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
});

test("passes axe with the Tutor tab shown", async ({ page }) => {
  await openLesson(page);
  await showTutorTab(page);
  await ask(page, "Tell me about $x^2$ and `print(x)`.");
  const axe = await new AxeBuilder({ page })
    .include(wide(page) ? '[aria-label="Output"]' : '[data-testid="phone-tutor"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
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

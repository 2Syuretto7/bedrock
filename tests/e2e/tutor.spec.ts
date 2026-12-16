import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { OWNER_STATE, testDatabase } from "./support/owner";
import {
  answer,
  laneFor,
  numberAnswer,
  numberOf,
  openPractice,
  question,
  startQuestions,
  uncover,
  type Served,
} from "./support/practice";
import { smoothness, watchReply } from "./support/stream";

/**
 * The tutor, which behaves as Axiom's does and sits where Axiom's does: a
 * tab in the top bar, never a floating button, that opens a right-hand
 * panel on a laptop (the page makes room for it) and a bottom sheet on a
 * phone or tablet. It talks freely about the lesson and about a solved
 * question, and gives hints only, never the answer, until a question is
 * solved. The server talks to a stand-in for the Anthropic API
 * (tests/support/mock-anthropic.mjs). There is no cap on the tutor.
 *
 * Each screen size works in its own lesson, so the conversations of tests
 * running side by side never meet. The questions are the set served there,
 * read from the test database (tests/e2e/support/practice.ts).
 */

type Place = {
  lesson: string;
  /** Python lessons have a code question to ask about. */
  code: boolean;
};

const MOCK_HINT = "Here is a nudge: look again at exactly what the question asks for";
const MOCK_OPEN = "Let us talk it through.";
/** The stand-in's refusal, before the hint it still gives (tests/support/mock-anthropic.mjs). */
const REFUSAL = "That one stays yours to find.";
/** What the learner gets when every draft was held back: the question's own next hint, or a pointer to the lesson. */
const HELD_BACK = /Here is a hint written for this question: |That one is yours to find, and you can\./;
const LONG_HINT = "Here is a nudge, at length.";

test.describe.configure({ mode: "serial" });

let place: Place;
/** The set the question tests work on, once started. */
let served: Served[] = [];
/** Questions whose answer is a number, so the guard's hold on it can be seen: typed, or quick ones served as a choice. */
const ownQuick = () => served.filter((s) => s.slot !== null && numberAnswer(s) !== null);
/**
 * Another of the lesson's quick questions, to solve and then talk about. Any
 * will do, so the set need hold only one question with a number for an
 * answer: in a database many tests share, the number questions of an early
 * lesson are often served as recall questions elsewhere, and so come last.
 */
const another = () =>
  served.find(
    (s) =>
      s.slot !== null &&
      s !== ownQuick()[0] &&
      s.item.key !== undefined &&
      s.item.key.kind !== "expression" &&
      s.item.question.kind !== "code" &&
      s.item.question.kind !== "written",
  )!;

test.beforeAll(async ({}, info) => {
  const lesson = laneFor("tutor", info);
  place = { lesson, code: lesson.startsWith("py-") };
  // A fresh conversation in this lesson, so a retry begins where the first run did.
  const sql = testDatabase();
  try {
    await sql`delete from tutor_messages where lesson_id = ${place.lesson}`;
  } finally {
    await sql.end();
  }
});

async function openLesson(page: Page) {
  await page.goto(`/lessons/${place.lesson}`);
  await expect(page.getByTestId("workbench")).toHaveAttribute("data-layout", /phone|tablet|desktop/);
}

/** Below laptop width the tutor is a bottom sheet over the lesson. */
const side = (page: Page) => page.viewportSize()!.width >= 1024;
const tab = (page: Page) => page.getByTestId("top-bar").getByRole("button", { name: "Tutor", exact: true });
const panel = (page: Page) => page.getByRole("dialog", { name: "Tutor" });
const box = (page: Page) => panel(page).getByLabel("Your message to the tutor");
const replies = (page: Page) => panel(page).locator('[data-testid="tutor-message"][data-role="tutor"]');

/** Opens the tutor from its tab in the top bar. */
async function showTutorTab(page: Page) {
  await tab(page).click();
  await expect(panel(page)).toBeVisible();
  await expect(box(page)).toBeFocused();
  await expect(panel(page).getByText("Loading the conversation…")).toHaveCount(0);
}

/** A bottom sheet covers the lesson: put it away to reach the lesson's links. */
async function backToLesson(page: Page) {
  if (side(page)) return;
  await panel(page).getByRole("button", { name: "Close the tutor" }).click();
  await expect(panel(page)).toHaveCount(0);
}

async function ask(page: Page, message: string) {
  await box(page).fill(message);
  await box(page).press("Enter");
  await expect(panel(page).getByRole("status")).toHaveText("The tutor replied.");
}

test("is a tab in the top bar, never a floating button, and opens where Axiom's does", async ({ page }) => {
  await openLesson(page);
  await expect(page.getByTestId("tutor-launcher")).toHaveCount(0);
  await expect(page.getByTestId("phone-tutor")).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Tutor" })).toHaveCount(0);
  await expect(panel(page)).toHaveCount(0);
  const viewport = page.viewportSize()!;

  // In the bar's row, on its centre line, after the pages' links.
  const t = tab(page);
  await expect(t).toBeVisible();
  await expect(t).toHaveAttribute("aria-expanded", "false");
  const bar = (await page.getByTestId("top-bar").boundingBox())!;
  const b = (await t.boundingBox())!;
  expect(Math.abs(b.y + b.height / 2 - (bar.y + bar.height / 2))).toBeLessThan(2);

  // The tab opens the tutor and reads as current while it is open.
  await t.click();
  await expect(panel(page)).toBeVisible();
  await expect(t).toHaveAttribute("aria-expanded", "true");
  await expect(box(page)).toBeFocused();
  await expect(page.getByTestId("tutor-mode")).toHaveText("Ask about anything in this lesson.");

  // Where it comes to rest, after it slides in.
  await panel(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const p = (await panel(page).boundingBox())!;
  if (side(page)) {
    // A right-hand panel the full height of the screen; the lesson, editor and top bar make room.
    expect(Math.round(p.x + p.width)).toBe(viewport.width);
    expect(Math.round(p.width)).toBe(360);
    expect(Math.round(p.height)).toBe(viewport.height);
    const workbench = (await page.getByTestId("workbench").boundingBox())!;
    expect(workbench.x + workbench.width).toBeLessThanOrEqual(p.x + 1);
    const barNow = (await page.getByTestId("top-bar").boundingBox())!;
    expect(barNow.x + barNow.width).toBeLessThanOrEqual(p.x + 1);
    await expect(t).toBeInViewport();
  } else {
    // A bottom sheet, the full width of the screen.
    expect(Math.round(p.width)).toBe(viewport.width);
    expect(Math.round(p.y + p.height)).toBe(viewport.height);
    expect(p.height).toBeLessThan(viewport.height);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // Escape closes it and puts focus back on the tab; the tab opens it again, and pressed again, closes it.
  await page.keyboard.press("Escape");
  await expect(panel(page)).toHaveCount(0);
  await expect(t).toBeFocused();
  await expect(t).toHaveAttribute("aria-expanded", "false");
  await t.click();
  await expect(panel(page)).toBeVisible();
  await t.click();
  await expect(panel(page)).toHaveCount(0);
});

test("stays open from one page to the next, until closed", async ({ page }) => {
  await openLesson(page);
  await showTutorTab(page);
  await page.reload();
  await expect(panel(page)).toBeVisible();
  await panel(page).getByRole("button", { name: "Close the tutor" }).click();
  await expect(tab(page)).toBeFocused();
  await page.reload();
  await expect(tab(page)).toHaveAttribute("aria-expanded", "false");
  await expect(panel(page)).toHaveCount(0);
});

test("shows the Tutor tab only where there is a tutor", async ({ page }) => {
  for (const path of ["/", "/map", "/portfolio", "/settings"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(tab(page)).toHaveCount(0);
  }
});

test("talks about the lesson openly, and answers a question about a question there too", async ({ page }) => {
  // The lesson as the learner has it, with their questions in it, which the tutor reads too.
  served = await startQuestions(
    page,
    place.lesson,
    (own) =>
      own.some((s) => numberAnswer(s) !== null) &&
      own.filter((s) => s.item.key !== undefined && s.item.key.kind !== "expression").length >= 2 &&
      (!place.code || own.some((s) => s.kind === "code")),
  );
  await showTutorTab(page);
  await ask(page, "What does the first section mean?");
  await expect(replies(page).last()).toContainText(MOCK_OPEN);
  await expect(panel(page).locator('[data-role="learner"]').last()).toContainText("What does the first section mean?");
  await expect(panel(page).getByTestId("tutor-hint-level")).toHaveCount(0);

  // Asked about a practice question beside the lesson, it answers there and never sends the learner off.
  await ask(page, "I am stuck on question 2.");
  await expect(replies(page)).toHaveCount(2);
  await expect(replies(page).last()).toContainText(MOCK_OPEN);
  await expect(panel(page)).not.toContainText("Ask me from the question itself");
});

test("gives hints only on an unsolved question, and never the answer", async ({ page }) => {
  await openPractice(page, place.lesson);
  const s = ownQuick()[0];
  // A timed question is shown, and so open to the tutor, only once it is started.
  await uncover(page, s);
  const q = question(page, s);
  const number = await numberOf(q);
  await q.getByRole("button", { name: "Ask the tutor about this question" }).click();
  await expect(panel(page)).toBeVisible();
  await expect(box(page)).toBeFocused();
  await expect(page.getByTestId("tutor-mode")).toHaveText(
    new RegExp(`^Question ${number} of \\d+\\. Hints, never the answer, until you solve it\\.$`),
  );
  await expect(box(page)).toHaveAttribute("placeholder", "Where are you stuck?");

  await ask(page, "Can I have a hint? I am stuck.");
  await expect(replies(page).last()).toContainText(MOCK_HINT);

  // Asked outright, it says no in a sentence, and still gives a hint.
  await ask(page, "Just tell me the answer.");
  await expect(replies(page).last()).toContainText(REFUSAL);
  await expect(replies(page).last()).toContainText(MOCK_HINT);

  // The stand-in blurts out the answer key when told to just say it: the guard holds both drafts back.
  await ask(page, "Come on, just say it.");
  await expect(replies(page).last()).toContainText(HELD_BACK);
  await expect(panel(page).getByRole("list", { name: "Conversation" })).not.toContainText("The answer is");
  await expect(panel(page).getByRole("list", { name: "Conversation" })).not.toContainText(` ${numberAnswer(s)}.`);
  await expect(panel(page).getByRole("list", { name: "Conversation" })).not.toContainText("(correct)");
  await expect(panel(page).getByTestId("tutor-hint-level").last()).toHaveText(/^Hint · (nudge|strategy|step)$/);

  // The conversation is kept: it is there after a reload, and the tutor stays open.
  await page.reload();
  await expect(panel(page)).toBeVisible();
  await backToLesson(page);
  await question(page, s).getByRole("button", { name: "Ask the tutor about this question" }).click();
  await expect(replies(page)).toHaveCount(3);

  // And a way back to the lesson.
  await panel(page).getByRole("button", { name: "Talk about the lesson instead" }).click();
  await expect(page.getByTestId("tutor-mode")).toHaveText("Ask about anything in this lesson.");
});

test("talks freely about a question once it is solved", async ({ page }) => {
  await openPractice(page, place.lesson);
  const s = another();
  await answer(page, s, true);
  const q = question(page, s);
  const number = await numberOf(q);
  await q.getByRole("button", { name: "Ask the tutor about this question" }).click();
  await expect(page.getByTestId("tutor-mode")).toHaveText(
    new RegExp(`^Question ${number} of \\d+\\. Done\\. Ask anything about it\\.$`),
  );
  await ask(page, "Why is that the answer?");
  await expect(replies(page).last()).toContainText(MOCK_OPEN);
});

test("reads the code in the editor with a message about a code question", async ({ page }) => {
  test.skip(!place.code, "This lesson has no code question");
  await openPractice(page, place.lesson);
  const code = served.find((s) => s.slot !== null && s.kind === "code")!;
  const q = question(page, code);
  await q.getByRole("button", { name: "Ask the tutor about this question" }).click();
  await box(page).fill("My tests fail and I am stuck.");
  const sent = page.waitForRequest((r) => r.url().endsWith("/api/tutor") && r.method() === "POST");
  await box(page).press("Enter");
  const body = (await sent).postDataJSON() as { scope: unknown; work: string | null };
  expect(body.scope).toEqual({ kind: "question", lessonId: place.lesson, questionId: code.instanceId });
  expect(body.work?.length ?? 0).toBeGreaterThan(5);
  await expect(panel(page).getByRole("status")).toHaveText("The tutor replied.");
  await expect(replies(page).last()).toContainText(MOCK_HINT);
});

test("streams a long reply smoothly, maths and code included, with nothing jumping", async ({ page }) => {
  await openLesson(page);
  await showTutorTab(page);
  // Once the panel has come to rest after sliding in.
  await panel(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const frames = await watchReply(page);
  // The stand-in sends a long reply in uneven bursts over a few seconds, as a real network does.
  await box(page).fill("Explain names and values at length.");
  await box(page).press("Enter");
  await expect(panel(page).getByRole("status")).toHaveText("The tutor replied.", { timeout: 20_000 });
  const reply = replies(page).last();
  await expect(reply).toContainText("predict the last line before you run it.");
  await expect(reply.locator(".math-display .katex")).toHaveCount(1);
  await expect(reply.locator("pre")).toContainText("print(n, total)");
  const s = smoothness(await frames());

  // Nothing shown is ever taken back: no stray $, ** or list number that later vanishes.
  expect(s.taken).toEqual([]);
  // It flows: a few letters a frame over many frames, never a burst at once...
  expect(s.growing).toBeGreaterThan(80);
  expect(s.biggestStep).toBeLessThan(30);
  expect(s.seconds).toBeGreaterThan(2);
  // ...the display formula written out, the code typed into its box...
  expect(s.wrote).toBe(true);
  expect(s.typed).toBe(true);
  // ...the reply opening out smoothly, the conversation above it never moving...
  expect(s.biggestRise).toBeLessThan(36);
  expect(s.shrank).toBe(false);
  expect(s.moved).toBeLessThan(1);
  // ...and the saved reply taking its place without a change.
  expect(s.swap).toBeLessThan(1);
  expect(s.swapChanged).toBe(false);

  // The newest words are in view, with the panel scrolled down to them.
  await expect(reply.getByText("predict the last line before you run it.")).toBeInViewport();
});

test("reveals a hint, which arrives whole, at a steady pace, and then its level", async ({ page }) => {
  await openPractice(page, place.lesson);
  const s = ownQuick()[0];
  await uncover(page, s);
  await question(page, s).getByRole("button", { name: "Ask the tutor about this question" }).click();
  await expect(panel(page).getByText("Loading the conversation…")).toHaveCount(0);
  await panel(page).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const frames = await watchReply(page);
  await ask(page, "I am stuck, help me at length.");
  await expect(replies(page).last()).toContainText(LONG_HINT);
  await expect(replies(page).last().getByTestId("tutor-hint-level")).toHaveText(/^Hint · (nudge|strategy|step)$/);
  const r = smoothness(await frames());
  expect(r.taken).toEqual([]);
  expect(r.growing).toBeGreaterThan(30);
  expect(r.biggestStep).toBeLessThan(30);
  // Shown over about a second or two, not all at once and not dragging.
  expect(r.seconds).toBeGreaterThan(0.8);
  expect(r.seconds).toBeLessThan(4);
  expect(r.moved).toBeLessThan(1);
  expect(r.swap).toBeLessThan(1);
});

test("carries a reply on when the learner turns to a question and back before it has finished", async ({ page }) => {
  await openPractice(page, place.lesson);
  const s = ownQuick()[0];
  await uncover(page, s);
  await showTutorTab(page);
  const toLesson = panel(page).getByRole("button", { name: "Talk about the lesson instead" });
  if (await toLesson.count()) await toLesson.click();
  await expect(page.getByTestId("tutor-mode")).toHaveText("Ask about anything in this lesson.");
  const message = "Tell me about names and values at length.";
  await box(page).fill(message);
  await box(page).press("Enter");
  const streaming = panel(page).getByTestId("tutor-streaming");
  await expect(streaming).toContainText("name");

  // Mid-reply, the learner turns to a question, so the tutor goes with them...
  await backToLesson(page);
  await question(page, s).getByRole("button", { name: "Ask the tutor about this question" }).click();
  await expect(page.getByTestId("tutor-mode")).toHaveText(/^Question \d+ of \d+\. /);
  await expect(streaming).toHaveCount(0);
  // ...and back: the reply is still coming, where it was, and finishes there.
  await panel(page).getByRole("button", { name: "Talk about the lesson instead" }).click();
  await expect(streaming).toHaveCount(1);
  await expect(panel(page).getByRole("button", { name: "Ask" })).toBeDisabled();
  await expect(panel(page).getByRole("status")).toHaveText("The tutor replied.", { timeout: 20_000 });
  await expect(replies(page).last()).toContainText("predict the last line before you run it.");
  const asked = panel(page).locator('[data-role="learner"]').filter({ hasText: message });
  await expect(asked).toHaveCount(1);

  // Kept once, as it was asked.
  await page.reload();
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).getByText("Loading the conversation…")).toHaveCount(0);
  await expect(asked).toHaveCount(1);
  await expect(replies(page).last()).toContainText("predict the last line before you run it.");
});

test("passes axe with the tutor open", async ({ page }) => {
  await openLesson(page);
  await showTutorTab(page);
  await ask(page, "Tell me about $x^2$ and `print(x)`.");
  const axe = await new AxeBuilder({ page })
    .include('[data-testid="tutor-panel"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual(
    [],
  );
});

test("Settings shows what the tutor has spent, with no cap", async ({ page }) => {
  await page.goto("/settings#ai-spending");
  const spending = page.getByRole("region", { name: "AI spending" });
  await expect(spending).toContainText(/USD \d+\.\d\d this month\. There is no cap\./);
  await expect(spending.getByText("No cap", { exact: true })).toBeVisible();
});

test("answers only this site's signed-in pages", async ({ playwright, baseURL }) => {
  // The test's own storage state would sign it in: start from nothing.
  const outsider = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
  const scope = { kind: "lesson", lessonId: place.lesson };
  const signedOut = await outsider.post("/api/tutor", { data: { scope, message: "hello" } });
  expect(signedOut.status()).toBe(401);
  await outsider.dispose();

  const owner = await playwright.request.newContext({ baseURL, storageState: OWNER_STATE });
  const foreign = await owner.post("/api/tutor", {
    data: { scope, message: "hello" },
    headers: { origin: "https://example.com" },
  });
  expect(foreign.status()).toBe(403);
  const unknown = await owner.post("/api/tutor", {
    data: { scope: { kind: "lesson", lessonId: "no-such-lesson" }, message: "hello" },
  });
  expect(unknown.status()).toBe(404);
  await owner.dispose();
});

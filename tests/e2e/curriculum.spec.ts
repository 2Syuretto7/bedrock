import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pathModules, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";

/**
 * The curriculum as the learner meets it: the Map lists every lesson module
 * by module, laid out as Axiom's, a lesson lists its ideas, and every written
 * lesson renders whole, in order,
 * with its maths typeset, its practice in place, a Try it whose answer opens
 * from the keyboard and Where this goes at the end, at every size, with no
 * accessibility violations. What a new learner meets is in
 * tests/e2e/fresh.spec.ts, and the content itself is checked in
 * tests/unit/content.test.ts.
 */

const WRITTEN = Object.keys(LESSONS);

test.describe("the curriculum", () => {
  test("an unknown lesson says it is not found", async ({ page }) => {
    await page.goto("/lessons/no-such-lesson");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
    await expect(page.getByTestId("top-bar")).toHaveCount(1);
    await expect(page.getByTestId("workbench")).toHaveCount(0);
  });

  test("the Map lists every lesson on the path in the order Learn teaches it, module by module, and no ideas", async ({
    page,
  }) => {
    await page.goto("/map");
    await expect(page.getByRole("main").getByText("Your progress", { exact: true })).toBeVisible();
    const map = page.getByTestId("map");
    await expect(map.getByTestId("map-totals")).toContainText(new RegExp(`^\\d+ of ${SEQUENCE.length} mastered`));
    await expect(map.getByTestId("map-totals")).toContainText(/\d+ modules?/);
    // Every lesson on the path, in the path's order, each opening the lesson; no ideas, as Arnav set.
    await expect(map.locator("[data-lesson]")).toHaveCount(SEQUENCE.length);
    expect(await map.locator("[data-lesson]").evaluateAll((links) => links.map((a) => a.dataset.lesson))).toEqual(
      SEQUENCE,
    );
    for (const id of SEQUENCE.slice(0, 3)) {
      await expect(map.locator(`[data-lesson="${id}"]`)).toHaveAttribute("href", `/lessons/${id}`);
      await expect(map.locator(`[data-lesson="${id}"]`)).toContainText(LESSONS[id].title);
    }
    await expect(map.locator("[data-concept]")).toHaveCount(0);
    // Each module's eyebrow counts its lessons, never its ideas.
    for (const eyebrow of await map.getByTestId("module-lessons").allTextContents()) {
      expect(eyebrow).toMatch(/^\d+ lessons?( · \d+ complete)?( · \d+ mastered)?$/);
    }
    // Only the path's modules with written lessons, in its order, each with what it covers.
    const written = pathModules().filter((entry) => entry.lessons.some((id) => Object.hasOwn(LESSONS, id)));
    await expect(map.locator("section[data-module]")).toHaveCount(written.length);
    expect(
      await map.locator("section[data-module]").evaluateAll((sections) => sections.map((s) => s.dataset.module)),
    ).toEqual(written.map((entry) => entry.id));
    for (const entry of written) {
      const section = map.locator(`section[data-module="${entry.id}"]`);
      await expect(section.getByRole("heading", { level: 2 })).toHaveText(entry.title);
      await expect(section).toContainText(entry.summary!);
    }
    await expect(map).not.toContainText("Still to come");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("a lesson lists its ideas under its title, each with where it stands, opening its own page", async ({
    page,
  }) => {
    const last = LESSONS[SEQUENCE.at(-1)!];
    await page.goto(`/lessons/${last.id}`);
    const ideas = page.getByTestId("lesson-ideas");
    await expect(ideas.getByRole("heading", { level: 2 })).toHaveText("Ideas in this lesson");
    expect(await ideas.locator("[data-concept]").evaluateAll((rows) => rows.map((a) => a.dataset.concept))).toEqual(
      last.teaches.map((idea) => idea.id),
    );
    for (const idea of last.teaches) {
      const row = ideas.locator(`[data-concept="${idea.id}"]`);
      await expect(row).toContainText(idea.title);
      await expect(row.locator("[data-part=status-label]")).toHaveText(
        /^(Locked|Next|Started|Learnt|Practised|Review due|Mastered)$/,
      );
    }
    await ideas.locator(`[data-concept="${last.teaches[0].id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/map/${last.teaches[0].id.replace(/\./g, "\\.")}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(last.teaches[0].title);
  });

  test("the old Graph address opens the Map", async ({ page }) => {
    await page.goto("/graph");
    await expect(page).toHaveURL(/\/map$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Map");
  });

  test("the old addresses open the new ones for good: /lab is /lessons and /kit is /design, as in Axiom", async ({
    page,
  }) => {
    const id = SEQUENCE[0];
    for (const [from, to] of [
      [`/lab/${id}`, `/lessons/${id}`],
      [`/lab/${id}?from=${SEQUENCE[1]}`, `/lessons/${id}?from=${SEQUENCE[1]}`],
      ["/lab", "/lessons"],
      ["/kit", "/design"],
    ]) {
      const response = await page.request.get(from, { maxRedirects: 0 });
      expect(response.status(), from).toBe(308);
      expect(response.headers().location, from).toBe(to);
    }
    await page.goto(`/lab/${id}`);
    await expect(page).toHaveURL(new RegExp(`/lessons/${id}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(LESSONS[id].title);
    await page.goto("/kit");
    await expect(page).toHaveURL(/\/design$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Design system");
  });

  test("an idea's page says what it builds on and what it opens the way to", async ({ page }) => {
    const first = LESSONS[SEQUENCE[0]];
    const idea = first.teaches.find((concept) => LESSONS[SEQUENCE[1]].requires.includes(concept.id))!;
    const opened = LESSONS[SEQUENCE[1]].teaches[0];
    await page.goto(`/map/${idea.id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(idea.title);
    const builds = page.getByRole("region", { name: "Builds on" });
    await expect(builds).toContainText("Nothing: this is where it starts.");
    const opens = page.getByRole("region", { name: "Opens the way to" });
    await expect(opens.getByRole("link", { name: opened.title, exact: true })).toHaveAttribute(
      "href",
      `/map/${opened.id}`,
    );
    await expect(page.getByRole("link", { name: "Open the lesson" })).toHaveAttribute("href", `/lessons/${first.id}`);

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(
      axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
    ).toEqual([]);

    // An idea whose lesson comes later on the path says so, and offers no lesson yet.
    const later = LESSONS[SEQUENCE.at(-1)!].teaches[0];
    await page.goto(`/map/${later.id}`);
    await expect(page.getByRole("main")).toContainText("Comes later on the path");
    await expect(page.getByRole("link", { name: "Open the lesson" })).toHaveCount(0);
  });

  test("an idea's page shows its links of every kind under Connections, with their notes, as Axiom's does", async ({
    page,
  }) => {
    const WORDS = {
      formalises: ["Makes exact", "Is made exact in"],
      applies: ["Puts to use", "Is put to use in"],
      contrasts: ["Contrasts with", "Contrasts with"],
    } as const;
    const title = (idea: string) =>
      Object.values(LESSONS)
        .flatMap((lesson) => lesson.teaches)
        .find((concept) => concept.id === idea)!.title;
    // Each link shows at both its ends. Every idea's page is opened once, and
    // every link it should show is looked for there, so the test keeps pace
    // as the curriculum grows.
    const shown = new Map<string, { there: string; words: string; note?: string }[]>();
    for (const link of SEQUENCE.flatMap((id) => LESSONS[id].links ?? [])) {
      for (const [here, there, words] of [
        [link.to, link.from, WORDS[link.type][0]],
        [link.from, link.to, WORDS[link.type][1]],
      ] as const) {
        shown.set(here, [...(shown.get(here) ?? []), { there, words, note: link.note }]);
      }
    }
    // About a second for each page, however many the curriculum has.
    test.setTimeout(Math.max(30_000, shown.size * 1_000));
    for (const [here, expected] of shown) {
      await page.goto(`/map/${here}`);
      const connections = page.getByRole("region", { name: "Connections" });
      for (const { there, words, note } of expected) {
        const item = connections.getByRole("listitem").filter({ hasText: `${words} ${title(there)}` });
        await expect(item).toHaveCount(1);
        await expect(item.getByRole("link", { name: title(there), exact: true })).toHaveAttribute(
          "href",
          `/map/${there}`,
        );
        if (note) await expect(item).toContainText(note);
      }
    }
  });

  test("an unknown idea says it is not found", async ({ page }) => {
    await page.goto("/map/no.such-idea");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
    await expect(page.getByTestId("top-bar")).toHaveCount(1);
  });

  test("a theorem is stated, then proved, and its proof ends with the mark a reader hears as the end", async ({
    page,
  }) => {
    await page.goto("/lessons/num-laws");
    const region = page.getByRole("region", { name: "Lesson", exact: true });
    const label = (text: string) => region.locator("section.lesson-frame > [data-part=block-label]", { hasText: text });
    await expect(label("Principle").first()).toContainText("The laws of arithmetic");
    const theorem = label("Theorem").first().locator("xpath=..");
    await expect(theorem).toContainText("Zero times anything");
    const proof = theorem.locator("xpath=following-sibling::*[1]");
    await expect(proof.locator("> [data-part=block-label]")).toHaveText("Proof");
    await expect(proof.locator("[data-part=proof-end]")).toHaveText("∎End of proof");
    await expect(proof.locator("[data-part=proof-end] [aria-hidden=true]")).toHaveText("∎");
  });

  for (const id of WRITTEN) {
    test(`${id} renders whole, in order, and passes axe`, async ({ page }) => {
      const lesson = LESSONS[id];
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/lessons/${id}`);
      await expect(page.getByTestId("workbench")).toHaveAttribute("data-layout", /phone|tablet|desktop/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(lesson.title);

      const region = page.getByRole("region", { name: "Lesson", exact: true });
      // A lesson in the sequence has practice: questions among its parts, or the way to start them.
      // Other tests practise in some lessons, so either may show.
      const practice = region.locator('[data-question], [data-testid="start-questions"]');
      if (SEQUENCE.includes(id)) await expect(practice.first()).toBeVisible();
      else await expect(practice).toHaveCount(0);
      await expect(region.locator("[data-try]")).toHaveCount(lesson.tries?.length ?? 0);
      await expect(page.locator(".katex-error")).toHaveCount(0);

      // A Try it keeps its answer folded away, as in Axiom, until the learner asks, from the keyboard too.
      const tryIt = region.locator("section:has([data-part=answer])").first();
      await expect(tryIt).toBeVisible();
      const summary = tryIt.locator("[data-part=answer] > summary");
      const answer = tryIt.locator("[data-part=answer] > summary + div");
      await expect(summary).toHaveAccessibleName("Show answer");
      await expect(answer).toBeHidden();
      await summary.focus();
      await page.keyboard.press("Enter");
      await expect(answer).toBeVisible();
      await expect(summary).toHaveAccessibleName("Hide answer");
      // Where this goes closes the lesson: nothing of the lesson's own comes after it.
      await expect(region.locator(".lesson-body > :last-child")).toContainText("Where this goes");

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      // With an answer showing, so axe reads it too.
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(
        axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
      ).toEqual([]);

      // Every lesson has a visual of its own, and each it has answers the keyboard.
      const visuals = region.locator("[data-interactive]");
      expect(await visuals.count()).toBeGreaterThan(0);
      for (const visual of await visuals.all()) {
        await visual.scrollIntoViewIfNeeded();
        await expect(visual).toBeVisible();
        const before = await visual.innerText();
        const slider = visual.locator('input[type="range"]').first();
        if (await slider.count()) {
          const [value, max] = await slider.evaluate((input: HTMLInputElement) => [input.value, input.max]);
          await slider.focus();
          await page.keyboard.press(value === max ? "ArrowLeft" : "ArrowRight");
        } else {
          const button = visual.locator(
            'button[aria-pressed="false"], button:not([aria-pressed]):not([aria-disabled="true"])',
          );
          await button.first().focus();
          await page.keyboard.press("Enter");
        }
        await expect.poll(() => visual.innerText()).not.toBe(before);
      }
      const after = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(after).toBeLessThanOrEqual(0);
    });
  }
});

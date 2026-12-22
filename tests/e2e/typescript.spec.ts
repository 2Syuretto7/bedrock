import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { LESSONS } from "@/content/lessons";
import { routePyodidePackages } from "./support/pyodide-packages";
import { laneFor, question, startQuestions, type Served } from "./support/practice";
import { doubledRules } from "./support/rules";

/**
 * The networking lessons' programs in a real browser. TypeScript runs in
 * the editor as Python does: the lesson's code prints, an error of types
 * stops it before it runs and is shown at its line, Stop ends an endless
 * loop, and a code question is marked by its tests. The server lessons run
 * a FastAPI app with its own test client, whose packages Pyodide fetches
 * from its CDN the first time, as in production.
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

test.describe("TypeScript in the editor", () => {
  test("runs the lesson's program, and one of the learner's own, without loading Python", async ({ page }, info) => {
    const lesson = laneFor("typescript", info);
    const python: string[] = [];
    page.on("request", (request) => {
      if (/\/pyodide\//.test(request.url())) python.push(request.url());
    });
    await open(page, lesson);
    await expect(page.getByTestId("editor-label")).toContainText(LESSONS[lesson].tries![0].fileName);
    await run(page).click();
    await expect(consoleLog(page)).toContainText(/Finished in/, { timeout: 20_000 });
    await setCode(
      page,
      "const total: number = [1, 2, 3].reduce((a, b) => a + b, 0);\nconsole.log({ total }, [null]);\n",
    );
    await run(page).click();
    await expect(consoleLog(page)).toContainText("{ total: 6 } [ null ]");
    expect(python).toEqual([]);
    expect(await fits(page)).toBe(true);
  });

  test("shows an error of types at its line, and does not run the program", async ({ page }, info) => {
    await open(page, laneFor("typescript", info));
    await setCode(page, 'console.log("before");\nconst count: number = "three";\nconsole.log(count);\n');
    await run(page).click();
    await page.getByRole("tab", { name: /Errors/ }).click();
    const errors = page.getByRole("tabpanel", { name: /Errors/ });
    await expect(errors).toContainText("Type 'string' is not assignable to type 'number'.", { timeout: 20_000 });
    await expect(errors).toContainText(/line 2/i);
    await page.getByRole("tab", { name: /Console/ }).click();
    await expect(consoleLog(page)).not.toContainText("before");
    expect(await doubledRules(page)).toEqual([]);
    expect(await fits(page)).toBe(true);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test("Stop ends an endless loop, and the next program runs", async ({ page }, info) => {
    await open(page, laneFor("typescript", info));
    await setCode(page, "let n = 0;\nwhile (true) n += 1;\n");
    await run(page).click();
    await page.getByRole("button", { name: "Stop", exact: true }).click();
    await expect(run(page)).toBeVisible({ timeout: 5_000 });
    await setCode(page, 'console.log("still here");\n');
    await run(page).click();
    await expect(consoleLog(page)).toContainText("still here", { timeout: 20_000 });
  });

  test("a code question is marked by its tests, wrong and then right", async ({ page }, info) => {
    const lesson = laneFor("typescript", info);
    const served = await startQuestions(page, lesson, (own) => own.some((s) => s.item.question.kind === "code"));
    const s = served.find((one) => one.slot !== null && one.item.question.kind === "code")!;
    await expect(page.getByTestId("workbench")).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
    await question(page, s)
      .getByRole("button", { name: isPhone(info) ? "Write the code here" : "Open in the editor" })
      .click();
    await expect(page.getByTestId("editor-label")).toContainText(task(s).fileName);
    const results = page.getByRole("region", { name: "Test results" });
    const count = task(s).tests.match(/^test\(/gm)!.length;

    // The starter code is there, and does not pass yet: its tests fail, or TypeScript refuses it before they run.
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(page.getByRole("tabpanel", { name: /^Tests/ })).toContainText(
      /\d+ of \d+ tests passed|Your code stopped before the tests could run/,
      { timeout: 20_000 },
    );
    await expect(question(page, s)).not.toHaveAttribute("data-done", "true");

    await setCode(page, s.item.solution!);
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(results).toContainText(`All ${count} tests passed`, { timeout: 20_000 });
    await expect(question(page, s)).toHaveAttribute("data-done", "true");
    expect(await fits(page)).toBe(true);
  });
});

test.describe("a server in the editor", () => {
  test("a FastAPI app answers its test client, over HTTP and over a WebSocket", async ({ page }) => {
    test.setTimeout(150_000);
    await routePyodidePackages(page);
    await open(page, "net-server");
    await run(page).click();
    // Asha's change goes through, and Ravi's, made to an older version, does not.
    await expect(consoleLog(page)).toContainText("412", { timeout: 120_000 });
    await expect(consoleLog(page)).toContainText("{'text': 'hello from Asha'}");
    expect(await fits(page)).toBe(true);

    // The packages are there now, so a second program starts at once.
    await setCode(
      page,
      [
        "from fastapi import FastAPI, WebSocket",
        "from fastapi.testclient import TestClient",
        "app = FastAPI()",
        '@app.websocket("/echo")',
        "async def echo(socket: WebSocket):",
        "await socket.accept()",
        "async for text in socket.iter_text():",
        "await socket.send_text(text.upper())",
      ]
        .map((line, i) => (i === 7 ? `        ${line}` : i >= 5 ? `    ${line}` : line))
        .concat([
          "",
          'with TestClient(app).websocket_connect("/echo") as line:',
          '    line.send_text("over a socket")',
          "    print(line.receive_text())",
          "",
        ])
        .join("\n"),
    );
    await run(page).click();
    await expect(consoleLog(page)).toContainText("OVER A SOCKET", { timeout: 30_000 });
  });

  test("a question that writes a server is marked by its tests", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "One lesson's set, and the same server at every size: checked once.");
    test.setTimeout(150_000);
    await routePyodidePackages(page);
    const writesServer = (s: Served) =>
      s.slot !== null && s.item.question.kind === "code" && s.item.solution!.includes("fastapi");
    const served = await startQuestions(page, "net-server", (own) => own.some(writesServer));
    const s = served.find(writesServer)!;
    await expect(page.getByTestId("workbench")).toHaveAttribute("data-runtime", "ready", { timeout: 45_000 });
    await question(page, s).getByRole("button", { name: "Open in the editor" }).click();
    await setCode(page, s.item.solution!);
    await page.getByRole("button", { name: "Run tests" }).click();
    const count = task(s).tests.match(/^def test_/gm)!.length;
    await expect(page.getByRole("region", { name: "Test results" })).toContainText(`All ${count} tests passed`, {
      timeout: 120_000,
    });
    await expect(question(page, s)).toHaveAttribute("data-done", "true");
  });
});

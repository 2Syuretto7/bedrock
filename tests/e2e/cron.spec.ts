import { expect, test } from "@playwright/test";

/**
 * The nightly variant job's door, as in Axiom: shut without the scheduler's
 * secret, and with it, a dry run reports what the night would do and sends
 * nothing. Checked once, from the laptop project, without the learner's
 * session: the secret is the only way in.
 */
const PATH = "/api/cron/variants";
const secret = process.env.CRON_SECRET;

test.describe("the nightly variant job", () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "desktop", "One server: checked once.");
  });

  test("is shut to anyone without the scheduler's secret", async ({ playwright, baseURL }) => {
    const api = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    expect((await api.get(`${PATH}?dry=1`)).status()).toBe(401);
    const wrong = await api.get(`${PATH}?dry=1`, {
      headers: { authorization: "Bearer not-the-secret-not-the-secret" },
    });
    expect(wrong.status()).toBe(401);
    await api.dispose();
  });

  test("reports a dry run and sends nothing", async ({ playwright, baseURL }) => {
    test.skip(!secret, "The server's CRON_SECRET was not given to the tests.");
    const api = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    const res = await api.get(`${PATH}?dry=1`, { headers: { authorization: `Bearer ${secret}` } });
    expect(res.status()).toBe(200);
    const report = await res.json();
    expect(report).toMatchObject({
      dryRun: true,
      collected: [],
      sent: { verify: { batchId: null }, generate: { batchId: null } },
    });
    expect(Array.isArray(report.demand)).toBe(true);
    await api.dispose();
  });
});

test.describe("the preview database sweep", () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "desktop", "One server: checked once.");
  });

  test("is shut to anyone without a GitHub Actions token from Bedrock's own workflow", async ({
    playwright,
    baseURL,
  }) => {
    const api = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    const body = { open: [], closed: ["claude/anything"] };
    expect((await api.post("/api/cron/previews?dry=1", { data: body })).status()).toBe(401);
    const wrong = await api.post("/api/cron/previews?dry=1", {
      data: body,
      headers: { authorization: "Bearer not-a-token" },
    });
    expect(wrong.status()).toBe(401);
    await api.dispose();
  });
});

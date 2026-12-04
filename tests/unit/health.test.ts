import { describe, expect, it } from "vitest";
import { buildHealthReport, configPresence, probeWithin, REQUIRED_CONFIG } from "@/lib/health";

const fullEnv = Object.fromEntries(
  Object.values(REQUIRED_CONFIG)
    .flat()
    .map((name) => [name, "present"]),
);

function without(env: Record<string, string>, name: string) {
  return Object.fromEntries(Object.entries(env).filter(([key]) => key !== name));
}

describe("configPresence", () => {
  it("reports every group present when all variables are set", () => {
    const presence = configPresence(fullEnv);
    expect(Object.values(presence).every(Boolean)).toBe(true);
  });

  it("treats blank values as missing", () => {
    const presence = configPresence({ ...fullEnv, ANTHROPIC_API_KEY: "  " });
    expect(presence.anthropic).toBe(false);
    expect(presence.database).toBe(true);
  });

  it("needs every variable in a group", () => {
    expect(configPresence(without(fullEnv, "MODAL_TOKEN_SECRET")).modal).toBe(false);
  });
});

describe("probeWithin", () => {
  it("returns true when the probe resolves in time", async () => {
    await expect(probeWithin(async () => 1, 100)).resolves.toBe(true);
  });

  it("returns false when the probe rejects", async () => {
    await expect(
      probeWithin(async () => {
        throw new Error("connection refused");
      }, 100),
    ).resolves.toBe(false);
  });

  it("returns false when the probe is too slow", async () => {
    const slow = () => new Promise((resolve) => setTimeout(resolve, 200));
    await expect(probeWithin(slow, 20)).resolves.toBe(false);
  });
});

describe("buildHealthReport", () => {
  it("is healthy when config is present and the database answers", async () => {
    const report = await buildHealthReport({
      env: { ...fullEnv, VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_SHA: "abcdef1234567890" },
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => true,
      probeHashing: async () => true,
      probeAi: async () => true,
    });
    expect(report).toEqual({
      ok: true,
      database: true,
      schema: true,
      hashing: true,
      ai: true,
      config: { database: true, anthropic: true, modal: true, auth: true, cron: true },
      environment: "preview",
      commit: "abcdef123456",
    });
  });

  it("skips the database probe when DATABASE_URL is missing", async () => {
    let probed = false;
    const report = await buildHealthReport({
      env: without(fullEnv, "DATABASE_URL"),
      probeDatabase: async () => {
        probed = true;
      },
      probeSchema: async () => {
        probed = true;
      },
      probeHashing: async () => true,
      probeAi: async () => true,
    });
    expect(probed).toBe(false);
    expect(report.ok).toBe(false);
    expect(report.database).toBe(false);
  });

  it("never leaks probe errors or values into the report", async () => {
    const report = await buildHealthReport({
      env: { ...fullEnv, DATABASE_URL: "postgres://user:secret@host/db" }, // secret-check: made up
      probeDatabase: async () => {
        throw new Error("password authentication failed for secret");
      },
      probeSchema: async () => true,
      probeHashing: async () => true,
      probeAi: async () => true,
    });
    const text = JSON.stringify(report);
    expect(text).not.toContain("secret");
    expect(text).not.toContain("present");
    expect(report.ok).toBe(false);
  });

  it("is unhealthy while the schema is behind this build", async () => {
    const report = await buildHealthReport({
      env: fullEnv,
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => {
        throw new Error("behind");
      },
      probeHashing: async () => true,
      probeAi: async () => true,
    });
    expect(report.database).toBe(true);
    expect(report.schema).toBe(false);
    expect(report.ok).toBe(false);
  });

  it("is unhealthy when passphrase hashing does not work here", async () => {
    const report = await buildHealthReport({
      env: fullEnv,
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => true,
      probeHashing: async () => {
        throw new Error("native module missing");
      },
      probeAi: async () => true,
    });
    expect(report.hashing).toBe(false);
    expect(report.ok).toBe(false);
  });

  it("is unhealthy when the tutor's key does not work", async () => {
    const report = await buildHealthReport({
      env: fullEnv,
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => true,
      probeHashing: async () => true,
      probeAi: async () => {
        throw new Error("401 invalid x-api-key");
      },
    });
    expect(report.ai).toBe(false);
    expect(report.ok).toBe(false);
    expect(JSON.stringify(report)).not.toContain("x-api-key");
  });

  it("skips the AI probe when the key is missing", async () => {
    let probed = false;
    const report = await buildHealthReport({
      env: without(fullEnv, "ANTHROPIC_API_KEY"),
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => true,
      probeHashing: async () => true,
      probeAi: async () => {
        probed = true;
      },
    });
    expect(probed).toBe(false);
    expect(report.ai).toBe(false);
    expect(report.ok).toBe(false);
  });
});

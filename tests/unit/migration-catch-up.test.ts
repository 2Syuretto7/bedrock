import { describe, expect, it } from "vitest";
import { planCatchUp } from "@/db/catch-up.mjs";

/**
 * A preview's database branch outlives its migrations' numbering: it can
 * record this branch's migration before another branch's merges first.
 */

const AUTH = { hash: "auth", when: 100 };
const ATTEMPTS = { hash: "attempts", when: 200 };
const TUTOR = { hash: "tutor", when: 300 };
/** This branch's migration, generated at 400, renumbered after main's at 500. */
const REVIEW = { hash: "review", when: 500 };

const row = (id: number, hash: string, createdAt: number) => ({ id, hash, createdAt });

describe("planCatchUp", () => {
  it("re-dates a renumbered migration and applies the one main gained before it", () => {
    const plan = planCatchUp(
      [AUTH, ATTEMPTS, TUTOR, REVIEW],
      [row(1, "auth", 100), row(2, "attempts", 200), row(3, "review", 400)],
    );
    expect(plan).toEqual({ redate: [{ id: 3, to: 500 }], apply: [2] });
  });

  it("leaves a branch made from production to Drizzle", () => {
    const plan = planCatchUp(
      [AUTH, ATTEMPTS, TUTOR, REVIEW],
      [row(1, "auth", 100), row(2, "attempts", 200), row(3, "tutor", 300)],
    );
    expect(plan).toEqual({ redate: [], apply: [] });
  });

  it("does nothing for an empty database or one already in line", () => {
    expect(planCatchUp([AUTH, ATTEMPTS], [])).toEqual({ redate: [], apply: [] });
    const all = [AUTH, ATTEMPTS, TUTOR, REVIEW].map((m, i) => row(i + 1, m.hash, m.when));
    expect(planCatchUp([AUTH, ATTEMPTS, TUTOR, REVIEW], all)).toEqual({ redate: [], apply: [] });
  });

  it("never applies a migration recorded under its time, even if its file has changed since", () => {
    const plan = planCatchUp([AUTH, ATTEMPTS], [row(1, "auth-before-an-edit", 100), row(2, "attempts", 200)]);
    expect(plan).toEqual({ redate: [], apply: [] });
  });

  it("applies only what is older than the newest recorded migration, in journal order", () => {
    const plan = planCatchUp([AUTH, ATTEMPTS, TUTOR, REVIEW], [row(1, "auth", 100), row(2, "review", 400)]);
    expect(plan).toEqual({ redate: [{ id: 2, to: 500 }], apply: [1, 2] });
  });
});

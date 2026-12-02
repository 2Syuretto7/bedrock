/**
 * Brings a long-lived database branch's migration history in line with the
 * journal, before Drizzle migrates it. Never used on production.
 *
 * Drizzle runs only migrations newer than the newest one a database has
 * recorded. A preview's database branch lives as long as its Git branch, so
 * it can record a branch's migration before another branch's migration
 * merges into main first. Catching up with main then renumbers the branch's
 * migration to come after main's, with a later time, and Drizzle would both
 * skip main's migration and run the branch's one a second time.
 *
 * So: a migration whose SQL the database already recorded (same hash) under
 * another time is re-dated to its journal time, and a migration the database
 * never recorded (neither its hash nor its time), older than the newest one
 * it did, is applied. Drizzle then runs whatever is newer, as usual.
 *
 * Plain JavaScript so that the build script can run it with Node directly.
 */

/**
 * @typedef {object} JournalMigration
 * @property {string} hash SHA-256 of the migration's SQL, as Drizzle records it.
 * @property {number} when The journal time, which Drizzle records as created_at.
 */

/**
 * @typedef {object} RecordedMigration
 * @property {number} id The row in drizzle.__drizzle_migrations.
 * @property {string} hash
 * @property {number} createdAt
 */

/**
 * @typedef {object} CatchUpPlan
 * @property {{ id: number; to: number }[]} redate Rows to move to their journal time.
 * @property {number[]} apply Journal positions to apply, in journal order.
 */

/**
 * @param {JournalMigration[]} journal In journal order.
 * @param {RecordedMigration[]} recorded What the database has applied.
 * @returns {CatchUpPlan}
 */
export function planCatchUp(journal, recorded) {
  /** @type {CatchUpPlan} */
  const plan = { redate: [], apply: [] };
  if (recorded.length === 0) return plan;

  const times = new Set(recorded.map((row) => row.createdAt));
  const byHash = new Map(recorded.map((row) => [row.hash, row]));

  for (const migration of journal) {
    if (times.has(migration.when)) continue;
    const row = byHash.get(migration.hash);
    if (row && !journal.some((other) => other.when === row.createdAt)) {
      plan.redate.push({ id: row.id, to: migration.when });
      times.delete(row.createdAt);
      times.add(migration.when);
    }
  }

  const newest = Math.max(...times);
  journal.forEach((migration, index) => {
    if (migration.when < newest && !times.has(migration.when) && !byHash.has(migration.hash)) plan.apply.push(index);
  });
  return plan;
}

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import type { AppDb } from "@/lib/learn/store";

/** A fresh, fully migrated in-memory Postgres for one test file, with Bedrock's one account. */
export async function freshDatabase(): Promise<{ db: AppDb; close: () => Promise<void> }> {
  const client = new PGlite();
  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: "db/migrations" });
  await db.insert(schema.users).values({ passphraseHash: "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA" });
  return { db: db as unknown as AppDb, close: () => client.close() };
}

import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

/**
 * Pyodide fetches packages such as pytest from its CDN when a program
 * first needs them, as it does in production, and CI lets it. Where the
 * CDN is out of reach, E2E_PYODIDE_WHEELS names a folder of wheels, such as
 * pytest and its dependencies downloaded from PyPI: the lock file Bedrock
 * serves is rewritten to name those wheels, with their hashes, and to
 * depend only on what the folder holds, and requests for them are answered
 * from the folder. Unset, nothing is changed.
 */
export async function routePyodidePackages(page: Page) {
  const folder = process.env.E2E_PYODIDE_WHEELS;
  if (!folder) return;
  const root = join(process.cwd(), "node_modules", "pyodide");
  const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string };
  const lock = JSON.parse(readFileSync(join(root, "pyodide-lock.json"), "utf8")) as {
    packages: Record<string, { file_name: string; sha256: string; depends: string[] }>;
  };
  const wheels = readdirSync(folder).filter((file) => file.endsWith(".whl"));
  const local = new Map(wheels.map((file) => [file.split("-")[0].toLowerCase().replace(/_/g, "-"), file]));
  for (const [name, file] of local) {
    const entry = lock.packages[name];
    if (!entry) continue;
    entry.file_name = file;
    entry.sha256 = createHash("sha256")
      .update(readFileSync(join(folder, file)))
      .digest("hex");
    entry.depends = entry.depends.filter((d) => local.has(d));
  }
  const context = page.context();
  await context.route(`**/pyodide/v${version}/pyodide-lock.json`, (route) =>
    route.fulfill({ json: lock, headers: { "cross-origin-resource-policy": "same-origin" } }),
  );
  await context.route(`https://cdn.jsdelivr.net/pyodide/v${version}/full/**`, (route) => {
    const file = new URL(route.request().url()).pathname.split("/").pop() ?? "";
    if (!wheels.includes(file)) return route.abort();
    return route.fulfill({
      body: readFileSync(join(folder, file)),
      headers: {
        "content-type": "application/octet-stream",
        "access-control-allow-origin": "*",
        "cross-origin-resource-policy": "cross-origin",
      },
    });
  });
}

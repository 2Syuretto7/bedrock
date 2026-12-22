/**
 * How GitHub looks for a cache, for the lesson on fast CI: the key on the
 * run's own branch, then the prefixes there, then all of it again on main.
 * tests/unit/viz-ops.test.ts compares every search with a second model of
 * the documented rules.
 */

export type Saved = { key: string; branch: string };

/** What is saved, from the oldest to the newest. */
export const SAVED: Saved[] = [
  { key: "uv-linux-3.13-a1f", branch: "main" },
  { key: "uv-linux-3.14-a1f", branch: "main" },
  { key: "uv-linux-3.14-c07", branch: "faster" },
  { key: "uv-linux-3.14-b52", branch: "main" },
];

export const BRANCHES = ["main", "faster", "plots"] as const;
export type Branch = (typeof BRANCHES)[number];
export const PYTHONS = ["3.13", "3.14", "3.15"] as const;
export const LOCKS = ["a1f", "b52", "c07", "d90"] as const;
export const RESTORES = {
  none: [],
  "same Python": ["uv-linux-{python}-"],
  "any Python": ["uv-linux-{python}-", "uv-linux-"],
} as const;
export type Restore = keyof typeof RESTORES;
export const RESTORE_NAMES = Object.keys(RESTORES) as Restore[];

export const keyOf = (python: string, lock: string) => `uv-linux-${python}-${lock}`;
export const restoreKeys = (restore: Restore, python: string) =>
  RESTORES[restore].map((k) => k.replace("{python}", python));

/** One look: on which branch, for what, and the cache it found. */
export type Look = { branch: string; wanted: string; whole: boolean; found: string | null };

/** Every look a run takes, the last of which found something, or none did. */
export function search(branch: Branch, key: string, restore: string[]): Look[] {
  const looks: Look[] = [];
  for (const place of new Set<string>([branch, "main"])) {
    const here = SAVED.filter((s) => s.branch === place)
      .map((s) => s.key)
      .reverse();
    const wants = [{ wanted: key, whole: true }, ...restore.map((wanted) => ({ wanted, whole: false }))];
    for (const { wanted, whole } of wants) {
      const found = here.find((k) => (whole ? k === wanted : k.startsWith(wanted))) ?? null;
      looks.push({ branch: place, wanted, whole, found });
      if (found) return looks;
    }
  }
  return looks;
}

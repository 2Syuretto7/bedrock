"use client";

/**
 * Loads the typesetter (./typeset-engine.ts) once, when the tutor first
 * opens on a page. It is about a hundred kilobytes of Markdown and KaTeX,
 * so a page whose tutor stays closed never downloads it.
 */
export type Typesetter = typeof import("./typeset-engine");

let ready: Typesetter | null = null;
let loading: Promise<Typesetter | null> | null = null;
let failed = false;

export function loadTypesetter(): Promise<Typesetter | null> {
  loading ??= import("./typeset-engine").then(
    (engine) => (ready = engine),
    () => {
      // Offline, or a deployment changed under the page: the server's typeset reply still comes.
      failed = true;
      loading = null;
      return null;
    },
  );
  return loading;
}

/** The typesetter, once loaded. */
export const typesetter = (): Typesetter | null => ready;

/** Whether the last attempt to load it failed. */
export const typesetterFailed = (): boolean => failed;

"use client";

import { useSyncExternalStore } from "react";

const subscribeNever = () => () => {};

/** True on a Mac, iPhone or iPad, where shortcuts use Cmd rather than Ctrl. False while server rendering. */
export function useIsApple() {
  return useSyncExternalStore(
    subscribeNever,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );
}

"use client";

import { useLayoutEffect } from "react";
import { setPractice, type PracticeState } from "./practice-store";

/** Hands the practice the server read to the page, each time it is read again. */
export function PracticeData({ value }: { value: PracticeState }) {
  useLayoutEffect(() => {
    setPractice(value);
  }, [value]);
  useLayoutEffect(() => () => setPractice(null), []);
  return null;
}

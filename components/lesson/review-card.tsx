"use client";

import { useState, type ReactNode } from "react";
import { markReview } from "@/app/(lesson)/lab/review-actions";
import type { ReviewView } from "@/engine/review/types";
import type { DoneRecord } from "./progress";
import { QuickQuestion } from "./question";

/**
 * One review question at the top of a lesson. It is marked on the server
 * like any other question; once right, it stays right, because the server
 * keeps the answer and shows it again on reload.
 */
export function ReviewCard({
  view,
  number,
  total,
  children,
}: {
  view: Omit<ReviewView, "prompt">;
  number: number;
  total: number;
  /** The prompt, typeset on the server. */
  children: ReactNode;
}) {
  const [done, setDone] = useState<DoneRecord | null>(view.solved);
  return (
    <QuickQuestion
      id={`review-${view.id}`}
      spec={view.question}
      number={number}
      total={total}
      heading={`Review ${number} of ${total}`}
      review
      hints={view.hints}
      done={done}
      mark={(answer, shown) => markReview(view.id, answer, shown)}
      onSolved={setDone}
    >
      {children}
    </QuickQuestion>
  );
}

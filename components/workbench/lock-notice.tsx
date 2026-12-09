"use client";

import { LockIcon } from "@/components/ui/icons";
import type { EditorLock } from "@/lib/client/editor-lock";

/**
 * Why the editor is locked, and the way back to the question that locked
 * it: a timed question is answered by reading its code, not running it.
 * It sits at the foot of the code, inside the editor's own height, so the
 * code never moves when a question is started or answered.
 */
export function LockNotice({ lock }: { lock: EditorLock }) {
  // "Question 3 of 9" reads as question 3 here.
  const name = lock.label?.replace(/ of \d+$/, "").toLowerCase();
  return (
    <p
      role="status"
      data-testid="editor-lock"
      className="flex shrink-0 items-start gap-2 border-t border-hairline bg-canvas px-3 py-2.5 text-small text-ink-secondary"
    >
      <LockIcon size={14} className="mt-0.5 shrink-0 text-ink-faint" />
      <span>
        {name ? (
          <>
            Locked while {name} is timed. It opens once you answer.{" "}
            <a href={`#question-${lock.questionId}`} className="text-link underline underline-offset-4">
              Go to {name}
            </a>
          </>
        ) : (
          "Locked while a timed question is open in another tab. It opens once you answer."
        )}
      </span>
    </p>
  );
}

"use client";

import { LockIcon } from "@/components/ui/icons";
import type { EditorLock } from "@/lib/client/editor-lock";

/**
 * Why the editor is locked, and the way back to the question that locked
 * it: a timed question is answered by reading its code, not running it.
 */
export function LockNotice({ lock }: { lock: EditorLock }) {
  return (
    <p
      role="status"
      data-testid="editor-lock"
      className="flex shrink-0 items-start gap-2 border-b border-hairline bg-canvas px-3 py-2.5 text-small text-ink-secondary"
    >
      <LockIcon size={14} className="mt-0.5 shrink-0 text-ink-faint" />
      <span>
        {lock.label ? (
          <>
            Locked while {lock.label.toLowerCase()} is timed. It opens once you answer.{" "}
            <a href={`#question-${lock.questionId}`} className="text-link underline underline-offset-4">
              Go to {lock.label.toLowerCase()}
            </a>
          </>
        ) : (
          "Locked while a timed question is open in another tab. It opens once you answer."
        )}
      </span>
    </p>
  );
}

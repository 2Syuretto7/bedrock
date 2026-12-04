"use client";

import type { PointerEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { useWorkbench } from "@/components/workbench/workbench";
import { CodeBlock } from "./code-block";
import { useTryIt } from "./lesson-context";

/**
 * A click in the block turns the editor to it; a touch that starts a scroll
 * must not. Controls act for themselves: a button that vanishes between
 * press and release would lose its click.
 */
export function turnEditorOnClick(id: string, phone: boolean, activate: (id: string) => void) {
  return (event: PointerEvent) => {
    if (phone || event.pointerType !== "mouse") return;
    if ((event.target as Element).closest("button, a, summary, input, textarea, select")) return;
    activate(id);
  };
}

/** Where the editor is for this block: beside the lesson, here on a phone, or a button to bring it. */
export function EditorSlot({
  id,
  phone,
  active,
  activate,
  inlineWork,
  phoneLabel,
}: {
  id: string;
  phone: boolean;
  active: boolean;
  activate: (id: string, focus?: boolean) => void;
  inlineWork: ReactNode;
  phoneLabel: string;
}) {
  if (phone) {
    return active ? (
      inlineWork
    ) : (
      <div>
        <Button variant="secondary" onClick={() => activate(id, true)}>
          {phoneLabel}
        </Button>
      </div>
    );
  }
  return active ? (
    <p data-testid="in-editor" className="flex items-center gap-2 text-small text-ink-secondary">
      <ArrowRightIcon size={16} className="shrink-0" />
      In the editor beside the lesson
    </p>
  ) : (
    <div>
      <Button variant="secondary" onClick={() => activate(id, true)}>
        Open in the editor
      </Button>
    </div>
  );
}

/**
 * Code to run and change, with nothing to mark: the lesson shows it, and
 * one press puts it in the editor. On phones the editor opens right here.
 */
export function TryIt({ id, children }: { id: string; /** What to try. */ children?: ReactNode }) {
  const spec = useTryIt(id);
  const { layout, activeId, activate, inlineWork } = useWorkbench();
  const phone = layout === "phone";
  const active = activeId === id;
  return (
    <section
      aria-label="Try it"
      data-try={id}
      className="lesson-frame flex flex-col gap-5"
      onPointerDownCapture={turnEditorOnClick(id, phone, activate)}
    >
      <p data-part="block-label" className="font-mono text-mono-label text-ink-faint uppercase">
        Try it
      </p>
      {children ? <div className="flex flex-col gap-3 text-body text-ink">{children}</div> : null}
      {phone && active ? null : <CodeBlock label={spec.fileName}>{spec.code}</CodeBlock>}
      <EditorSlot
        id={id}
        phone={phone}
        active={active}
        activate={activate}
        inlineWork={inlineWork}
        phoneLabel="Run it here"
      />
    </section>
  );
}

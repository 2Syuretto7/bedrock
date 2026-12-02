"use client";

import "katex/dist/katex.min.css";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { loadTutorThread } from "@/app/(lesson)/lab/tutor-actions";
import { Button } from "@/components/ui/button";
import { CODE_LIMIT, MESSAGE_LIMIT, type TutorEvent, type TutorScope } from "@/lib/tutor/events";
import { takeFocusRequest, useTutorOpen } from "./tutor-state";

type Line = {
  id: string;
  role: "learner" | "tutor";
  /** Typeset HTML once the message is saved; plain text while it streams. */
  html?: string;
  text?: string;
  hintLevel?: number | null;
};

class Refused extends Error {}

/** Reads the reply stream line by line. */
async function* events(body: ReadableStream<Uint8Array>): AsyncGenerator<TutorEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (line) yield JSON.parse(line) as TutorEvent;
    }
  }
}

/** Rendered on the server by renderMarkdown, which escapes raw HTML. */
function Html({ html }: { html: string }) {
  return (
    <div
      className={
        "[&_.katex-display]:overflow-x-auto [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 " +
        "[&_code]:font-mono [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-hairline [&_pre]:px-3 [&_pre]:py-2 [&_pre]:text-log " +
        "[&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
      }
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function Message({ line }: { line: Line }) {
  return (
    <li className="space-y-1.5 text-small" data-role={line.role} data-testid="tutor-message">
      <p className="font-mono text-mono-label text-ink-faint uppercase">{line.role === "learner" ? "You" : "Tutor"}</p>
      <div className={line.role === "learner" ? "text-ink-secondary" : "text-ink"}>
        {line.html !== undefined ? <Html html={line.html} /> : <p className="whitespace-pre-wrap">{line.text}</p>}
      </div>
      {line.hintLevel ? (
        <p className="font-mono text-mono-label text-ink-faint uppercase" data-testid="tutor-hint-level">
          Hint · level {line.hintLevel} of 3
        </p>
      ) : null}
    </li>
  );
}

/**
 * The tutor's conversation, shown in the Tutor tab. It behaves as Axiom's
 * tutor does: it talks freely about the lesson and about a solved question,
 * and before a question is solved every reply is a hint, chosen and checked
 * on the server. Axiom opens it from a round launcher; Bedrock shows it as a
 * tab beside the output, so nothing floats over the lesson.
 */
export function TutorPanel({
  scope,
  finished = false,
  questionLabel,
  codeOf,
  aside,
}: {
  scope: TutorScope;
  /** The question is solved: open for discussion. */
  finished?: boolean;
  /** Which question this is, such as "Question 3 of 9". */
  questionLabel?: string;
  /** On a code question: the code in the editor now, sent with each message. */
  codeOf?: () => string | null;
  /** A control under the mode line, such as a way back to talking about the lesson. */
  aside?: ReactNode;
}) {
  const open = useTutorOpen();
  const [lines, setLines] = useState<Line[] | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const ids = useId();
  const scopeKey = scope.kind === "question" ? `${scope.lessonId}/${scope.questionId}` : scope.lessonId;

  // The conversation so far, once the tab first shows in this place.
  useEffect(() => {
    if (!open || lines !== null) return;
    let live = true;
    loadTutorThread(scope)
      .then((r) => {
        if (!live) return;
        if (r.ok) {
          setLines(r.messages);
          setNotice(r.notice);
        } else {
          setLines([]);
          setNotice(r.message);
        }
      })
      .catch(() => {
        if (!live) return;
        setLines([]);
        setNotice("The conversation could not be loaded.");
      });
    return () => {
      live = false;
    };
    // scopeKey stands for scope, which is a fresh object on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lines, scopeKey]);

  // Shown from a question's own link: ready to type.
  useLayoutEffect(() => {
    if (open && takeFocusRequest()) input.current?.focus();
  }, [open]);

  useEffect(() => {
    const el = list.current;
    if (el && open) el.scrollTop = el.scrollHeight;
  }, [lines, status, open]);

  const send = useCallback(async () => {
    const message = draft.trim();
    if (!message || pending) return;
    setNotice(null);
    setPending(true);
    setStatus("Thinking");
    setDraft("");
    const mine: Line = { id: `mine-${Date.now()}`, role: "learner", text: message };
    const replyId = `reply-${Date.now()}`;
    setLines((l) => [...(l ?? []), mine]);
    let reply = "";
    let answered = false;
    try {
      const code = codeOf?.() ?? null;
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scope, message, code: code === null ? null : code.slice(0, CODE_LIMIT) }),
      });
      if (!res.ok || !res.body) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Refused(body?.message ?? "The tutor could not answer just now.");
      }
      for await (const e of events(res.body)) {
        if (e.type === "mode") {
          setStatus(e.mode === "hint" ? "Writing a hint, then checking it gives nothing away" : "Thinking");
        } else if (e.type === "text") {
          reply += e.text;
          const streamed: Line = { id: replyId, role: "tutor", text: reply };
          setLines((l) => [...(l ?? []).filter((x) => x.id !== replyId), streamed]);
        } else if (e.type === "done") {
          answered = true;
          const saved: Line = { id: e.id, role: "tutor", html: e.html, hintLevel: e.hintLevel };
          setLines((l) => [
            ...(l ?? [])
              .filter((x) => x.id !== replyId)
              .map((x) => (x.id === mine.id ? { ...x, html: e.learnerHtml } : x)),
            saved,
          ]);
          setStatus("The tutor replied.");
        } else {
          throw new Refused(e.message);
        }
      }
      if (!answered) throw new Refused("The reply was cut off. Ask again.");
    } catch (e) {
      // Nothing was saved: take the message back so it can be sent again.
      setLines((l) => (l ?? []).filter((x) => x.id !== mine.id && x.id !== replyId));
      setDraft(message);
      setStatus("");
      setNotice(e instanceof Refused ? e.message : "The tutor could not be reached. Try again.");
    } finally {
      setPending(false);
    }
  }, [draft, pending, scope, codeOf]);

  const hintMode = scope.kind === "question" && !finished;
  const modeLine =
    scope.kind === "lesson"
      ? "Ask about anything in this lesson."
      : `${questionLabel ? `${questionLabel}. ` : ""}${
          finished ? "You have finished this question, so ask anything about it." : "Hints only until you solve it."
        }`;

  return (
    <div data-testid="tutor-panel" className="flex h-full min-h-0 flex-col bg-canvas text-ink">
      <p className="shrink-0 border-b border-hairline px-4 py-3 text-small text-ink-secondary" data-testid="tutor-mode">
        {modeLine}
      </p>
      {aside ? <div className="shrink-0 border-b border-hairline px-4 py-3">{aside}</div> : null}
      {/* Focusable, so a long conversation scrolls from the keyboard too. */}
      <div
        ref={list}
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 focus-visible:outline-offset-[-2px]"
      >
        {lines === null ? (
          <p className="text-small text-ink-faint">Loading the conversation…</p>
        ) : lines.length === 0 ? (
          <p className="text-small text-ink-faint">
            {hintMode
              ? "Stuck? Say where, and the tutor will nudge you without giving the answer away."
              : "Ask a question, and the tutor will talk it through with you."}
          </p>
        ) : (
          <ol className="space-y-5" aria-label="Conversation">
            {lines.map((l) => (
              <Message key={l.id} line={l} />
            ))}
          </ol>
        )}
        {pending && status ? (
          <p className="mt-5 font-mono text-mono-label text-ink-faint uppercase">{status}…</p>
        ) : null}
      </div>
      <p role="status" className="sr-only">
        {pending ? status : status === "The tutor replied." ? status : ""}
      </p>
      {notice ? (
        <p role="alert" className="shrink-0 border-t border-hairline px-4 py-3 text-small text-ink-secondary">
          {notice}
        </p>
      ) : null}
      <form
        className="shrink-0 space-y-3 border-t border-hairline p-4"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label htmlFor={`${ids}-input`} className="sr-only">
          Your message to the tutor
        </label>
        <textarea
          ref={input}
          id={`${ids}-input`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send();
            }
          }}
          rows={2}
          maxLength={MESSAGE_LIMIT}
          placeholder={hintMode ? "Where are you stuck?" : "Ask the tutor"}
          className={
            "block max-h-40 min-h-16 w-full resize-none border border-input bg-transparent px-3 py-2.5 text-body text-ink placeholder:text-disabled sm:text-small " +
            "focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus"
          }
        />
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-mono-label text-ink-faint uppercase">Maths between $ signs</span>
          <Button type="submit" size="sm" disabled={pending || !draft.trim()}>
            Ask
          </Button>
        </div>
      </form>
    </div>
  );
}

"use client";

import "katex/dist/katex.min.css";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { loadTutorThread } from "@/app/(lesson)/lab/tutor-actions";
import { Button } from "@/components/ui/button";
import { CloseIcon, SpeechIcon } from "@/components/ui/icons";
import { CODE_LIMIT, MESSAGE_LIMIT, type TutorEvent, type TutorScope } from "@/lib/tutor/events";

// Whether the tutor is open lasts for the visit, so it stays open from one lesson to the next.
const OPEN_KEY = "bedrock.tutor.open";
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const readOpen = () => {
  try {
    return sessionStorage.getItem(OPEN_KEY) === "1";
  } catch {
    return false;
  }
};
const writeOpen = (open: boolean) => {
  try {
    if (open) sessionStorage.setItem(OPEN_KEY, "1");
    else sessionStorage.removeItem(OPEN_KEY);
  } catch {
    // Private browsing without storage: the panel simply closes on the next page.
  }
  listeners.forEach((l) => l());
};

// Opening from the launcher or from a question's own link puts the cursor in the message box.
let focusOnOpen = false;

/** Opens the tutor with its message box ready. A question calls this from its own link. */
export function openTutor() {
  focusOnOpen = true;
  writeOpen(true);
}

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
 * The tutor, as in Axiom: a round launcher that opens a right-hand panel on
 * a laptop and a bottom sheet on a phone or tablet. Before a question is
 * solved every reply is a hint, chosen and checked on the server.
 *
 * Bedrock keeps the launcher at the bottom right of the lesson, not of the
 * screen, so it never sits on the code editor or its output.
 */
export function TutorDock({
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
  const open = useSyncExternalStore(subscribe, readOpen, () => false);
  const [lines, setLines] = useState<Line[] | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const panel = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const focusLauncher = useRef(false);
  const ids = useId();
  const scopeKey = scope.kind === "question" ? `${scope.lessonId}/${scope.questionId}` : scope.lessonId;

  // The page makes room for the panel on a laptop.
  useEffect(() => {
    if (!open) return;
    document.documentElement.dataset.tutor = "open";
    return () => {
      delete document.documentElement.dataset.tutor;
    };
  }, [open]);

  // The conversation so far, once the panel is open in this place.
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

  // Opened just now, here or from a question: it slides in, ready to type. Restored on a new
  // page, it is simply there.
  useLayoutEffect(() => {
    if (!open || !focusOnOpen) return;
    focusOnOpen = false;
    panel.current?.classList.add("tutor-panel");
    input.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open && focusLauncher.current) {
      focusLauncher.current = false;
      launcher.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, status]);

  const show = () => openTutor();
  const hide = () => {
    focusLauncher.current = true;
    writeOpen(false);
  };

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
    <>
      {open ? null : (
        <button
          ref={launcher}
          type="button"
          onClick={show}
          aria-expanded="false"
          aria-controls={`${ids}-panel`}
          data-testid="tutor-launcher"
          // design-allow: round (the tutor launcher is the one round control)
          className="absolute right-4 bottom-4 z-40 flex size-12 items-center justify-center rounded-full bg-button text-button-ink hover:bg-button-wipe sm:right-8 sm:bottom-8"
        >
          <SpeechIcon size={20} />
          <span className="sr-only">Ask the tutor</span>
        </button>
      )}
      {open ? (
        <section
          id={`${ids}-panel`}
          role="dialog"
          aria-modal="false"
          aria-labelledby={`${ids}-title`}
          ref={panel}
          data-testid="tutor-panel"
          onKeyDown={(e) => {
            if (e.key === "Escape") hide();
          }}
          className={
            "fixed inset-x-0 bottom-0 z-40 flex h-[85dvh] flex-col border-t border-hairline bg-canvas " +
            "lg:inset-x-auto lg:top-0 lg:right-0 lg:h-dvh lg:w-tutor lg:border-t-0 lg:border-l"
          }
        >
          <header className="flex h-14 shrink-0 items-center justify-between border-b border-hairline px-4">
            <h2 id={`${ids}-title`} className="font-mono text-mono-section text-ink uppercase">
              Tutor
            </h2>
            <button
              type="button"
              onClick={hide}
              className="-mr-2 flex size-10 items-center justify-center rounded-control text-ink-secondary hover:text-ink"
            >
              <CloseIcon size={16} />
              <span className="sr-only">Close the tutor</span>
            </button>
          </header>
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
        </section>
      ) : null}
    </>
  );
}

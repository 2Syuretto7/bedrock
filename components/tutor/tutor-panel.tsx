"use client";

import "katex/dist/katex.min.css";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { loadTutorThread, showWorkedExample } from "@/app/(lesson)/lessons/tutor-actions";
import { reloadIfStale } from "@/components/shell/stale";
import { Button } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";
import { MESSAGE_LIMIT, WORK_LIMIT, type TutorEvent, type TutorScope } from "@/lib/tutor/events";
import { levelName, WORKED_EXAMPLE_AFTER } from "@/lib/tutor/ladder";
import { useFollow } from "./follow";
import { ReplyStream, StreamingReply, TYPESET } from "./streaming-reply";
import { closeTutor, takeFocusOnOpen, TUTOR_PANEL_ID, useRegisterDock, useTutorOpen } from "./tutor-state";
import { loadTypesetter, typesetter } from "./typesetter";

type Line = {
  id: string;
  /** Kept when a streamed reply is replaced by the saved one, so the message stays put. */
  key?: string;
  role: "learner" | "tutor";
  kind?: "message" | "worked_example";
  /** Typeset HTML; plain text only until the typesetter has loaded. */
  html?: string;
  text?: string;
  /** A reply still streaming in. */
  stream?: ReplyStream;
  /** Sent or received just now, so it fades in. */
  fresh?: boolean;
  hintLevel?: number | null;
};

class Refused extends Error {}

/** The longest a finished reply waits for its reveal before it is shown whole. */
const SETTLE_LIMIT_MS = 8000;

/** What a message being answered changes in the panel showing its place. */
type Hands = {
  lines: (change: (l: Line[] | null) => Line[]) => void;
  pending: (pending: boolean) => void;
  status: (status: string) => void;
  notice: (notice: string | null) => void;
  draft: (draft: string) => void;
};

/**
 * A message still being answered, by the place it was asked in. The panel
 * goes with the question the learner turns to, so it can leave a place
 * mid-reply; a panel that comes back to that place takes the reply up where
 * it is, rather than losing it until the page is loaded again.
 */
type Asking = {
  /** The message and its reply, as they stand. */
  lines: Line[];
  status: string;
  /** The saved reply's id, once the server has kept the turn. */
  saved: string | null;
  /** The panel showing this place now. */
  hands: Hands;
};

const asking = new Map<string, Asking>();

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

/** Typeset by renderMarkdown, on the server or in the panel, which escapes raw HTML. */
function Html({ html }: { html: string }) {
  return <div className={TYPESET} dangerouslySetInnerHTML={{ __html: html }} />;
}

function Message({ line, status }: { line: Line; status: string }) {
  const example = line.kind === "worked_example";
  const label = line.role === "learner" ? "You" : example ? "Worked example · a question like yours" : "Tutor";
  return (
    <li
      className={`text-small ${example ? "border-l border-accent-500 pl-3" : ""} ${line.fresh ? "tutor-enter" : ""}`}
      data-role={line.role}
      data-kind={line.kind ?? "message"}
      data-testid="tutor-message"
    >
      <p className="mb-1.5 font-mono text-mono-label text-ink-faint uppercase">{label}</p>
      <div className={line.role === "learner" ? "text-ink-secondary" : "text-ink"}>
        {line.stream ? (
          <StreamingReply stream={line.stream} status={status} />
        ) : line.html !== undefined ? (
          <Html html={line.html} />
        ) : (
          <p className="whitespace-pre-wrap">{line.text}</p>
        )}
      </div>
      {line.hintLevel ? (
        // Arriving with a reply just finished, it opens out below it rather than pushing in.
        <div className={line.fresh ? "tutor-open" : undefined}>
          <div className="overflow-hidden">
            <p className="pt-1.5 font-mono text-mono-label text-ink-faint uppercase" data-testid="tutor-hint-level">
              Hint · {levelName(line.hintLevel)}
            </p>
          </div>
        </div>
      ) : null}
    </li>
  );
}

/**
 * The tutor, as in Axiom: the Tutor tab in the top bar (./tutor-state) opens
 * it as a right-hand panel on a laptop, where the page makes room for it,
 * and as a bottom sheet on a phone or tablet. There is no floating button.
 * It talks freely about the lesson and about a solved question, and before
 * a question is solved every reply is a hint, chosen and checked on the
 * server. A hint costs credit on a first answer, as the Hint button does,
 * and after three different attempts it offers a worked example of a
 * question like the learner's.
 */
export function TutorPanel({
  scope,
  finished = false,
  questionLabel,
  partTitle,
  attempts = 0,
  workOf,
  aside,
}: {
  scope: TutorScope;
  /** The question is solved: open for discussion. */
  finished?: boolean;
  /** Answers or test runs made on the question so far. */
  attempts?: number;
  /** Which question this is, such as "Question 3 of 9". */
  questionLabel?: string;
  /** On a capstone: the part the hints are about, such as "part 2, Signs". */
  partTitle?: string;
  /** The learner's work now, sent with each message: the code in the editor, or the proof in its box. */
  workOf?: () => string | null;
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
  const panel = useRef<HTMLElement>(null);
  const ids = useId();
  const scopeKey =
    scope.kind === "question"
      ? `${scope.lessonId}/${scope.questionId}`
      : scope.kind === "capstone"
        ? `capstone/${scope.capstoneId}/${scope.partId}`
        : scope.lessonId;

  const follow = useFollow(pending, open);
  const { list } = follow;

  // While it is on the page, the top bar's Tutor tab is available.
  useRegisterDock();

  // Replies are typeset in the panel as they stream in: fetched once it opens, while the learner types.
  useEffect(() => {
    if (open) void loadTypesetter();
  }, [open]);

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
          const ask = asking.get(scopeKey);
          if (ask) {
            // Back mid-reply: the reply carries on here, unless the loaded conversation has it already.
            ask.hands = { lines: setLines, pending: setPending, status: setStatus, notice: setNotice, draft: setDraft };
            const kept = ask.saved !== null && r.messages.some((m) => m.id === ask.saved);
            setLines(kept ? r.messages : [...r.messages, ...ask.lines]);
            setPending(true);
            setStatus(ask.status);
          } else setLines(r.messages);
          setNotice(r.notice);
        } else {
          setLines([]);
          setNotice(r.message);
        }
      })
      .catch((error: unknown) => {
        if (!live || reloadIfStale(error)) return;
        setLines([]);
        setNotice("The conversation could not be loaded.");
      });
    return () => {
      live = false;
    };
    // scopeKey stands for scope, which is a fresh object on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lines, scopeKey]);

  // Opened just now, from the tab or a question: it slides in, ready to type. Restored on a
  // new page, it is simply there.
  useLayoutEffect(() => {
    if (!open || !takeFocusOnOpen()) return;
    panel.current?.classList.add("tutor-panel");
    input.current?.focus();
  }, [open]);

  // A conversation opens at its end. While a reply streams in, the panel glides down with it (./follow.ts).
  const loaded = lines !== null;
  const { jump } = follow;
  useLayoutEffect(() => {
    if (open && loaded) jump();
  }, [open, loaded, jump]);

  const send = useCallback(async () => {
    const message = draft.trim();
    if (!message || pending) return;
    setNotice(null);
    setPending(true);
    setStatus("Thinking");
    setDraft("");
    const sent = Date.now();
    // Typeset at once when it can be, so it looks as it will once saved.
    const mine: Line = {
      id: `mine-${sent}`,
      role: "learner",
      text: message,
      html: typesetter()?.renderMarkdown(message),
      fresh: true,
    };
    // The reply's place, where the tutor says what it is doing until its first words arrive.
    const replyId = `reply-${sent}`;
    const stream = new ReplyStream();
    const ask: Asking = {
      lines: [],
      status: "Thinking",
      saved: null,
      hands: { lines: setLines, pending: setPending, status: setStatus, notice: setNotice, draft: setDraft },
    };
    asking.set(scopeKey, ask);
    // Each change goes to the panel showing this place now, which may not be this one.
    const change = (to: (l: Line[]) => Line[]) => {
      ask.lines = to(ask.lines);
      ask.hands.lines((l) => to(l ?? []));
    };
    const say = (status: string) => {
      ask.status = status;
      ask.hands.status(status);
    };
    change((l) => [...l, mine, { id: replyId, role: "tutor", stream, fresh: true }]);
    follow.pin();
    let mode: string | null = null;
    let answered = false;
    try {
      const work = workOf?.() ?? null;
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scope, message, work: work === null ? null : work.slice(0, WORK_LIMIT) }),
      });
      if (!res.ok || !res.body) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Refused(body?.message ?? "The tutor could not answer just now.");
      }
      for await (const e of events(res.body)) {
        if (e.type === "mode") {
          mode = e.mode;
          say(e.mode === "hint" ? "Working it through, then checking the hint gives nothing away" : "Thinking");
        } else if (e.type === "text") {
          stream.append(e.text);
          // A hint is sent whole, once it has been checked; open discussion streams as it is written.
          if (mode !== "open") stream.complete();
        } else if (e.type === "done") {
          answered = true;
          ask.saved = e.id;
          stream.complete();
          change((l) => l.map((x) => (x.id === mine.id ? { ...x, html: e.learnerHtml } : x)));
          // Let the reveal finish, unless nobody can see it.
          if (!stream.drawing || document.visibilityState === "hidden") stream.settle();
          await Promise.race([stream.settled, new Promise((done) => setTimeout(done, SETTLE_LIMIT_MS))]);
          // The saved reply is the same HTML in the same place: nothing moves.
          const saved: Line = {
            id: e.id,
            key: replyId,
            role: "tutor",
            html: e.html,
            hintLevel: e.hintLevel,
            fresh: true,
          };
          change((l) => l.map((x) => (x.id === replyId ? saved : x)));
          say("The tutor replied.");
        } else {
          throw new Refused(e.message);
        }
      }
      if (!answered) throw new Refused("The reply was cut off. Ask again.");
    } catch (e) {
      // Nothing was saved: take the message back so it can be sent again.
      change((l) => l.filter((x) => x.id !== mine.id && x.id !== replyId));
      ask.hands.draft(message);
      say("");
      ask.hands.notice(e instanceof Refused ? e.message : "The tutor could not be reached. Try again.");
    } finally {
      if (asking.get(scopeKey) === ask) asking.delete(scopeKey);
      ask.hands.pending(false);
    }
  }, [draft, pending, scope, scopeKey, workOf, follow]);

  const example = async () => {
    if (scope.kind !== "question" || pending) return;
    setPending(true);
    setNotice(null);
    try {
      const r = await showWorkedExample(scope.questionId);
      if (r.ok) {
        setLines((l) => [...(l ?? []).filter((x) => x.id !== r.message.id), { ...r.message, fresh: true }]);
        follow.pin();
      } else setNotice(r.message);
    } catch (error) {
      if (!reloadIfStale(error)) setNotice("The worked example could not be loaded. Try again.");
    } finally {
      setPending(false);
    }
  };

  const hintMode = (scope.kind === "question" && !finished) || scope.kind === "capstone";
  // On a capstone, worked examples never appear, as in Axiom: the work is the learner's own.
  const exampleShown = lines?.some((l) => l.kind === "worked_example") ?? false;
  const canAskExample = scope.kind === "question" && hintMode && attempts >= WORKED_EXAMPLE_AFTER && !exampleShown;
  const modeLine =
    scope.kind === "lesson"
      ? "Ask about anything in this lesson."
      : scope.kind === "capstone"
        ? `Hints only${partTitle ? `, on ${partTitle}` : ""}.`
        : `${questionLabel ? `${questionLabel}. ` : ""}${
            finished ? "Done. Ask anything about it." : "Hints, never the answer, until you solve it."
          }`;

  if (!open) return null;
  return (
    <section
      id={TUTOR_PANEL_ID}
      ref={panel}
      role="dialog"
      aria-modal="false"
      aria-labelledby={`${ids}-title`}
      data-testid="tutor-panel"
      onKeyDown={(e) => {
        if (e.key === "Escape") closeTutor();
      }}
      className={
        "fixed inset-x-0 bottom-0 z-40 flex h-[85dvh] flex-col border-t border-hairline bg-canvas text-ink " +
        "lg:inset-x-auto lg:top-0 lg:right-0 lg:h-dvh lg:w-tutor lg:border-t-0 lg:border-l"
      }
    >
      <header className="flex h-topbar shrink-0 items-center justify-between border-b border-hairline px-4">
        <h2 id={`${ids}-title`} className="font-mono text-mono-section text-ink uppercase">
          Tutor
        </h2>
        <button
          type="button"
          onClick={closeTutor}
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
      <div ref={list} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
        {lines === null ? (
          <p className="text-small text-ink-faint">Loading the conversation…</p>
        ) : lines.length === 0 ? (
          <p className="text-small text-ink-faint">
            {hintMode ? "Ask for a hint, the next step, or whether you are close." : "Ask a question."}
          </p>
        ) : (
          <ol className="space-y-5" aria-label="Conversation">
            {lines.map((l) => (
              <Message key={l.key ?? l.id} line={l} status={status} />
            ))}
          </ol>
        )}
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
        {canAskExample ? (
          <Button type="button" variant="secondary" onClick={example} disabled={pending} className="w-full">
            Show me a worked example
          </Button>
        ) : null}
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
          className="block max-h-40 min-h-16 w-full resize-none border border-input bg-transparent px-3 py-2.5 text-body text-ink placeholder:text-disabled sm:text-small"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-mono-label text-ink-faint uppercase">Maths between $ signs</span>
          <Button type="submit" size="sm" disabled={pending || !draft.trim()}>
            Ask
          </Button>
        </div>
      </form>
    </section>
  );
}

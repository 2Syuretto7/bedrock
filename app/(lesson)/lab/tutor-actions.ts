"use server";

/**
 * The tutor's conversation so far, as in Axiom's loadTutorThread: read when
 * the panel opens, typeset on the server. And, after three different
 * attempts at a question, a worked example of a question like it.
 */
import { z } from "zod";
import { lessonSpec } from "@/content/lessons";
import { requireSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { NotAllowed, NotFound, peekItem, type AppDb } from "@/lib/learn/store";
import { renderMarkdown } from "@/lib/markdown";
import { tutorAvailable, UNCONFIGURED } from "@/lib/tutor/app";
import { loadThread, workedExample } from "@/lib/tutor/store";

export type ThreadMessage = {
  id: string;
  role: "learner" | "tutor";
  /** A message, or a worked example of a question like the learner's. */
  kind: "message" | "worked_example";
  /** Typeset on the server; raw HTML in the source is escaped. */
  html: string;
  /** The hint level a tutor reply reached, when it was a hint. */
  hintLevel: number | null;
};

const id = z.string().min(1).max(200);
const scopeSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("question"), lessonId: id, questionId: id }),
  z.object({ kind: z.literal("lesson"), lessonId: id }),
]);

export type LoadedThread =
  | { ok: true; messages: ThreadMessage[]; notice: string | null }
  | { ok: false; message: string };

export async function loadTutorThread(raw: unknown): Promise<LoadedThread> {
  await requireSession();
  const scope = scopeSchema.safeParse(raw);
  const lesson = scope.success ? lessonSpec(scope.data.lessonId) : undefined;
  if (!scope.success || !lesson) return { ok: false, message: "No such conversation." };
  if (scope.data.kind === "question") {
    const peek = await peekItem(db() as unknown as AppDb, scope.data.questionId).catch(() => null);
    if (peek?.lessonId !== lesson.id) return { ok: false, message: "No such conversation." };
  }
  const messages = await loadThread(scope.data);
  return {
    ok: true,
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role,
      kind: m.kind,
      html: renderMarkdown(m.content),
      hintLevel: m.hintLevel,
    })),
    notice: tutorAvailable() ? null : UNCONFIGURED,
  };
}

/** After three different attempts, as in Axiom: the full solution to a question like this one. */
export async function showWorkedExample(
  instanceId: unknown,
): Promise<{ ok: true; message: ThreadMessage } | { ok: false; message: string }> {
  await requireSession();
  if (typeof instanceId !== "string" || !/^\d{1,15}$/.test(instanceId)) return { ok: false, message: "No such question." };
  try {
    const example = await workedExample(instanceId);
    return {
      ok: true,
      message: { id: example.id, role: "tutor", kind: "worked_example", html: renderMarkdown(example.content), hintLevel: null },
    };
  } catch (e) {
    if (e instanceof NotAllowed || e instanceof NotFound) return { ok: false, message: e.message };
    throw e;
  }
}

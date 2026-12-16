import { z } from "zod";
import { aiClient } from "@/lib/ai/client";
import { databaseMeter } from "@/lib/ai/usage";
import { currentSession } from "@/lib/auth/session";
import { renderMarkdown } from "@/lib/markdown";
import { MESSAGE_LIMIT, WORK_LIMIT, type TutorEvent } from "@/lib/tutor/events";
import { placeTutor, tutorAvailable, tutorRefusal, TutorNotFound, UNCONFIGURED } from "@/lib/tutor/app";
import { loadThread, saveTurn } from "@/lib/tutor/store";
import { db } from "@/lib/db";
import { noteTutorHint, type AppDb } from "@/lib/learn/store";
import { tutorTurn } from "@/lib/tutor/tutor";

/** A hint is drafted, checked and sometimes redrafted before it is sent. */
export const maxDuration = 120;

const id = z.string().min(1).max(200);

const bodySchema = z.object({
  scope: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("question"), lessonId: id, questionId: id }),
    z.object({ kind: z.literal("lesson"), lessonId: id }),
    z.object({ kind: z.literal("capstone"), capstoneId: id, partId: id }),
  ]),
  message: z.string().trim().min(1).max(MESSAGE_LIMIT),
  /** The learner's work as it stands: a code question's code in the editor, or a proof in its box. */
  work: z.string().max(WORK_LIMIT).nullish(),
});

const refuse = (status: number, message: string) => Response.json({ message }, { status });

/**
 * The request comes from one of this site's own pages, as Axiom checks: a
 * browser sends the page's origin, which must name the host the request was
 * sent to. Compared by host, since behind a proxy the URL the server sees
 * can name the host differently from the browser.
 */
function sameSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  const hosts = [request.headers.get("x-forwarded-host"), request.headers.get("host"), new URL(request.url).host];
  return hosts.some((h) => h !== null && h.split(",")[0].trim() === host);
}

/**
 * One turn with the tutor, as in Axiom, streamed as newline-delimited JSON:
 * the mode, then the reply's text, then the reply as typeset HTML once it is
 * saved. Unlike Axiom there is no spending cap and no hourly limit: the
 * tutor answers every message.
 */
export async function POST(request: Request) {
  // Only this site's pages may talk to the tutor.
  if (!sameSite(request)) return refuse(403, "Not allowed.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return refuse(415, "Send JSON.");
  }

  if (!(await currentSession())) return refuse(401, "Sign in to talk to the tutor.");

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return refuse(400, `Keep a message under ${MESSAGE_LIMIT} characters.`);
  const { scope, message, work } = parsed.data;

  if (!tutorAvailable()) return refuse(503, UNCONFIGURED);

  let placed;
  try {
    placed = await placeTutor(scope, work ?? null);
  } catch (e) {
    if (e instanceof TutorNotFound) return refuse(404, "No such question.");
    throw e;
  }
  const history = await loadThread(scope);
  const now = new Date();

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true;
      const send = (event: TutorEvent) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // The page went away; the turn is still saved.
          open = false;
        }
      };
      try {
        const result = await tutorTurn(
          { client: aiClient(), meter: databaseMeter },
          {
            context: placed.context,
            history: history.map((m) => ({ role: m.role, content: m.content })),
            message,
            taught: placed.taught,
          },
          {
            onMode: (mode) => send({ type: "mode", mode }),
            onText: (text) => send({ type: "text", text }),
          },
        );
        const saved = await saveTurn(
          scope,
          { content: message, intent: result.intent },
          { content: result.reply, hintLevel: result.hintLevel, leakCheck: result.leakCheck },
          now,
        );
        // A hint from the tutor costs credit, as one from the Hint button does.
        if (scope.kind === "question" && result.hintLevel) {
          await noteTutorHint(db() as unknown as AppDb, scope.questionId, result.hintLevel);
        }
        send({
          type: "done",
          id: saved.id,
          html: renderMarkdown(result.reply),
          learnerHtml: renderMarkdown(message),
          hintLevel: result.hintLevel,
        });
      } catch (e) {
        let text: string;
        try {
          text = tutorRefusal(e);
        } catch {
          console.error("Tutor turn failed:", e instanceof Error ? e.name : "unknown error");
          text = "Something went wrong with the tutor. Try again in a moment.";
        }
        send({ type: "error", message: text });
      } finally {
        if (open) controller.close();
      }
    },
  });

  return new Response(body, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

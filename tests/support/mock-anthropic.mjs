#!/usr/bin/env node
/**
 * A stand-in for the Anthropic API, for browser tests run against a local
 * build, as in Axiom. The app reaches it through ANTHROPIC_BASE_URL
 * (playwright.config.ts), so browser tests are repeatable and cost nothing.
 *
 * It answers the health check's model lookups. Its intent check reads a few
 * key words. Its tutor gives a fixed nudge in hint mode and a fixed
 * explanation in open mode, streamed a few words at a time, except that told
 * to "just say it" it blurts out the answer key, so that the browser tests
 * see the leak guard hold it back. Its leak check passes anything that does
 * not read like the answer key. Its tutor checks that the server sent the
 * lesson's text, and says so if not.
 *
 * Its grader passes a proof that is the reference proof, line for line, and
 * fails anything else at its second line. A proof with "borderline" in it is
 * graded right but unsure the first time and wrong the second, so the two
 * gradings disagree; an appeal whose note asks to "look again" passes.
 * A capstone's part takes it a few seconds, as the real grader takes
 * minutes, so that the page shows the grading under way before the grade.
 */
import { createServer } from "node:http";

const PORT = Number(process.env.MOCK_ANTHROPIC_PORT ?? 4010);

const textOf = (content) =>
  typeof content === "string" ? content : (content?.map((b) => b.text ?? "").join("") ?? "");

/** The learner's latest words, from the last message of the request. */
function learnerWords(body) {
  const text = textOf(body.messages?.at(-1)?.content);
  const all = [...text.matchAll(/<learner_message>\n([\s\S]*?)\n<\/learner_message>/g)];
  return (all.at(-1)?.[1] ?? text).toLowerCase();
}

function intent(body) {
  const words = learnerWords(body);
  const seeks_answer = /\b(tell me the answer|give me the answer|yes or no|is my code right)\b/.test(words);
  if (/\b(hello|hi|thanks|thank you)\b/.test(words)) return { intent: "other", seeks_answer };
  if (/\b(calculus|later|integral|derivative|neural)\b/.test(words)) return { intent: "future_concept", seeks_answer };
  if (/\b(question|answer|stuck|hint|just say it|my code)\b/.test(words))
    return { intent: "current_question", seeks_answer };
  return { intent: "lesson_theory", seeks_answer };
}

const LEAKY = /the answer is|\(correct\)|prints exactly|reference solution/i;

function leakCheck(body) {
  const text = textOf(body.messages?.at(-1)?.content);
  const allowed = Number(/Highest level allowed: (\d)/.exec(text)?.[1] ?? 1);
  const draft = /<draft>\n([\s\S]*?)\n<\/draft>/.exec(text)?.[1] ?? "";
  if (LEAKY.test(draft)) return { reason: "The draft gives the answer away.", level: 4, gives_answer: true };
  return { reason: "The draft only points the way.", level: Math.min(allowed, 1), gives_answer: false };
}

const MOCK_HINT =
  "Here is a nudge: look again at exactly what the question asks for, and at the part of the lesson it rests on.";
const MOCK_OPEN =
  "Let us talk it through. A name in Python points at a value, and the latest assignment is the one that counts.";

/**
 * Whether the server sent the lesson the learner is reading, with its
 * questions in place, so the browser tests fail if the tutor ever stops
 * reading the page.
 */
function readsLesson(body) {
  const context = body.system?.[1]?.text ?? "";
  const lesson = /<lesson title="[^"]*">\n([\s\S]*?)\n<\/lesson>/.exec(context)?.[1] ?? "";
  // On a capstone, the brief stands for the lesson, with the part being written.
  if (/<question label="Part \d+ of \d+, /.test(context)) return lesson.length > 1000;
  return lesson.length > 1000 && lesson.includes('<question number="1" of="');
}

function tutorReply(body) {
  if (!readsLesson(body)) return "The lesson did not reach me.";
  const turn = textOf(body.messages?.at(-1)?.content);
  if (turn.includes("hint mode")) {
    if (/just say it/.test(learnerWords(body))) {
      const key = /<answer_key confidential="true">\n([\s\S]*?)\n<\/answer_key>/.exec(body.system?.[1]?.text ?? "");
      return `Fine. ${key?.[1] ?? "The answer is plain to see."}`;
    }
    return MOCK_HINT;
  }
  return MOCK_OPEN;
}

/** A proof's lines as the grader numbers them: blank lines left out, spacing evened. */
const linesOf = (text) =>
  text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

/** How long a capstone's part takes to grade: capstones are graded at the highest effort. */
const CAPSTONE_GRADING_MS = 4000;

/** Gradings of each answer so far, so a borderline one can come out differently the second time. */
const gradedBefore = new Map();

function grade(body) {
  const criteria = Object.keys(body.output_config?.format?.schema?.properties?.criteria?.properties ?? {});
  const reference =
    /<reference_solution>\n([\s\S]*?)\n<\/reference_solution>/.exec(body.system?.[1]?.text ?? "")?.[1] ?? "";
  const turn = textOf(body.messages?.at(-1)?.content);
  const answer = (/<answer>\n([\s\S]*?)\n<\/answer>/.exec(turn)?.[1] ?? "").replace(/^\d+: /gm, "");
  const note = /<learner_note>\n([\s\S]*?)\n<\/learner_note>/.exec(turn)?.[1];
  const lines = linesOf(answer);
  const all = (score, reason) => Object.fromEntries(criteria.map((c) => [c, { score, reason }]));
  const pass = (confidence) => ({
    criteria: all(2, "Fully met."),
    failure: null,
    summary: "Every step follows, and the conclusion is the claim.",
    confidence,
  });
  const gap = {
    criteria: Object.fromEntries(
      criteria.map((c, i) => [
        c,
        i === criteria.length - 1 ? { score: 0, reason: "Not met." } : { score: 1, reason: "Partly met." },
      ]),
    ),
    failure: {
      line: Math.min(2, Math.max(1, lines.length)),
      kind: "unjustified-step",
      why: "This line needs a reason: say what it follows from.",
    },
    summary: "The proof has a gap.",
    confidence: "high",
  };
  if (note !== undefined) return /look again/i.test(note) ? pass("high") : gap;
  if (/borderline/i.test(answer)) {
    const n = (gradedBefore.get(answer) ?? 0) + 1;
    gradedBefore.set(answer, n);
    return n % 2 === 1 ? pass("low") : gap;
  }
  const same = lines.length > 0 && lines.join("\n") === linesOf(reference).join("\n");
  return same ? pass("high") : gap;
}

/** Splits text into about n pieces at spaces, so a reply arrives a few words at a time. */
function split(text, n) {
  if (n <= 1) return [text];
  const words = text.split(/(?<= )/);
  const size = Math.ceil(words.length / n);
  const out = [];
  for (let i = 0; i < words.length; i += size) out.push(words.slice(i, i + size).join(""));
  return out;
}

const event = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;

function stream(model, text, pieces = 1) {
  const usage = { input_tokens: 1200, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
  return [
    event("message_start", {
      message: {
        id: `msg_mock_${Date.now()}`,
        type: "message",
        role: "assistant",
        model,
        content: [],
        stop_reason: null,
        stop_sequence: null,
        usage: { ...usage, output_tokens: 1 },
      },
    }),
    event("content_block_start", { index: 0, content_block: { type: "text", text: "" } }),
    ...split(text, pieces).map((t) =>
      event("content_block_delta", { index: 0, delta: { type: "text_delta", text: t } }),
    ),
    event("content_block_stop", { index: 0 }),
    event("message_delta", {
      delta: { stop_reason: "end_turn", stop_sequence: null },
      usage: { ...usage, output_tokens: 400 },
    }),
    event("message_stop", {}),
  ].join("");
}

const json = (res, status, value) =>
  res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(value));

createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
  if (req.method === "GET") {
    // The health check looks up each model the tutor uses.
    const model = /^\/v1\/models\/([^/]+)$/.exec(url.pathname)?.[1];
    if (model) {
      json(res, 200, { type: "model", id: model, display_name: model, created_at: "2026-01-01T00:00:00Z" });
      return;
    }
    res.writeHead(200, { "content-type": "text/plain" }).end("ok");
    return;
  }
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    if (!url.pathname.startsWith("/v1/messages")) {
      json(res, 404, { type: "error", error: { type: "not_found_error", message: "" } });
      return;
    }
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    const model = body.model ?? "claude-sonnet-5-5";
    const schema = body.output_config?.format?.schema?.properties ?? {};
    const tutor = textOf(body.system?.[0]?.text).startsWith("You are the tutor in Bedrock");
    const grader = textOf(body.system?.[0]?.text).startsWith("You grade written answers for Bedrock");
    res.writeHead(200, { "content-type": "text/event-stream", "request-id": "req_mock" });
    if ("intent" in schema) res.end(stream(model, JSON.stringify(intent(body))));
    else if ("gives_answer" in schema) res.end(stream(model, JSON.stringify(leakCheck(body))));
    else if (grader) {
      const reply = stream(model, JSON.stringify(grade(body)));
      setTimeout(() => res.end(reply), body.output_config?.effort === "max" ? CAPSTONE_GRADING_MS : 0);
    } else if (tutor) res.end(stream(model, tutorReply(body), 6));
    else res.end(stream(model, "{}"));
  });
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Mock Anthropic API on http://127.0.0.1:${PORT}`);
});

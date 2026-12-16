#!/usr/bin/env node
/**
 * A stand-in for the Anthropic API, for browser tests run against a local
 * build, as in Axiom. The app reaches it through ANTHROPIC_BASE_URL
 * (playwright.config.ts), so browser tests are repeatable and cost nothing.
 *
 * It answers the health check's model lookups. Its intent check reads a few
 * key words. Its tutor gives a fixed nudge in hint mode, after a sentence of
 * refusal when the learner asked for the answer, and a fixed explanation in
 * open mode, streamed a few words at a time, except that told to "just say
 * it" it blurts out the answer key, so that the browser tests see the leak
 * guard hold it back. Asked to go "at length", it writes a long
 * reply with maths, a list and a code block, in uneven bursts over a few
 * seconds, as a real reply arrives over a real network, so that the browser
 * tests can watch it stream in. Its leak check passes anything that does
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
  const allowed = Number(/Largest hint allowed: level (\d)/.exec(text)?.[1] ?? 1);
  const draft = /<draft>\n([\s\S]*?)\n<\/draft>/.exec(text)?.[1] ?? "";
  if (LEAKY.test(draft)) return { reason: "The draft gives the answer away.", level: 4, gives_answer: true };
  return { reason: "The draft only points the way.", level: Math.min(allowed, 1), gives_answer: false };
}

/** The sentence the stand-in opens with when asked for the answer, before its hint. */
const MOCK_REFUSAL = "That one stays yours to find.";

const MOCK_HINT =
  "Here is a nudge: look again at exactly what the question asks for, and at the part of the lesson it rests on.";
const MOCK_OPEN =
  "Let us talk it through. A name in Python points at a value, and the latest assignment is the one that counts.";

/** A long reply, with every kind of thing the tutor writes, for watching a reply stream in. */
const MOCK_LONG = [
  "Let us take it slowly, because this idea carries a lot of weight later on.",
  "",
  "A name in Python points at a value. When you write `x = x + 1`, Python works out the right-hand side **first**, using the value `x` points at now, and only then moves the name. In symbols, if $x_0$ is the old value, the new one is $x_1 = x_0 + 1$.",
  "",
  "The same pattern drives a running total:",
  "",
  "```python",
  "total = 0",
  "for n in range(1, 5):",
  "    total = total + n",
  "    print(n, total)",
  "```",
  "",
  "Each pass does three things:",
  "",
  "1. Read the value `total` points at.",
  "2. Add $n$ to it, making a *new* value.",
  "3. Point `total` at that new value.",
  "",
  "After the loop, the total is the sum",
  "",
  "$$",
  "\\sum_{n=1}^{4} n = 1 + 2 + 3 + 4 = \\frac{4 \\cdot 5}{2} = 10,",
  "$$",
  "",
  "which is the formula $\\frac{k(k+1)}{2}$ with $k = 4$. Try changing the range to `range(1, 11)` and predict the last line before you run it.",
].join("\n");

/** A long hint, sent whole once checked, as every hint is. No digits and no number words, so no answer is in it. */
const MOCK_LONG_HINT =
  "Here is a nudge, at length. Look at what each line does to the value a name points at, line by line, and write that value down beside the line. " +
  "When a line reads like `x = x * x`, the right-hand side is worked out first, with the value $x$ has just before that line, so if it held $a$ it now holds $a \\cdot a$. " +
  "Then ask yourself what the question wants: the value at the very end, after every line has run.";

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
  if (turn.includes("This turn: hint mode")) {
    if (/at length/.test(learnerWords(body))) return MOCK_LONG_HINT;
    if (/just say it/.test(learnerWords(body))) {
      const key = /<answer_key confidential="true">\n([\s\S]*?)\n<\/answer_key>/.exec(body.system?.[1]?.text ?? "");
      return `Fine. ${key?.[1] ?? "The answer is plain to see."}`;
    }
    if (turn.includes("asks to be handed the answer")) return `${MOCK_REFUSAL} ${MOCK_HINT}`;
    return MOCK_HINT;
  }
  if (/at length/.test(learnerWords(body))) return MOCK_LONG;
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
  return events(model, split(text, pieces)).join("");
}

function events(model, pieces) {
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
    ...pieces.map((t) => event("content_block_delta", { index: 0, delta: { type: "text_delta", text: t } })),
    event("content_block_stop", { index: 0 }),
    event("message_delta", {
      delta: { stop_reason: "end_turn", stop_sequence: null },
      usage: { ...usage, output_tokens: 400 },
    }),
    event("message_stop", {}),
  ];
}

/**
 * Streams text in uneven bursts, as a reply arrives over a network: one to
 * eight words at a time, 20 to 260 ms apart, the same every time.
 */
function streamUnevenly(res, model, text) {
  let seed = 7;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const words = text.split(/(?<= )/);
  const pieces = [];
  for (let i = 0; i < words.length;) {
    const n = 1 + Math.floor(next() * 8);
    pieces.push(words.slice(i, i + n).join(""));
    i += n;
  }
  const all = events(model, pieces);
  // The opening events, then each piece after a pause, then the closing ones together.
  res.write(all.slice(0, 2).join(""));
  let wait = 0;
  pieces.forEach((_, i) => {
    wait += 20 + Math.floor(next() * 240);
    setTimeout(() => res.write(all[2 + i]), wait);
  });
  setTimeout(() => res.end(all.slice(2 + pieces.length).join("")), wait + 20);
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
    } else if (tutor) {
      const reply = tutorReply(body);
      if (reply === MOCK_LONG) streamUnevenly(res, model, reply);
      else res.end(stream(model, reply, 6));
    } else res.end(stream(model, "{}"));
  });
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Mock Anthropic API on http://127.0.0.1:${PORT}`);
});

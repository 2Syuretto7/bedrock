import "server-only";
import { mistakes } from "@/content/algebra";
import { gapOf, number, output, quick, retry, short, word } from "@/content/make";
import { lines, others } from "@/content/networking";
import { generated, type Generator } from "@/engine/learn/items";

const wrongOnes = (right: string, all: string[]) => {
  const wrong = mistakes(right, all);
  return wrong.length < 3 ? null : wrong;
};

const WORDS = ["red", "kite", "fly", "high", "lake", "wind", "tail", "blue", "sun", "sky", "hill", "tree"];
const PEOPLE = ["asha", "ravi", "mina", "omar", "lata", "dev"];

/** A whole number as Protocol Buffers writes it: seven bits to a byte, the lowest first. */
const varint = (n: number): number[] => (n > 127 ? [(n & 127) | 128, ...varint(Math.floor(n / 128))] : [n]);
const hex = (bytes: number[]) => bytes.map((b) => b.toString(16).padStart(2, "0")).join(" ");

const templates: Generator[] = [
  // Server-sent events.
  quick({
    id: "net.sse.count",
    concept: "net.sse",
    slot: "ss-events",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const words = rng.shuffle(WORDS).slice(0, rng.int(3, 6));
        // Between two data lines there is either a blank line, which ends an event, or none.
        const ends = words.map((_, i) => i === words.length - 1 || rng.int(0, 2) > 0);
        const events = ends.filter(Boolean).length;
        const wrong = others(events, [words.length, events + 1, events - 1, 1, events + 2]);
        if (events === words.length || wrong.length < 3) return null;
        const stream = words.flatMap((w, i) => [`data: ${w}`, ...(ends[i] ? [""] : [])]).join("\n");
        return {
          ...number(
            `A server sends this stream, which ends with a blank line. How many events are in it?\n\n\`\`\`\n${stream}\n\`\`\``,
            events,
            {
              check: `len([b for b in ${JSON.stringify(stream + "\n")}.split("\\n\\n") if b.strip()])`,
              explanation: `Only a blank line ends an event, and data lines with none between them are one text of several lines. There are ${words.length} data lines and ${events} blank lines, so ${events} ${events === 1 ? "event" : "events"}.`,
              hints: ["Count the blank lines, the last one too.", "Two data lines next to each other belong together."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "net.sse.first-word",
    concept: "net.sse",
    slot: "ss-events",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const rate = rng.pick([10, 20, 25, 40, 50]);
        const seconds = rng.int(2, 12);
        const tokens = rate * seconds;
        const wait = rng.int(1, 9) * 100;
        const perToken = 1000 / rate;
        const first = rng.int(0, 1) === 1;
        const answer = first ? wait + perToken : wait + seconds * 1000;
        const wrong = others(answer, [
          wait + perToken,
          wait + seconds * 1000,
          seconds * 1000,
          wait,
          perToken,
          2 * wait + seconds * 1000,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A model reads the prompt for ${wait} ms and then writes ${tokens} tokens at ${rate} a second. Its API streams them. How many milliseconds after the request is the ${first ? "first" : "last"} token ready?`,
            answer,
            {
              check: first ? `${wait} + 1000 / ${rate}` : `${wait} + 1000 * ${tokens} / ${rate}`,
              explanation: first
                ? `Reading takes ${wait} ms, and one token 1000 / ${rate} = ${perToken} ms: ${answer} ms. Without streaming, the reader would see nothing for ${wait + seconds * 1000} ms.`
                : `Reading takes ${wait} ms, and ${tokens} tokens at ${rate} a second take ${seconds} seconds: ${answer} ms in all, just as they would without streaming.`,
              hints: ["The prompt is read first.", `One token takes 1000 / ${rate} milliseconds.`],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "net.sse.held",
    concept: "net.sse",
    slot: "ss-reading",
    seconds: 90,
    make(rng) {
      const words = rng.shuffle(WORDS).slice(0, 4);
      const stream = words.map((w) => `data: ${w}\n\n`).join("");
      const cuts = rng
        .shuffle(Array.from({ length: stream.length - 8 }, (_, i) => i + 4))
        .slice(0, 2)
        .sort((a, b) => a - b);
      const chunks = [stream.slice(0, cuts[0]), stream.slice(cuts[0], cuts[1])];
      const come = chunks.join("");
      const done = come.split("\n\n").length - 1;
      const text = (s: string) => JSON.stringify(s);
      return output(
        lines([
          'held = ""',
          "seen = []",
          `for chunk in [${chunks.map(text).join(", ")}]:`,
          "    held += chunk",
          '    *blocks, held = held.split("\\n\\n")',
          '    seen += [block.removeprefix("data: ") for block in blocks]',
          'print("+".join(seen), len(held))',
        ]),
        `${words.slice(0, done).join("+")} ${come.split("\n\n").at(-1)!.length}`,
        {
          explanation: `Joined, the chunks hold ${done} blank ${done === 1 ? "line" : "lines"}, so ${done} ${done === 1 ? "event is" : "events are"} finished${done ? `: ${words.slice(0, done).join(", ")}` : ""}. What stands after the last blank line, ${text(come.split("\n\n").at(-1)!)}, is held; a newline counts as one character.`,
          hints: [
            "Join the chunks and look for two newlines in a row.",
            "Count the characters left over, a newline as one.",
          ],
        },
      );
    },
  }),
  short({
    id: "net.sse.missed",
    concept: "net.sse",
    slot: "ss-reading",
    seconds: 80,
    make(rng) {
      const kept = rng.int(20, 60);
      const last = rng.int(kept + 10, 900);
      const behind = rng.int(2, kept + 15);
      const seen = last - behind;
      const missed = Math.max(0, behind - kept);
      return number(
        `A server numbers its events and keeps the newest ${kept}. A browser reconnects with \`Last-Event-ID: ${seen}\`, and the newest event is ${last}. How many events has the browser lost for good?`,
        missed,
        {
          check: `max(0, (${last} - ${seen}) - ${kept})`,
          explanation: `It has not seen events ${seen + 1} to ${last}, ${behind} of them. The server still has the newest ${kept}${missed ? `, from ${last - kept + 1}, so ${missed} ${missed === 1 ? "is" : "are"} gone.` : ", which is enough for all of them, so none is lost."}`,
          hints: ["How many has the browser not seen?", "Which of those does the server still have?"],
        },
      );
    },
  }),
  short({
    id: "net.sse.data-lines",
    concept: "net.sse",
    slot: "ss-reading",
    seconds: 80,
    make(rng) {
      const words = rng.shuffle(WORDS).slice(0, 3);
      const others = rng
        .shuffle([
          `id: ${rng.int(1, 99)}`,
          ": still here",
          `event: ${rng.pick(["word", "note", "news"])}`,
          `retry: ${rng.int(1, 9)}000`,
        ])
        .slice(0, 2);
      const rows = rng.shuffle([
        ...words.map((w) => ({ w, row: `data: ${w}` })),
        ...others.map((row) => ({ w: null, row })),
      ]);
      const right = rows.flatMap((r) => (r.w ? [r.w] : [])).join("/");
      return output(
        lines([
          "event = [",
          ...rows.map((r) => `    "${r.row}",`),
          "]",
          'data = [line.removeprefix("data: ") for line in event if line.startswith("data:")]',
          'print("/".join(data))',
        ]),
        right,
        {
          explanation: `Only the data lines are part of the text, in the order they came: ${right}. The others name or number the event, set a time, or, with nothing before the colon, are comments.`,
          hints: ["Which lines carry the event's text?", "Keep them in order."],
        },
      );
    },
  }),

  // WebSockets.
  quick({
    id: "net.websockets.which",
    concept: "net.websockets",
    slot: "ws-both",
    seconds: 45,
    make(rng) {
      const plain = "a plain request";
      const slow = "a repeated request";
      const sse = "server-sent events";
      const ws = "a WebSocket";
      const [what, right, why] = rng.pick<[string, string, string]>([
        ["shows the balance of an account when the page is opened", plain, "One question has one answer"],
        ["looks up a word in a dictionary", plain, "One question has one answer"],
        ["sends a form with an address", plain, "The client asks once and is answered once"],
        [
          "shows whether a shop is open, which may be ten minutes out of date",
          slow,
          "News that may be late needs no open connection",
        ],
        [
          "shows the day's weather and may be half an hour behind",
          slow,
          "News that may be late needs no open connection",
        ],
        [
          "shows a model's answer to a question word by word",
          sse,
          "The client asks once, and then only the server speaks, in pieces",
        ],
        ["shows the score of a match at the moment it changes", sse, "Only the server speaks, whenever there is news"],
        [
          "shows the lines of a build's log as they are written",
          sse,
          "Only the server speaks, whenever there is a line",
        ],
        ["shows share prices as they change", sse, "Only the server speaks, whenever there is news"],
        ["lets four people draw on one picture at the same time", ws, "Everyone speaks and listens all the time"],
        ["is a game in which two players move twenty times a second", ws, "Both sides speak many times a second"],
        ["sends a voice to a server and plays the answer while the speaker goes on", ws, "Both sides speak at once"],
        ["shows each letter that two people type into one document", ws, "Everyone speaks and listens all the time"],
      ]);
      const who = rng.pick(["A page", "An app", "A screen", "A program"]);
      return {
        ...word(`${who} ${what}. What is the simplest thing that fits?`, right, {
          accept: right === sse ? ["SSE", "an event stream"] : right === ws ? ["WebSocket", "WebSockets"] : [],
          explanation: `${why}, so ${right} will do.`,
          hints: ["Who speaks, and how often?", "How late may the news be?"],
        }),
        wrong: [plain, slow, sse, ws].filter((o) => o !== right),
      };
    },
  }),
  quick({
    id: "net.websockets.kept",
    concept: "net.websockets",
    slot: "ws-both",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const sent = Array.from({ length: 3 }, () => rng.int(1, 9));
        const step = rng.pick(["add", "count", "last"]);
        const code = { add: "total += int(text)", count: "total += 1", last: "total = int(text)" }[step]!;
        const run = (start: number, n: number) => (step === "add" ? start + n : step === "count" ? start + 1 : n);
        let total = 0;
        const said = sent.map((n) => (total = run(total, n)));
        const right = said.join(" ");
        const wrong = wrongOnes(right, [
          sent.join(" "),
          sent.map((n) => run(0, n)).join(" "),
          sent.map((_, i) => sent.slice(0, i + 1).reduce((a, b) => a + b)).join(" "),
          "1 2 3",
          sent.map(() => total).join(" "),
          [0, ...said].slice(0, 3).join(" "),
        ]);
        if (!wrong) return null;
        return {
          ...output(
            lines([
              "from fastapi import FastAPI, WebSocket",
              "from fastapi.testclient import TestClient",
              "",
              "app = FastAPI()",
              "",
              "",
              '@app.websocket("/live")',
              "async def live(socket: WebSocket):",
              "    await socket.accept()",
              "    total = 0",
              "    async for text in socket.iter_text():",
              `        ${code}`,
              "        await socket.send_text(str(total))",
              "",
              "",
              "said = []",
              'with TestClient(app).websocket_connect("/live") as socket:',
              `    for n in [${sent.join(", ")}]:`,
              "        socket.send_text(str(n))",
              "        said.append(socket.receive_text())",
              'print(" ".join(said))',
            ]),
            right,
            {
              explanation: `The handler runs once for the whole connection, so total is set to 0 only at its start and lasts from message to message: ${said.join(", ")}.`,
              hints: ["When is total set to 0?", "Follow it through the three messages."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "net.websockets.room",
    concept: "net.websockets",
    slot: "ws-care",
    seconds: 90,
    make(rng) {
      const processes = rng.int(2, 4);
      const people = rng.shuffle(PEOPLE);
      // Everybody somewhere, and nobody's process empty.
      const where = people.map((_, i) => (i < processes ? i : rng.int(0, processes - 1)));
      const speaker = rng.int(0, people.length - 1);
      const same = where.filter((w) => w === where[speaker]).length;
      const shared = rng.int(0, 2) === 0;
      const answer = shared ? people.length : same;
      const name = (p: string) => p[0].toUpperCase() + p.slice(1);
      const rooms = Array.from({ length: processes }, (_, p) => people.filter((_, i) => where[i] === p).map(name));
      return number(
        `A chat runs on ${processes} processes, which hold the sockets of these people: ${rooms.map((r, i) => `process ${i + 1}, ${r.join(", ")}`).join("; ")}. ${shared ? "The processes pass every message to each other through Redis, and each" : "Each process"} sends a message on to every socket it holds, the sender's too. ${name(people[speaker])} writes something. How many people get it?`,
        answer,
        {
          check: shared ? `len(${JSON.stringify(people)})` : `${JSON.stringify(where)}.count(${where[speaker]})`,
          explanation: shared
            ? `Redis carries the message to all ${processes} processes, and between them they hold all ${people.length} people.`
            : `The message reaches process ${where[speaker] + 1} alone, which can write only to its own sockets: ${rooms[where[speaker]].join(", ")}.`,
          hints: ["Which process does the message arrive at?", "How would another process hear of it?"],
        },
      );
    },
  }),
  short({
    id: "net.websockets.noticed",
    concept: "net.websockets",
    slot: "ws-care",
    seconds: 100,
    difficulty: 0.75,
    make(rng) {
      const every = rng.pick([10, 15, 20, 25, 30]);
      const wait = rng.int(1, 8);
      const gone = rng.int(every, every * 5);
      const next = Math.floor(gone / every) * every + every;
      const answer = next + wait;
      return number(
        `A server pings a client every ${every} seconds, at ${every}, ${2 * every}, ${3 * every} and so on, and gives up if no answer has come ${wait} ${wait === 1 ? "second" : "seconds"} after a ping. The client vanishes at second ${gone}, ${gone % every === 0 ? "just after answering the ping of that second" : "between two pings"}. At which second does the server give up on it?`,
        answer,
        {
          check: `(${gone} // ${every} + 1) * ${every} + ${wait}`,
          explanation: `The first ping after second ${gone} is at ${next}, and nobody answers it. The server waits ${wait} more ${wait === 1 ? "second" : "seconds"} and gives up at ${answer}, ${answer - gone} seconds after the client went.`,
          hints: ["Which ping is the first to go unanswered?", "Then add the wait."],
        },
      );
    },
  }),
  short({
    id: "net.websockets.saved",
    concept: "net.websockets",
    slot: "ws-both",
    difficulty: 0.25,
    seconds: 80,
    make(rng) {
      const people = rng.int(2, 9) * 100;
      const every = rng.pick([2, 4, 5, 10]);
      const news = rng.int(2, 9);
      const polls = (people * 60) / every;
      const pushes = people * news;
      const answer = rng.int(0, 1) === 1;
      return answer
        ? number(
            `${people} pages each ask a server every ${every} seconds whether there is news. How many requests is that in a minute?`,
            polls,
            {
              check: `${people} * 60 // ${every}`,
              explanation: `Each page asks 60 / ${every} = ${60 / every} times, so ${people} × ${60 / every} = ${polls}, whether there is news or not.`,
              hints: ["How often does one page ask in a minute?", "Then all of them."],
            },
          )
        : number(
            `${people} pages each hold an open connection. In one minute there are ${news} pieces of news, and each goes to every page. How many messages does the server send in that minute?`,
            pushes,
            {
              check: `${people} * ${news}`,
              explanation: `Each piece of news is one message for each page: ${news} × ${people} = ${pushes}, and nothing at all while there is no news.`,
              hints: ["What is sent when there is no news?", "How many copies does one piece of news need?"],
            },
          );
    },
  }),

  // gRPC.
  quick({
    id: "net.grpc.size",
    concept: "net.grpc",
    slot: "gr-calls",
    seconds: 55,
    make(rng) {
      const bytes = rng.int(1, 4);
      const n = rng.int(bytes === 1 ? 1 : 128 ** (bytes - 1), 128 ** bytes - 1);
      const near = rng.int(0, 2) === 0 ? rng.pick([128 ** bytes - 1, 128 ** (bytes - 1)]) : n;
      const size = varint(near).length;
      return {
        ...number(
          `Protocol Buffers writes a whole number with seven of its bits in each byte. How many bytes does ${near} take?`,
          size,
          {
            check: `max(1, -(-(${near}).bit_length() // 7))`,
            explanation: `${size === 1 ? "One byte holds" : `${size} bytes hold`} numbers up to ${128 ** size - 1}${size > 1 ? `, and ${size - 1} up to only ${128 ** (size - 1) - 1}` : ""}. ${near} needs ${size}.`,
            hints: [
              "7 bits hold numbers up to 127, and 14 bits up to 16,383.",
              "How many groups of 7 bits does it need?",
            ],
          },
        ),
        wrong: [1, 2, 3, 4, 5]
          .filter((b) => b !== size)
          .slice(0, 3)
          .map(String),
      };
    },
  }),
  quick({
    id: "net.grpc.gap",
    concept: "net.grpc",
    slot: "gr-calls",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const n = rng.int(130, 16000);
        const right = hex(varint(n));
        const program = lines([
          "def varint(n):",
          "    out = bytearray()",
          "    while n > 127:",
          "        out.append(____)",
          "        n >>= 7",
          "    out.append(n)",
          "    return bytes(out)",
          "",
          "",
          `print(varint(${n}).hex(" "))`,
        ]);
        const using = (f: (n: number) => number) => {
          const out: number[] = [];
          let m = n;
          while (m > 127) {
            out.push(f(m));
            m >>= 7;
          }
          return hex([...out, m]);
        };
        return gapOf(
          rng,
          program,
          { fill: "n & 127 | 128", prints: right },
          [
            { fill: "n & 127", prints: using((m) => m & 127) },
            { fill: "n >> 7 & 127", prints: using((m) => (m >> 7) & 127) },
            { fill: "n & 128 | 127", prints: using((m) => (m & 128) | 127) },
            { fill: "n >> 7 & 127 | 128", prints: using((m) => ((m >> 7) & 127) | 128) },
          ],
          {
            explanation: `Each byte but the last takes the seven lowest bits, \`n & 127\`, and sets the top bit, \`| 128\`, to say that another follows. For ${n} that gives ${right}.`,
            hints: [
              "The lowest seven bits are written first.",
              "What does the top bit of a byte that is not the last say?",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "net.grpc.decode",
    concept: "net.grpc",
    slot: "gr-calls",
    seconds: 100,
    difficulty: 0.75,
    make(rng) {
      const low = rng.int(0, 60);
      const high = rng.int(1, 12);
      const n = high * 128 + low;
      return number(
        `A Protocol Buffers integer is written in the two bytes ${128 + low} and ${high}, in decimal. Which number is it?`,
        n,
        {
          check: `(${128 + low} & 127) | (${high} << 7)`,
          explanation: `The top bit of the first byte only says that another follows; without it, ${128 + low} − 128 = ${low}. The second byte counts in 128s: ${high} × 128 = ${high * 128}. Together ${n}.`,
          hints: [
            "Take the marking bit, 128, off the first byte.",
            "The second byte holds the higher seven bits, so it counts in 128s.",
          ],
        },
      );
    },
  }),
  short({
    id: "net.grpc.message-size",
    concept: "net.grpc",
    slot: "gr-calls",
    seconds: 100,
    difficulty: 0.75,
    make(rng) {
      const item = rng.pick(["kite", "string", "tail", "reel", "spool", "flag"]);
      const count = rng.pick([rng.int(1, 127), rng.int(128, 9999)]);
      const size = 2 + item.length + 1 + varint(count).length;
      return number(
        `\`message Order { string item = 1; int32 count = 2; }\`. A field's number and type take one byte here, text is written after one byte for its length, and a number takes a byte for each seven bits. How many bytes is the order of ${count} with the item "${item}"?`,
        size,
        {
          check: `1 + 1 + len("${item}") + 1 + max(1, -(-(${count}).bit_length() // 7))`,
          explanation: `The item takes 1 for its number and type, 1 for its length and ${item.length} letters. The count takes 1 and then ${varint(count).length}, since ${count} is ${count > 127 ? "more" : "no more"} than 127. That is ${size} bytes, and no names among them.`,
          hints: ["Take the two fields one after the other.", "Does the count fit in seven bits?"],
        },
      );
    },
  }),
  short({
    id: "net.grpc.key",
    concept: "net.grpc",
    slot: "gr-calls",
    seconds: 80,
    make(rng) {
      const field = rng.int(1, 15);
      const type = rng.pick([0, 2]);
      const key = field * 8 + type;
      const ask = rng.int(0, 1) === 1;
      return ask
        ? number(
            `The byte before a value in a Protocol Buffers message holds the field's number, shifted left by three bits, and the wire type in the last three. What is that byte, in decimal, for field ${field} with wire type ${type}?`,
            key,
            {
              check: `${field} << 3 | ${type}`,
              explanation: `Shifting by three bits multiplies by 8: ${field} × 8 = ${field * 8}, and the wire type adds ${type}: ${key}.`,
              hints: ["A shift by one bit doubles a number.", "The wire type goes into the three bits left empty."],
            },
          )
        : number(
            `The byte before a value in a Protocol Buffers message holds the field's number, shifted left by three bits, and the wire type in the last three. The byte is ${key}. Which field's value follows?`,
            field,
            {
              check: `${key} >> 3`,
              explanation: `Dropping the last three bits divides by 8 and leaves the remainder out: ${key} is ${field} × 8 + ${type}, so it is field ${field}, with wire type ${type}.`,
              hints: ["Take the last three bits away.", "How many whole eights are in it?"],
            },
          );
    },
  }),
];

export const generators = generated(templates);

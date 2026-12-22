import "server-only";
import { amount, lines, reads, term, typedNumber, typedOutput, writes } from "@/content/networking";

const EVENTS = { concept: "net.sse", slot: "ss-events" };
const READING = { concept: "net.sse", slot: "ss-reading" };
const BOTH = { concept: "net.websockets", slot: "ws-both" };
const CARE = { concept: "net.websockets", slot: "ws-care" };
const CALLS = { concept: "net.grpc", slot: "gr-calls" };

/** The questions written for streaming, each served as written. */
export const questions = [
  // Server-sent events.
  term(
    { ...EVENTS, id: "ss-end", seconds: 25 },
    "In a `text/event-stream`, what marks the end of an event?",
    "a blank line",
    ["a full stop", "the end of a chunk", "a closing brace"],
    {
      accept: ["an empty line", "blank line", "two newlines", "empty line"],
      explanation:
        "A blank line, which is two newlines in a row. A chunk's end means nothing, since the network cuts the stream where it likes.",
      hints: ["The marker is in the text itself.", "It is a line with nothing in it."],
    },
  ),
  term(
    { ...EVENTS, id: "ss-faster", seconds: 40 },
    "A model needs ten seconds for a reply. The API begins to stream it. What becomes shorter: the time to the first word, the time to the last, or both?",
    "the first",
    ["the last", "both", "neither"],
    {
      accept: ["the time to the first word", "first", "the first word", "time to the first word"],
      explanation:
        "The first words are sent as soon as they are made. The last word is made no sooner than before, so the whole still takes ten seconds.",
      hints: ["Does streaming make the model work faster?", "What was the reader waiting for before?"],
    },
  ),
  term(
    { ...READING, id: "ss-last-id", seconds: 40 },
    "An `EventSource` lost its connection and connects again by itself. How does the server learn which events the browser has already had?",
    "the Last-Event-ID header",
    ["a cookie", "the address of the page", "it cannot"],
    {
      accept: ["Last-Event-ID", "from the Last-Event-ID header", "a Last-Event-ID header"],
      explanation:
        "The browser remembers the last `id:` it was sent and gives it back in `Last-Event-ID`. A server that keeps its recent events can go on from the next one.",
      hints: ["Events may carry an id.", "The browser sends the last one back."],
    },
  ),
  reads(
    { ...READING, id: "ss-split", seconds: 60 },
    lines([
      'held = ""',
      "seen = []",
      'for chunk in ["data: a\\n", "\\ndata: b\\n\\nda", "ta: c\\n"]:',
      "    held += chunk",
      '    *blocks, held = held.split("\\n\\n")',
      "    seen += blocks",
      "print(len(seen), repr(held))",
    ]),
    "2 'data: c\\n'",
    ["3 ''", "2 ''", "3 'data: c\\n'"],
    {
      explanation:
        "The first event ends when the second chunk brings its blank line, and b ends in that chunk too. c has only one newline after it, so it is not finished and is still held.",
      hints: ["Join the three chunks and look for blank lines.", "What stands after the last blank line?"],
    },
  ),
  typedOutput(
    { ...READING, id: "ss-lines", seconds: 90 },
    lines([
      'block = "event: note\\n: still here\\ndata: red\\ndata: kite"',
      "data = []",
      'event = "message"',
      'for line in block.split("\\n"):',
      '    field, _, value = line.partition(":")',
      '    if field == "data":',
      "        data.append(value.strip())",
      '    elif field == "event":',
      "        event = value.strip()",
      'print(event, "|".join(data), len(data))',
    ]),
    "note red|kite 2",
    {
      explanation:
        "The line that begins with a colon has an empty field name, so it is a comment and nothing happens. The two data lines are both parts of the one event's text.",
      hints: ["What is before the colon in the second line?", "How many lines are named data?"],
    },
  ),
  writes(
    { ...EVENTS, id: "ss-format", difficulty: 0.5 },
    "Write `format_event(data, event=None, id=None)`, which returns the text of one server-sent event. `data` may have several lines, and each needs a `data: ` of its own. Put the `event: ` line first and then the `id: ` line, when they are given; an id of 0 is an id. End with a blank line.",
    {
      fileName: "events.py",
      starterCode: `def format_event(data, event=None, id=None):
    """Return data as the text of one server-sent event."""
    return f"data: {data}\\n"
`,
      tests: `def test_plain():
    expect_equal(format_event("hello"), "data: hello\\n\\n")


def test_several_lines():
    expect_equal(format_event("red\\nkite"), "data: red\\ndata: kite\\n\\n")
    expect_equal(format_event("a\\n\\nb"), "data: a\\ndata: \\ndata: b\\n\\n")


def test_with_a_name_and_an_id():
    expect_equal(format_event("3", event="done", id=7), "event: done\\nid: 7\\ndata: 3\\n\\n")
    expect_equal(format_event("x", id=0), "id: 0\\ndata: x\\n\\n")


def test_empty_data():
    expect_equal(format_event("", event="ping"), "event: ping\\ndata: \\n\\n")
`,
      solution: `def format_event(data, event=None, id=None):
    """Return data as the text of one server-sent event."""
    rows = []
    if event is not None:
        rows.append(f"event: {event}")
    if id is not None:
        rows.append(f"id: {id}")
    rows += [f"data: {line}" for line in data.split("\\n")]
    return "\\n".join(rows) + "\\n\\n"
`,
      hints: [
        "A newline inside the data would end the line, and two would end the event, so split the data first.",
        "Collect the lines in a list, join them, and add the blank line at the end.",
        "0 counts as false, so compare the id with None.",
      ],
    },
  ),
  writes(
    { ...READING, id: "ss-reader", difficulty: 1 },
    'Write the class `EventReader`, which a client feeds with chunks of text as they come. `push(chunk)` returns an array of the events that the chunk has completed, in order, each `{ event, data }`. The event is `"message"` when the server gives no name. One space after the colon does not belong to the value. Data lines of one event are joined with a newline, a line that begins with a colon is a comment, other fields are ignored, and a block with no data line gives no event.',
    {
      fileName: "reader.ts",
      starterCode: `type ServerEvent = { event: string; data: string };

class EventReader {
  push(chunk: string): ServerEvent[] {
    return [{ event: "message", data: chunk.replace("data: ", "").trim() }];
  }
}
`,
      tests: `test("one event in one chunk", () => {
  expectEqual(new EventReader().push("data: hello\\n\\n"), [{ event: "message", data: "hello" }]);
});

test("an event in several chunks", () => {
  const reader = new EventReader();
  expectEqual(reader.push("da"), []);
  expectEqual(reader.push("ta: red"), []);
  expectEqual(reader.push(" kite\\n"), []);
  expectEqual(reader.push("\\n"), [{ event: "message", data: "red kite" }]);
});

test("several events in one chunk, and the start of another", () => {
  const reader = new EventReader();
  expectEqual(reader.push("data: a\\n\\nevent: done\\ndata: 3\\n\\ndata: b"), [
    { event: "message", data: "a" },
    { event: "done", data: "3" },
  ]);
  expectEqual(reader.push("c\\n\\n"), [{ event: "message", data: "bc" }]);
});

test("several data lines, and only one space dropped", () => {
  expectEqual(new EventReader().push("data: a\\ndata:  b\\ndata:c\\ndata:\\n\\n"), [
    { event: "message", data: "a\\n b\\nc\\n" },
  ]);
});

test("comments, other fields and blocks without data", () => {
  expectEqual(new EventReader().push(": still here\\n\\nid: 7\\n: x\\ndata: y: z\\n\\nevent: ping\\n\\n"), [
    { event: "message", data: "y: z" },
  ]);
});
`,
      solution: `type ServerEvent = { event: string; data: string };

class EventReader {
  held = "";

  push(chunk: string): ServerEvent[] {
    const blocks = (this.held + chunk).split("\\n\\n");
    this.held = blocks.pop() ?? "";
    return blocks.flatMap((block) => {
      let event = "message";
      const data: string[] = [];
      for (const line of block.split("\\n")) {
        const colon = line.indexOf(":");
        const value = line.slice(colon + 1).replace(/^ /, "");
        if (line.startsWith("data:")) data.push(value);
        if (line.startsWith("event:")) event = value;
      }
      return data.length > 0 ? [{ event, data: data.join("\\n") }] : [];
    });
  }
}
`,
      hints: [
        "Keep what is left after the last blank line in a property, and put the next chunk after it.",
        "split gives everything before the first blank line, between them and after the last; the last piece is not finished.",
        "The value is everything after the first colon, less one space, so it may hold colons itself.",
      ],
    },
  ),

  // WebSockets.
  term(
    { ...BOTH, id: "ws-status", seconds: 30 },
    "With which status does a server agree to turn an HTTP request into a WebSocket?",
    "101",
    ["200", "201", "426"],
    {
      accept: ["101 Switching Protocols"],
      explanation:
        "101 Switching Protocols. It is the last HTTP on that connection, which from then on carries WebSocket messages.",
      hints: ["It is neither a success nor a failure of the usual kind.", "It begins with a 1."],
    },
  ),
  term(
    { ...BOTH, id: "ws-tokens", seconds: 45 },
    "An API takes a prompt and sends back a model's reply word by word, once. Which is the simplest thing that fits: a plain reply, server-sent events or a WebSocket?",
    "server-sent events",
    ["a plain reply", "a WebSocket", "a request each second"],
    {
      accept: ["SSE", "server sent events", "an event stream"],
      explanation:
        "The client speaks once and then only listens, and the reply comes in pieces: one response that stays open. A WebSocket would also carry it, with more to look after.",
      hints: ["How often does the client speak?", "The reply is made in pieces."],
    },
  ),
  term(
    { ...CARE, id: "ws-dead", seconds: 40 },
    "A phone with an open WebSocket goes into a tunnel, and no one is told. How does the server find out?",
    "an unanswered ping",
    ["a 404 reply", "a closing message", "the DNS record expires"],
    {
      accept: ["a ping goes unanswered", "pings", "a ping without an answer", "no answer to a ping"],
      explanation:
        "Silence looks the same as having nothing to say, so the server asks: it sends a ping now and then, and gives up when no pong comes back in time.",
      hints: ["A connection with nothing to say is just as quiet.", "The server has to ask."],
    },
  ),
  term(
    { ...CARE, id: "ws-room", seconds: 45 },
    "A chat runs on four server processes, and each sends a message only to the sockets it holds itself. Who gets a message from Asha?",
    "those on Asha's process",
    ["everyone", "nobody", "those on the other three"],
    {
      accept: ["people on the same process", "only those on the same process", "about a quarter of the people"],
      explanation:
        "A WebSocket belongs to the process that accepted it, and no process can write to another's. The four need something they share, such as Redis, to pass messages between them.",
      hints: ["Where does a socket live?", "Can one process write to another's connections?"],
    },
  ),
  reads(
    { ...BOTH, id: "ws-loop", seconds: 70 },
    lines([
      "from fastapi import FastAPI, WebSocket",
      "from fastapi.testclient import TestClient",
      "",
      "app = FastAPI()",
      "",
      "",
      '@app.websocket("/best")',
      "async def best(socket: WebSocket):",
      "    await socket.accept()",
      "    high = 0",
      "    async for text in socket.iter_text():",
      "        high = max(high, int(text))",
      "        await socket.send_text(str(high))",
      "",
      "",
      'with TestClient(app).websocket_connect("/best") as one:',
      '    for n in ["4", "9", "2"]:',
      "        one.send_text(n)",
      "        print(one.receive_text())",
    ]),
    "4\n9\n9",
    ["4\n9\n2", "9\n9\n9", "4\n4\n4"],
    {
      explanation:
        "The handler runs once for the whole connection, so high lasts from message to message: 4, then 9, and 2 does not beat it.",
      hints: ["How many times does best run?", "Is high set back to 0 between messages?"],
    },
  ),
  typedNumber(
    { ...BOTH, id: "ws-overhead", seconds: 90, difficulty: 0.25 },
    "A game sends 20 messages a second for a minute. As requests, each would carry 500 bytes of headers; over a WebSocket, each carries 6 bytes beside its text. How many bytes does the WebSocket save in that minute?",
    592800,
    {
      check: "20 * 60 * (500 - 6)",
      explanation:
        "20 × 60 = 1200 messages, and each saves 500 − 6 = 494 bytes: 592,800 in all, more than half a megabyte for every player.",
      hints: ["How many messages in the minute?", "What does each one save?"],
    },
  ),
  writes(
    { ...CARE, id: "ws-chat-room", difficulty: 0.75 },
    'Write a chat room: a FastAPI app `app` with a WebSocket at `/room`, whose first message from each client is its name. Everyone in the room, the newcomer too, is then sent `"<name> is here"`. Each later text is sent to everyone as `"<name>: <text>"`. When someone leaves, those still there are sent `"<name> has left"`. Nobody hears anything from before they gave their name.',
    {
      fileName: "room.py",
      starterCode: `from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()
people = {}


@app.websocket("/room")
async def room(socket: WebSocket):
    await socket.accept()
    try:
        while True:
            text = await socket.receive_text()
            await socket.send_text(text)
    except WebSocketDisconnect:
        pass
`,
      tests: `from fastapi.testclient import TestClient


def test_one_alone():
    with TestClient(app).websocket_connect("/room") as asha:
        asha.send_text("asha")
        expect_equal(asha.receive_text(), "asha is here")
        asha.send_text("hello?")
        expect_equal(asha.receive_text(), "asha: hello?")


def test_two_hear_each_other():
    with TestClient(app) as client, client.websocket_connect("/room") as asha:
        asha.send_text("asha")
        expect_equal(asha.receive_text(), "asha is here")
        asha.send_text("one")
        expect_equal(asha.receive_text(), "asha: one")
        with client.websocket_connect("/room") as ravi:
            ravi.send_text("ravi")
            expect_equal(ravi.receive_text(), "ravi is here")
            expect_equal(asha.receive_text(), "ravi is here")
            ravi.send_text("hi")
            expect_equal([asha.receive_text(), ravi.receive_text()], ["ravi: hi", "ravi: hi"])
            asha.send_text("welcome")
            expect_equal([asha.receive_text(), ravi.receive_text()], ["asha: welcome", "asha: welcome"])
        expect_equal(asha.receive_text(), "ravi has left")
        asha.send_text("bye")
        expect_equal(asha.receive_text(), "asha: bye")


def test_the_room_is_empty_again():
    with TestClient(app).websocket_connect("/room") as mina:
        mina.send_text("mina")
        expect_equal(mina.receive_text(), "mina is here")
        mina.send_text("anyone?")
        expect_equal(mina.receive_text(), "mina: anyone?")
`,
      solution: `from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()
people = {}


async def tell(text):
    for socket in list(people):
        await socket.send_text(text)


@app.websocket("/room")
async def room(socket: WebSocket):
    await socket.accept()
    name = await socket.receive_text()
    people[socket] = name
    await tell(f"{name} is here")
    try:
        while True:
            await tell(f"{name}: {await socket.receive_text()}")
    except WebSocketDisconnect:
        del people[socket]
        await tell(f"{name} has left")
`,
      hints: [
        "Keep the sockets of those in the room in something every connection's handler can see.",
        "The first receive is the name; add the socket to the room only after it.",
        "When a client leaves, receive_text raises WebSocketDisconnect. Take the socket out before telling the others.",
      ],
    },
  ),

  // gRPC.
  term(
    { ...CALLS, id: "gr-file", seconds: 35 },
    "In gRPC, what do a client in Go and a server in Python share, from which the code of both is written?",
    "a .proto file",
    ["a JSON example", "the server's source", "a web page of documentation"],
    {
      accept: [".proto file", "the .proto file", "a proto file", "proto file"],
      explanation:
        "The .proto file names the calls and the messages with their fields, types and numbers. A tool writes the code for each language from it, so the two sides cannot disagree about a type.",
      hints: ["It describes messages and services.", "It belongs to neither language."],
    },
  ),
  term(
    { ...CALLS, id: "gr-names", seconds: 40 },
    "A Protocol Buffers message is sent. By what does the receiver know which field a value belongs to?",
    "the field's number",
    ["the field's name", "its place in the message", "its type"],
    {
      accept: ["its number", "the number", "field number", "the field number"],
      explanation:
        "Each value is written after its field's number and wire type. Names are only in the .proto file, which keeps messages small and lets a field be renamed, but never renumbered.",
      hints: ["Look at what follows the equals sign in a .proto file.", "Names would take many bytes."],
    },
  ),
  term(
    { ...CALLS, id: "gr-unknown", seconds: 40 },
    "A new server adds field 4 to its reply. What does an old client, which knows only fields 1 to 3, do with it?",
    "skips it",
    ["fails with an error", "reads it as field 3", "asks for the .proto file"],
    {
      accept: ["it skips it", "ignores it", "it ignores it", "skip it"],
      explanation:
        "The wire type says how long the value is, so the client can step over a number it does not know. That is what lets servers and clients be updated at different times.",
      hints: [
        "The bytes say how long the value is, even to one who does not know it.",
        "Old and new must work side by side.",
      ],
    },
  ),
  term(
    { ...CALLS, id: "gr-over", seconds: 30 },
    "Which version of HTTP does gRPC run on, using one stream for each call?",
    "HTTP/2",
    ["HTTP/1.1", "HTTP/3", "none: it uses UDP"],
    {
      accept: ["2", "version 2", "HTTP 2"],
      explanation:
        "HTTP/2, whose streams let many calls, and streams of messages in both directions, share one connection.",
      hints: ["It needs streams.", "They came with the version that cut messages into frames."],
    },
  ),
  amount(
    { ...CALLS, id: "gr-varint-small", seconds: 45 },
    "A Protocol Buffers integer has seven bits of the number in each byte. How many bytes does the value 1000 take?",
    2,
    [1, 3, 4],
    {
      check: "-(-(1000).bit_length() // 7)",
      explanation:
        "Two bytes hold 14 bits, enough for numbers up to 16,383, and one holds only up to 127. 1000 needs 10 bits.",
      hints: ["What is the largest number that 7 bits hold?", "And 14 bits?"],
    },
  ),
  typedNumber({ ...CALLS, id: "gr-decode", seconds: 100 }, "What number does this program print?", 150, {
    code: lines([
      'data = bytes.fromhex("96 01")',
      "value = 0",
      "for place, byte in enumerate(data):",
      "    value |= (byte & 127) << (7 * place)",
      "print(value)",
    ]),
    run: { value: "value" },
    explanation:
      "0x96 is 150 in decimal, and without its top bit it is 22. 0x01 is 1, shifted by 7 places, which is 128. Together 128 + 22 = 150, so 150 takes two bytes, though it would fit in one without the marking bits.",
    hints: ["Write 0x96 in binary and take away the top bit.", "The second byte counts in 128s."],
  }),
  writes(
    { ...CALLS, id: "gr-read-message", difficulty: 0.75 },
    "Write `read_message(data)`, which reads the bytes of a Protocol Buffers message whose fields have wire type 0 (a varint) or 2 (a length, as a varint, and then that many bytes). Return a dict from each field's number to its value, an int for type 0 and `bytes` for type 2. A field that comes twice keeps its last value. Raise `ValueError` for any other wire type.",
    {
      fileName: "wire.py",
      starterCode: `def read_message(data):
    """Return a dict from field numbers to values."""
    fields = {}
    for i in range(0, len(data), 2):
        fields[data[i] >> 3] = data[i + 1]
    return fields
`,
      tests: `def test_small_numbers():
    expect_equal(read_message(bytes.fromhex("08 05 10 7f")), {1: 5, 2: 127})


def test_a_number_of_several_bytes():
    expect_equal(read_message(bytes.fromhex("10 ac 02")), {2: 300})
    expect_equal(read_message(bytes.fromhex("08 ff ff ff ff 0f 10 01")), {1: 2**32 - 1, 2: 1})


def test_text_and_numbers():
    data = bytes.fromhex("0a 04") + b"kite" + bytes.fromhex("10 ac 02")
    expect_equal(read_message(data), {1: b"kite", 2: 300})


def test_long_text_and_large_field_numbers():
    long = b"k" * 200
    expect_equal(read_message(bytes.fromhex("0a c8 01") + long), {1: long})
    expect_equal(read_message(bytes.fromhex("80 01 07")), {16: 7})


def test_empty_things():
    expect_equal(read_message(b""), {})
    expect_equal(read_message(bytes.fromhex("0a 00 10 00")), {1: b"", 2: 0})


def test_the_last_value_wins():
    expect_equal(read_message(bytes.fromhex("08 01 08 02")), {1: 2})


def test_another_wire_type():
    with expect_raises(ValueError):
        read_message(bytes.fromhex("0d 00 00 80 3f"))
`,
      solution: `def read_varint(data, at):
    """Return the number that starts at an index, and the index after it."""
    value = shift = 0
    while True:
        byte = data[at]
        value |= (byte & 127) << shift
        at += 1
        shift += 7
        if byte < 128:
            return value, at


def read_message(data):
    """Return a dict from field numbers to values."""
    fields = {}
    at = 0
    while at < len(data):
        key, at = read_varint(data, at)
        value, at = read_varint(data, at)
        if key & 7 == 2:
            length = value
            value = data[at : at + length]
            at += length
        elif key & 7 != 0:
            raise ValueError(f"wire type {key & 7} is not one of 0 and 2")
        fields[key >> 3] = value
    return fields
`,
      hints: [
        "Write a function that reads one varint from an index and gives back the value and the index after it. You need it for keys, numbers and lengths.",
        "The key is a varint too: its last three bits are the wire type, and the rest is the field's number.",
        "In a varint, a byte below 128 is the last. Each byte adds its seven low bits, shifted 7 further than the one before.",
      ],
    },
  ),
];

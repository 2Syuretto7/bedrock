import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "net-streaming",
  title: "Streaming",
  dek: "A language model writes for ten seconds, and nobody wants to look at an empty page for nine of them. Learn to send a reply in pieces as they are made and to read them however the network cuts them, to hold a connection open on which either side may speak, and what programs inside a data centre use with each other in place of JSON.",
  minutes: 55,
  teaches: [
    {
      id: "net.sse",
      title:
        "Server-sent events: one ordinary HTTP response, of type text/event-stream, that stays open while the server writes events to it, each a few lines such as data: hello, with event: and id: if wanted, ended by a blank line; the first words arrive as soon as they are made, though the whole takes no less time; chunks cut the stream anywhere, even inside a character, so a client keeps what it has until a blank line has come; EventSource in a browser does this and reconnects by itself with Last-Event-ID, but only sends GET, so an API that takes a POST is read from response.body; and something between that buffers, or a time limit, undoes it",
    },
    {
      id: "net.websockets",
      title:
        "WebSockets: a GET that asks to upgrade is answered 101, and from then on the TCP connection carries messages both ways, each whole, text or binary, with no request to wait for and no headers on each; good for chat, games and shared editing, where the client speaks often too, and more than is needed when only the server speaks; the program must do what HTTP did for it, find out that the other side has gone, by pings, connect again after a pause and say what was missed; and each connection lives in one server process, so with several, a message for everyone goes through something they share",
    },
    {
      id: "net.grpc",
      title:
        "gRPC: a .proto file lists a service's calls and the messages they take and give, and code for client and server is generated from it in many languages, so a call to another machine looks like a function call and is type-checked; messages are Protocol Buffers, binary, with each field written as its number and type and then its value, and small whole numbers in one byte, so field names are never sent and numbers must never be reused; it runs on HTTP/2, with calls that stream either way or both, a deadline that is passed along and status codes of its own; and browsers cannot speak it directly, so it stays behind the public, JSON API",
    },
  ],
  requires: ["net.http", "net.server", "ts.fetch", "net.http-versions"],
  revisits: [
    "net.transport",
    "py.generators",
    "ts.concurrency",
    "sys.bitwise",
    "sys.utf8",
    "net.rest",
    "net.validation",
    "net.sockets",
  ],
  links: [
    {
      type: "applies",
      from: "net.transport",
      to: "net.sse",
      note: "TCP is a stream of bytes with no marks in it, so a protocol on top must say where each message ends; here a blank line does.",
    },
    {
      type: "contrasts",
      from: "net.sse",
      to: "net.websockets",
      note: "An event stream is one response from the server, and plain HTTP all the way; a WebSocket leaves HTTP behind, and either side may speak at any time.",
    },
    {
      type: "contrasts",
      from: "net.rest",
      to: "net.grpc",
      note: "REST names things and acts on them with a few methods anyone can guess; gRPC names the calls themselves, and both sides need the file that describes them.",
    },
  ],
  tries: [
    {
      id: "nr-try-server",
      fileName: "say.py",
      code: 'from fastapi import FastAPI\nfrom fastapi.responses import StreamingResponse\nfrom fastapi.testclient import TestClient\n\napp = FastAPI()\n\n\ndef events(text):\n    words = text.split()\n    for word in words:\n        yield f"data: {word}\\n\\n"\n    yield f"event: done\\ndata: {len(words)}\\n\\n"\n\n\n@app.get("/say")\ndef say(text: str):\n    return StreamingResponse(events(text), media_type="text/event-stream")\n\n\nwith TestClient(app).stream("GET", "/say", params={"text": "red kites fly"}) as reply:\n    print(reply.status_code, reply.headers["content-type"])\n    for line in reply.iter_lines():\n        print(repr(line))\n',
    },
    {
      id: "nr-try-chat",
      fileName: "chat.py",
      code: 'from fastapi import FastAPI, WebSocket, WebSocketDisconnect\nfrom fastapi.testclient import TestClient\n\napp = FastAPI()\n\n\n@app.websocket("/count")\nasync def count(socket: WebSocket):\n    await socket.accept()\n    total = 0\n    try:\n        while True:\n            text = await socket.receive_text()\n            total += len(text.split())\n            await socket.send_json({"words": total})\n    except WebSocketDisconnect:\n        print("gone, after", total, "words")\n\n\nwith TestClient(app).websocket_connect("/count") as socket:\n    for text in ["red kites", "fly", "high over the lake"]:\n        socket.send_text(text)\n        print(socket.receive_json())\n',
    },
    {
      id: "nr-try-varint",
      fileName: "wire.py",
      code: 'import json\n\n\ndef varint(n):\n    out = bytearray()\n    while n > 127:\n        out.append(n & 127 | 128)\n        n >>= 7\n    out.append(n)\n    return bytes(out)\n\n\ndef key(number, wire_type):\n    return varint(number << 3 | wire_type)\n\n\n# message Order { string item = 1; int32 count = 2; }\ntext = "kite".encode()\nmessage = key(1, 2) + varint(len(text)) + text + key(2, 0) + varint(300)\nprint(message.hex(" "), len(message))\nprint(len(json.dumps({"item": "kite", "count": 300})))\n',
    },
  ],
});

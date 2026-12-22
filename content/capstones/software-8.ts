import type { CapstoneSpec } from "./types";
/**
 * Mini-capstone for Networking and web APIs: six programs, four in Python
 * and two in TypeScript, each marked by its tests, as the module's code
 * questions are, around one thing every lab builds, an API in front of a
 * model, from the packets that carry a request to the client that asks
 * again when no reply comes. The page has no sockets, so the first part is
 * given the bytes as they would arrive; the server is a real FastAPI app,
 * asked by its own test client; and the client in TypeScript is given a
 * stand-in for fetch, and a sleep that takes no time. Every value the tests
 * expect was worked out by the model programs, in Python 3.14 and Node.js,
 * and tests/unit/capstone.test.ts runs them again;
 * tests/unit/harness.test.ts runs the Python ones as the page does.
 */
export const software8: CapstoneSpec = {
  id: "software-8",
  kind: "mini",
  title: "An API in front of a model, from the packets to the client",
  module: "software-8",
  closes: [
    "net.layers",
    "net.transport",
    "net.sockets",
    "net.dns",
    "net.http",
    "net.tls",
    "net.http-versions",
    "ts.values",
    "ts.objects",
    "ts.types",
    "ts.narrowing",
    "ts.generics",
    "ts.promises",
    "ts.concurrency",
    "ts.fetch",
    "net.rest",
    "net.idempotency",
    "net.server",
    "net.validation",
    "net.sse",
    "net.websockets",
    "net.grpc",
    "net.sessions",
    "net.tokens",
    "net.cors",
    "net.oauth",
    "net.latency",
    "net.caching",
    "net.rate-limits",
    "net.retries",
  ],
  minutes: 210,
  dek: "Route packets and put a request together from the pieces that arrive, say how long a page takes, write a server that checks, limits and never does a thing twice, let the right people in, and build the client in TypeScript that reads its stream and tries again with care.",
  brief: [
    "This mini-capstone closes the Networking and web APIs module. It asks you to write, unaided, six programs around one thing every lab builds: an API in front of a model. You follow a request from the packets that carry it to the handler that answers it, decide who may ask and how often, and write the client that reads the answer as it comes and asks again when it does not.",
    "Four parts are in Python and two in TypeScript. The page has no sockets, so the first part is given the bytes as they would arrive. The server is a real FastAPI app, which its tests ask through FastAPI's own test client. The client in TypeScript is given a stand-in for `fetch` and a sleep that takes no time, so its tests need no network.",
    "There are six parts:",
    "1. **From packets to a request.** The next hop for a packet, a TCP stream put back in order, and HTTP requests read out of it, whatever sizes the pieces come in.\n2. **How long a page takes.** Names looked up and remembered for as long as they may be, the round trips of each version of HTTP, and what a slow one per cent does to a page.\n3. **The server.** An API for jobs that a model will run: resources, checked bodies, keys that keep a job from being made twice, versions, and a limit for each caller.\n4. **Who is asking.** Passwords and sessions, signed tokens, signing in with another service, and which sites may read a reply.\n5. **Words as they come.** In TypeScript: events read out of a stream and given a type that can be trusted, and the same news as a binary message and over a WebSocket.\n6. **A client that behaves.** In TypeScript: time limits, tries with pauses, keys, a limit on what is under way, and one request where two would be the same.",
    "Set aside about three and a half hours. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like. The tests call your functions and classes directly, so each must have exactly the name and parameters the part asks for.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "wire",
      title: "From packets to a request",
      prompt: [
        "Three small programs stand between a cable and a handler: a router sends each packet on, TCP puts the bytes back in order, and a web server finds the requests in them. Write the heart of each.",
        '`next_hop(table, address)` is given a router\'s table, a dict from prefixes such as `"10.4.0.0/16"` to the neighbour that packets for it go to, and an IPv4 address as text. Return the neighbour of the longest prefix that holds the address, or `None` if none does.',
        "`Incoming(first)` is the receiving end of a TCP connection whose first byte of data has the sequence number `first`. `segment(seq, data)` takes the segment whose first byte has the number `seq`, and returns the bytes that the program may read now and could not before, perhaps none. Segments may come in any order, more than once, and cut differently the second time, so that they overlap. `ack` is always the number of the next byte needed. The numbers do not wrap round.",
        '`Requests()` reads HTTP/1.1 requests from a connection that is kept open. `feed(data)` takes the next bytes, in whatever pieces they come, and returns the list of the requests that they complete, in order. Each is a dict: `"method"` and `"path"` as text, `"headers"`, a dict whose names are in lower case and whose values have no spaces around them, and `"body"`, as bytes. Lines end with `\\r\\n`. A body is as long as `Content-Length` says; or, with `Transfer-Encoding: chunked`, comes as chunks, each its length in hexadecimal on a line of its own, that many bytes and another `\\r\\n`, up to a chunk of length 0, which is followed by an empty line. With neither header the body is empty.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "wire.py",
        starterCode: `def next_hop(table, address):
    for prefix, neighbour in table.items():
        if address.startswith(prefix.split("/")[0]):
            return neighbour
    return None


class Incoming:
    def __init__(self, first):
        self.ack = first

    def segment(self, seq, data):
        self.ack += len(data)
        return data


class Requests:
    def feed(self, data):
        head, _, body = data.partition(b"\\r\\n\\r\\n")
        line, *rest = head.decode().split("\\r\\n")
        method, path, _ = line.split(" ")
        headers = dict(one.split(": ") for one in rest)
        return [{"method": method, "path": path, "headers": headers, "body": body}]
`,
        tests: `import random

TABLE = {
    "0.0.0.0/0": "isp",
    "10.0.0.0/8": "office",
    "10.4.0.0/16": "lab",
    "10.4.128.0/17": "cluster",
    "10.4.200.7/32": "printer",
}


def test_the_longest_prefix_wins():
    hops = [next_hop(TABLE, a) for a in ["10.9.1.1", "10.4.1.1", "10.4.129.1", "10.4.200.7", "93.184.216.34"]]
    expect_equal(hops, ["office", "lab", "cluster", "printer", "isp"])


def test_a_prefix_that_ends_inside_a_byte():
    table = {"192.168.16.0/20": "a", "192.168.0.0/18": "b"}
    hops = [next_hop(table, "192.168." + a) for a in ["15.255", "16.0", "31.255", "32.0", "63.1", "64.0"]]
    expect_equal(hops, ["b", "a", "a", "b", "b", None])


def test_the_order_of_the_table_does_not_matter():
    turned = dict(reversed(TABLE.items()))
    expect_equal([next_hop(turned, a) for a in ["10.4.200.7", "10.4.200.8"]], ["printer", "cluster"])


def test_segments_in_order():
    end = Incoming(1000)
    expect_equal([end.segment(1000, b"GET "), end.ack, end.segment(1004, b"/"), end.ack], [b"GET ", 1004, b"/", 1005])


def test_a_gap_is_waited_for():
    end = Incoming(1)
    expect_equal([end.segment(4, b"def"), end.ack, end.segment(9, b"i"), end.ack], [b"", 1, b"", 1])
    expect_equal([end.segment(1, b"abc"), end.ack], [b"abcdef", 7])
    expect_equal([end.segment(7, b"gh"), end.ack], [b"ghi", 10])


def test_what_comes_again_is_not_read_again():
    end = Incoming(0)
    end.segment(0, b"abcd")
    expect_equal([end.segment(0, b"abcd"), end.segment(2, b"cdef"), end.segment(1, b"bc"), end.ack], [b"", b"ef", b"", 6])


def test_any_order_and_any_cuts():
    rng = random.Random(8)
    text = bytes(rng.randrange(256) for _ in range(300))
    for _ in range(20):
        pieces = []
        for _ in range(2):
            at = 0
            while at < len(text):
                size = rng.randint(1, 40)
                pieces.append((at, text[at : at + size]))
                at += size
        rng.shuffle(pieces)
        end = Incoming(5000)
        read = b"".join(end.segment(5000 + at, piece) for at, piece in pieces)
        expect_equal([read == text, end.ack], [True, 5300])


PLAIN = b"GET /jobs?status=done HTTP/1.1\\r\\nHost: api.example\\r\\nX-Key:  k1 \\r\\n\\r\\n"
POSTED = b'POST /jobs HTTP/1.1\\r\\nHost: api.example\\r\\ncontent-length: 16\\r\\n\\r\\n{"prompt": "hi"}'
CHUNKED = (
    b"PUT /files/a HTTP/1.1\\r\\nTransfer-Encoding: chunked\\r\\n\\r\\n"
    b"5\\r\\nhello\\r\\n1A\\r\\n\\r\\n0123456789\\r\\nabcdefghij\\r\\n\\r\\n0\\r\\n\\r\\n"
)
READ = [
    {"method": "GET", "path": "/jobs?status=done", "headers": {"host": "api.example", "x-key": "k1"}, "body": b""},
    {
        "method": "POST",
        "path": "/jobs",
        "headers": {"host": "api.example", "content-length": "16"},
        "body": b'{"prompt": "hi"}',
    },
    {
        "method": "PUT",
        "path": "/files/a",
        "headers": {"transfer-encoding": "chunked"},
        "body": b"hello\\r\\n0123456789\\r\\nabcdefghij\\r\\n",
    },
]


def test_a_request_without_a_body():
    expect_equal(Requests().feed(PLAIN), READ[:1])


def test_requests_that_come_together():
    expect_equal(Requests().feed(PLAIN + POSTED + CHUNKED + PLAIN), [*READ, READ[0]])


def test_requests_that_come_in_pieces():
    whole = POSTED + CHUNKED + PLAIN + POSTED
    for size in [1, 2, 3, 7, 50]:
        reader = Requests()
        got = [one for at in range(0, len(whole), size) for one in reader.feed(whole[at : at + size])]
        expect_equal(got, [READ[1], READ[2], READ[0], READ[1]])


def test_a_request_is_given_as_soon_as_it_is_whole():
    reader = Requests()
    expect_equal([reader.feed(POSTED[:-1]), reader.feed(POSTED[-1:]), reader.feed(b"")], [[], READ[1:2], []])
`,
        concepts: ["net.layers", "net.transport", "net.sockets", "net.http"],
      },
      solution: `def bits(address):
    """An IPv4 address as a whole number."""
    number = 0
    for part in address.split("."):
        number = number * 256 + int(part)
    return number


def next_hop(table, address):
    """The neighbour of the longest prefix that holds the address."""
    best, hop = -1, None
    for prefix, neighbour in table.items():
        network, length = prefix.split("/")
        free = 32 - int(length)
        if int(length) > best and bits(network) >> free == bits(address) >> free:
            best, hop = int(length), neighbour
    return hop


class Incoming:
    """The receiving end of a TCP connection."""

    def __init__(self, first):
        self.ack = first
        self.early = {}

    def segment(self, seq, data):
        """Take a segment, and give what can be read now."""
        for at, byte in enumerate(data, seq):
            if at >= self.ack:
                self.early[at] = byte
        ready = bytearray()
        while self.ack in self.early:
            ready.append(self.early.pop(self.ack))
            self.ack += 1
        return bytes(ready)


class Requests:
    """HTTP/1.1 requests, read from a stream of bytes."""

    def __init__(self):
        self.held = b""

    def feed(self, data):
        """Take the next bytes, and give the requests that are whole now."""
        self.held += data
        done = []
        while (found := self.first()) is not None:
            request, self.held = found
            done.append(request)
        return done

    def first(self):
        """The first request held and what follows it, or None if it is not whole."""
        head, end, rest = self.held.partition(b"\\r\\n\\r\\n")
        if not end:
            return None
        line, *lines = head.decode().split("\\r\\n")
        method, path, _ = line.split(" ")
        headers = {}
        for one in lines:
            name, _, value = one.partition(":")
            headers[name.lower()] = value.strip()
        if headers.get("transfer-encoding") == "chunked":
            read = self.chunks(rest)
        else:
            size = int(headers.get("content-length", 0))
            read = (rest[:size], rest[size:]) if len(rest) >= size else None
        if read is None:
            return None
        body, rest = read
        return {"method": method, "path": path, "headers": headers, "body": body}, rest

    def chunks(self, rest):
        """The body that the chunks make and what follows it, or None."""
        body = b""
        while True:
            line, end, rest = rest.partition(b"\\r\\n")
            if not end:
                return None
            size = int(line, 16)
            if len(rest) < size + 2:
                return None
            body += rest[:size]
            rest = rest[size + 2 :]
            if size == 0:
                return body, rest
`,
    },
    {
      id: "page-time",
      title: "How long a page takes",
      prompt: [
        "Before a page is there, its name has been looked up, a connection opened and secured, and every file fetched. Write the parts that say how long that takes. Every time is in milliseconds, except where it says seconds.",
        '`Resolver(ask, clock)` looks names up and remembers the answers. `ask(name)` asks a name server and returns `("A", address, ttl)`, or `("CNAME", other_name, ttl)` when the name stands for another one, or `None` when there is no such name; `clock()` is the time in seconds. `address(name)` follows the names until it has an address and returns it, or `None` when a name does not exist, or when it has followed 8 names that only stand for others. Each answer is used again, without asking, for `ttl` seconds from when it was given, and not from then on; that a name does not exist is not remembered. `API.example.com` and `api.example.com` are one name, and `ask` is given it in lower case.',
        '`page(version, trip, work, open=False)` says when the last file of a page has come. `trip` is the time of one round trip, `work` lists how long the server works on each file, in the order they are asked for, and `version` is `"1.1"`, `"2"` or `"3"`, all over TLS 1.3. A new connection costs a round trip for TCP and one for TLS, and with HTTP/3 one for both. Over 1.1 a browser opens six connections, all at the start, or fewer if there are fewer files. Each fetches one file at a time, and each file, in order, goes to the connection that is free first. Over 2 and 3 there is one connection, and every file is asked for at once and worked on at the same time. With `open=True` the connections are open already. A page of no files takes no time.',
        '`summary(latencies)` returns a dict with `"mean"`, `"p50"` and `"p99"`, where the p-th percentile is the smallest latency that at least p per cent of them are at or below. `slow_pages(latencies, parts, limit)` is the share of pages that take longer than `limit`, from 0 to 1, when each page waits for `parts` calls made at once and any call takes any of the `latencies` with the same chance.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "page_time.py",
        starterCode: `class Resolver:
    def __init__(self, ask, clock):
        self.ask = ask
        self.known = {}

    def address(self, name):
        if name not in self.known:
            kind, value, ttl = self.ask(name)
            self.known[name] = value
        return self.known[name]


def page(version, trip, work, open=False):
    return 3 * trip + sum(work)


def summary(latencies):
    mean = sum(latencies) / len(latencies)
    return {"mean": mean, "p50": mean, "p99": max(latencies)}


def slow_pages(latencies, parts, limit):
    return sum(latency > limit for latency in latencies) / len(latencies)
`,
        tests: `now = 0
asked = []
RECORDS = {
    "api.example.com": ("CNAME", "edge.cdn.example", 300),
    "edge.cdn.example": ("A", "93.184.216.34", 60),
    "lab.example": ("A", "10.4.0.1", 5),
    "a.loop.example": ("CNAME", "b.loop.example", 300),
    "b.loop.example": ("CNAME", "a.loop.example", 300),
    "lost.example": ("CNAME", "nowhere.example", 300),
}


def names():
    global now
    now = 0
    asked.clear()

    def ask(name):
        asked.append(name)
        return RECORDS.get(name)

    return Resolver(ask, lambda: now)


def test_a_name_and_a_name_that_stands_for_another():
    resolver = names()
    expect_equal([resolver.address("lab.example"), resolver.address("api.example.com")], ["10.4.0.1", "93.184.216.34"])
    expect_equal(asked, ["lab.example", "api.example.com", "edge.cdn.example"])


def test_an_answer_is_used_for_as_long_as_it_may_be():
    global now
    resolver = names()
    resolver.address("api.example.com")
    now = 59
    resolver.address("API.example.com")
    expect_equal(len(asked), 2)
    now = 60
    expect_equal(resolver.address("api.example.com"), "93.184.216.34")
    expect_equal(asked[2:], ["edge.cdn.example"])
    now = 119
    resolver.address("edge.cdn.example")
    expect_equal(len(asked), 3)
    now = 300
    resolver.address("api.example.com")
    expect_equal(asked[3:], ["api.example.com", "edge.cdn.example"])


def test_names_that_lead_nowhere():
    resolver = names()
    expect_equal([resolver.address(n) for n in ["nowhere.example", "lost.example", "a.loop.example"]], [None] * 3)
    RECORDS["nowhere.example"] = ("A", "10.0.0.9", 60)
    try:
        expect_equal([resolver.address("nowhere.example"), resolver.address("lost.example")], ["10.0.0.9"] * 2)
    finally:
        del RECORDS["nowhere.example"]


def test_one_file():
    expect_equal([page(v, 100, [20]) for v in ["1.1", "2", "3"]], [320, 320, 220])
    expect_equal([page(v, 100, [20], open=True) for v in ["1.1", "2", "3"]], [120, 120, 120])


def test_many_files():
    expect_equal([page(v, 50, [10] * 40) for v in ["1.1", "2", "3"]], [520, 160, 110])
    expect_equal([page(v, 50, [10] * 6) for v in ["1.1", "2"]], [160, 160])


def test_one_slow_file():
    work = [200, 10, 10, 10, 10, 10, 10, 10]
    expect_equal([page(v, 40, work) for v in ["1.1", "2", "3"]], [320, 320, 280])
    expect_equal(page("1.1", 40, [10] * 12 + [200]), 80 + 50 + 50 + 240)
    expect_equal(page("1.1", 10, [90, 90, 90, 90, 90, 30, 5, 5, 60], open=True), 140)


def test_no_files():
    expect_equal([page("1.1", 100, []), page("3", 100, [], open=True)], [0, 0])


def test_a_summary():
    expect_equal(summary([12, 10, 14, 400]), {"mean": 109.0, "p50": 12, "p99": 400})
    many = list(range(1, 201))
    expect_equal(summary(many[::-1]), {"mean": 100.5, "p50": 100, "p99": 198})
    expect_equal(summary([7]), {"mean": 7.0, "p50": 7, "p99": 7})


def test_slow_pages():
    latencies = [10] * 99 + [300]
    shares = [round(slow_pages(latencies, parts, 100), 3) for parts in [1, 10, 100]]
    expect_equal(shares, [0.01, 0.096, 0.634])
    expect_equal([slow_pages(latencies, 100, 300), slow_pages(latencies, 100, 5)], [0, 1])
`,
        concepts: ["net.dns", "net.tls", "net.http-versions", "net.latency"],
      },
      solution: `import heapq
import math

MOST_NAMES = 8
MOST_CONNECTIONS = 6


class Resolver:
    """Looks names up, and remembers each answer for its time to live."""

    def __init__(self, ask, clock):
        self.ask = ask
        self.clock = clock
        self.known = {}

    def record(self, name):
        """The record of one name, asked for only when there is none young enough."""
        if name in self.known:
            record, until = self.known[name]
            if self.clock() < until:
                return record
        record = self.ask(name)
        if record is not None:
            self.known[name] = (record, self.clock() + record[2])
        return record

    def address(self, name):
        """The address of a name, through the names that stand for others."""
        name = name.lower()
        for _ in range(MOST_NAMES):
            record = self.record(name)
            if record is None:
                return None
            kind, value, _ = record
            if kind == "A":
                return value
            name = value.lower()
        return None


def page(version, trip, work, open=False):
    """When the last file of a page has come."""
    if not work:
        return 0
    ready = 0 if open else trip if version == "3" else 2 * trip
    if version != "1.1":
        return ready + trip + max(work)
    free = [ready] * min(MOST_CONNECTIONS, len(work))
    last = 0
    for needs in work:
        end = heapq.heappop(free) + trip + needs
        heapq.heappush(free, end)
        last = max(last, end)
    return last


def percentile(latencies, p):
    """The smallest latency that at least p per cent are at or below."""
    return sorted(latencies)[math.ceil(len(latencies) * p / 100) - 1]


def summary(latencies):
    """The mean, the median and the p99."""
    return {
        "mean": sum(latencies) / len(latencies),
        "p50": percentile(latencies, 50),
        "p99": percentile(latencies, 99),
    }


def slow_pages(latencies, parts, limit):
    """The share of pages that meet at least one call over the limit."""
    quick = sum(latency <= limit for latency in latencies) / len(latencies)
    return 1 - quick**parts
`,
    },
    {
      id: "server",
      title: "The server",
      prompt: [
        "Write the API that people send their prompts to: a FastAPI app named `app`, in which each prompt is a job that a model will run later. Take the time in seconds from `app.state.clock()`, a clock that the tests replace.",
        'The header `X-Key` says who is asking, and without it every request is answered 401. Each key has jobs of its own and never learns of any other\'s: to everyone else a job does not exist. A job is `{"id": 1, "prompt": "...", "words": 20, "status": "waiting"}`, with ids that count up from 1 over all keys.',
        '- `POST /jobs` takes `{"prompt": ..., "words": ...}`: a text of 1 to 200 characters, and a whole number from 1 to 500, 20 if it is left out. A wrong type, a value out of range or a field nobody asked for is a 422. The answer is 201, with the job and a `Location` of `/jobs/<id>`. With an `Idempotency-Key` header, a second request from the same caller with the same key and the same job makes nothing and gets the same answer as the first, `Location` included, whatever has happened to the job since; with the same key and another job it is a 422.\n- `GET /jobs` gives `{"jobs": [...], "next": ...}`, oldest first: at most `limit` jobs, 10 if it is left out and from 1 to 50, with ids above `after`, and only those of one `status` if it is given. `next` is the id to pass as `after` for the rest, or `null` if there are no more.\n- `GET /jobs/<id>` gives one, or 404, with an `ETag` that changes whenever the job does. If `If-None-Match` holds that tag, the answer is 304 with no body.\n- `PATCH /jobs/<id>` takes `{"status": ...}`, one of `waiting`, `running`, `done` and `failed`, and gives the job as it is then. If the request has an `If-Match` header that is not the job\'s tag now, someone else was first: answer 412 and change nothing.\n- `DELETE /jobs/<id>` answers 204, and 404 once the job is gone. An id is never used again.',
        "Every key has a token bucket of 20 tokens that gains one a second, and each request with a key takes one, whatever comes of it. When there is none, answer 429 with a `Retry-After` header in whole seconds, rounded up.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "server.py",
        starterCode: `import time

from fastapi import FastAPI, HTTPException, Response

app = FastAPI()
app.state.clock = time.monotonic
jobs = []


@app.post("/jobs", status_code=201)
def create(body: dict):
    job = {"id": len(jobs) + 1, "status": "waiting", **body}
    jobs.append(job)
    return job


@app.get("/jobs")
def read_all():
    return {"jobs": jobs, "next": None}
`,
        tests: `from fastapi.testclient import TestClient

client = TestClient(app)
now = 0.0
app.state.clock = lambda: now


def ask(method, path, key="asha", json=None, **headers):
    """One request, with header names written with _ for -."""
    sent = {name.replace("_", "-"): value for name, value in headers.items()}
    if key is not None:
        sent["X-Key"] = key
    return client.request(method, path, json=json, headers=sent)


def add(key, prompt, **more):
    return ask("POST", "/jobs", key, {"prompt": prompt, **more})


def test_a_job_is_made_and_read():
    made = add("maker", "Name three birds", words=5)
    job = made.json()
    expect_equal(made.status_code, 201)
    expect_equal({**job, "id": 0}, {"id": 0, "prompt": "Name three birds", "words": 5, "status": "waiting"})
    expect_equal(made.headers["location"], f"/jobs/{job['id']}")
    read = ask("GET", made.headers["location"], "maker")
    expect_equal([read.status_code, read.json()], [200, job])
    second = add("other maker", "Name a fish").json()
    expect_equal([second["id"], second["words"]], [job["id"] + 1, 20])


def test_nobody_without_a_key():
    asked = [("GET", "/jobs"), ("POST", "/jobs"), ("GET", "/jobs/1"), ("DELETE", "/jobs/1")]
    expect_equal([ask(m, p, None, {"prompt": "hi"}).status_code for m, p in asked], [401] * 4)


def test_what_does_not_fit_is_refused():
    wrong = [
        {},
        {"prompt": ""},
        {"prompt": "x" * 201},
        {"prompt": 5},
        {"prompt": "hi", "words": 0},
        {"prompt": "hi", "words": 501},
        {"prompt": "hi", "words": "many"},
        {"prompt": "hi", "status": "done"},
    ]
    expect_equal([ask("POST", "/jobs", "strict", body).status_code for body in wrong], [422] * 8)
    right = [{"prompt": "x" * 200}, {"prompt": "h", "words": 500}, {"prompt": "h", "words": 1}]
    expect_equal([ask("POST", "/jobs", "strict", body).status_code for body in right], [201] * 3)
    expect_equal(len(ask("GET", "/jobs", "strict").json()["jobs"]), 3)


def test_a_job_belongs_to_its_key():
    path = add("owner", "A secret").headers["location"]
    asked = [ask(m, path, "thief", body) for m, body in [("GET", None), ("PATCH", {"status": "done"}), ("DELETE", None)]]
    expect_equal([one.status_code for one in asked], [404] * 3)
    expect_equal(ask("GET", "/jobs", "thief").json(), {"jobs": [], "next": None})
    expect_equal(ask("GET", path, "owner").json()["status"], "waiting")


def test_a_key_keeps_a_job_from_being_made_twice():
    body = {"prompt": "Only once"}
    first = ask("POST", "/jobs", "twice", body, Idempotency_Key="k1")
    ask("PATCH", first.headers["location"], "twice", {"status": "done"})
    again = ask("POST", "/jobs", "twice", body, Idempotency_Key="k1")
    expect_equal([again.status_code, again.json()], [201, first.json()])
    expect_equal(again.headers["location"], first.headers["location"])
    expect_equal(ask("POST", "/jobs", "twice", {"prompt": "More"}, Idempotency_Key="k1").status_code, 422)
    expect_equal(len(ask("GET", "/jobs", "twice").json()["jobs"]), 1)
    ask("POST", "/jobs", "twice", body, Idempotency_Key="k2")
    ask("POST", "/jobs", "twice", body)
    expect_equal(len(ask("GET", "/jobs", "twice").json()["jobs"]), 3)
    stranger = ask("POST", "/jobs", "somebody else", body, Idempotency_Key="k1")
    expect_equal(stranger.json()["id"] > first.json()["id"], True)


def test_pages_of_a_list():
    ids = [add("lister", f"Job {n}").json()["id"] for n in range(5)]
    ask("PATCH", f"/jobs/{ids[1]}", "lister", {"status": "done"})
    ask("PATCH", f"/jobs/{ids[4]}", "lister", {"status": "done"})

    def page(query):
        got = ask("GET", "/jobs" + query, "lister").json()
        return [job["id"] for job in got["jobs"]], got["next"]

    expect_equal(page("?limit=2"), (ids[:2], ids[1]))
    expect_equal(page(f"?limit=2&after={ids[1]}"), (ids[2:4], ids[3]))
    expect_equal(page(f"?limit=2&after={ids[3]}"), (ids[4:], None))
    expect_equal(page("?limit=5"), (ids, None))
    expect_equal(page("?status=done&limit=1"), ([ids[1]], ids[1]))
    expect_equal(page(f"?status=done&limit=1&after={ids[1]}"), ([ids[4]], None))
    expect_equal([ask("GET", "/jobs" + q, "lister").status_code for q in ["?limit=0", "?limit=51", "?status=lost"]], [422] * 3)


def test_a_copy_that_is_still_good():
    path = add("reader", "Read me").headers["location"]
    tag = ask("GET", path, "reader").headers["etag"]
    same = ask("GET", path, "reader", If_None_Match=tag)
    expect_equal([same.status_code, same.content], [304, b""])
    ask("PATCH", path, "reader", {"status": "running"})
    new = ask("GET", path, "reader", If_None_Match=tag)
    expect_equal([new.status_code, new.json()["status"], new.headers["etag"] != tag], [200, "running", True])


def test_who_was_first():
    path = add("two tabs", "Change me").headers["location"]
    tag = ask("GET", path, "two tabs").headers["etag"]
    one = ask("PATCH", path, "two tabs", {"status": "running"}, If_Match=tag)
    two = ask("PATCH", path, "two tabs", {"status": "failed"}, If_Match=tag)
    expect_equal([one.status_code, one.json()["status"], two.status_code], [200, "running", 412])
    expect_equal(ask("GET", path, "two tabs").json()["status"], "running")
    expect_equal(ask("PATCH", path, "two tabs", {"status": "lost"}).status_code, 422)


def test_a_job_that_is_gone():
    made = add("remover", "Forget me")
    path = made.headers["location"]
    gone = ask("DELETE", path, "remover")
    expect_equal([gone.status_code, gone.content], [204, b""])
    expect_equal([ask(m, path, "remover").status_code for m in ["GET", "DELETE"]], [404, 404])
    expect_equal(add("remover", "Next").json()["id"] > made.json()["id"], True)


def test_a_limit_for_each_key():
    global now
    now = 1000.0
    expect_equal([ask("GET", "/jobs", "hasty").status_code for _ in range(20)], [200] * 20)
    over = ask("GET", "/jobs", "hasty")
    expect_equal([over.status_code, over.headers["retry-after"]], [429, "1"])
    expect_equal(ask("GET", "/jobs", "patient").status_code, 200)
    now = 1002.5
    expect_equal([ask("GET", "/jobs/0", "hasty").status_code for _ in range(3)], [404, 404, 429])
    now = 5000.0
    expect_equal([ask("GET", "/jobs", "hasty").status_code for _ in range(21)], [200] * 20 + [429])
`,
        concepts: ["net.rest", "net.idempotency", "net.server", "net.validation", "net.caching", "net.rate-limits"],
      },
      solution: `import math
import time
from itertools import count
from typing import Literal

from fastapi import Depends, FastAPI, Header, HTTPException, Query, Response
from pydantic import BaseModel, ConfigDict, Field

Status = Literal["waiting", "running", "done", "failed"]
SIZE, RATE = 20, 1

app = FastAPI()
app.state.clock = time.monotonic
ids = count(1)
jobs = {}  # id: {"owner", "version", "job"}
answers = {}  # (caller, idempotency key): (what was asked, the job as it was made)
buckets = {}  # caller: (tokens, when they were counted)


class NewJob(BaseModel):
    model_config = ConfigDict(extra="forbid")
    prompt: str = Field(min_length=1, max_length=200)
    words: int = Field(default=20, ge=1, le=500)


class Change(BaseModel):
    model_config = ConfigDict(extra="forbid")
    status: Status


def caller(x_key: str | None = Header(default=None)):
    """Who is asking, if they may ask just now."""
    if x_key is None:
        raise HTTPException(401)
    now = app.state.clock()
    had, when = buckets.get(x_key, (SIZE, now))
    tokens = min(SIZE, had + (now - when) * RATE)
    if tokens < 1:
        buckets[x_key] = (tokens, now)
        raise HTTPException(429, headers={"Retry-After": str(math.ceil((1 - tokens) / RATE))})
    buckets[x_key] = (tokens - 1, now)
    return x_key


def owned(id: int, who: str = Depends(caller)):
    """The row of a job, if it is the caller's."""
    if id not in jobs or jobs[id]["owner"] != who:
        raise HTTPException(404)
    return jobs[id]


def tag(row):
    return f'"{row["job"]["id"]}-{row["version"]}"'


@app.post("/jobs", status_code=201)
def create(new: NewJob, response: Response, who: str = Depends(caller), idempotency_key: str | None = Header(None)):
    asked = new.model_dump()
    seen = answers.get((who, idempotency_key)) if idempotency_key else None
    if seen and seen[0] != asked:
        raise HTTPException(422, "This key was used for another job.")
    if seen:
        job = seen[1]
    else:
        job = {"id": next(ids), **asked, "status": "waiting"}
        jobs[job["id"]] = {"owner": who, "version": 1, "job": job}
        if idempotency_key:
            answers[who, idempotency_key] = (asked, job)
    response.headers["Location"] = f"/jobs/{job['id']}"
    return job


@app.get("/jobs")
def read_some(
    who: str = Depends(caller),
    status: Status | None = None,
    after: int = 0,
    limit: int = Query(default=10, ge=1, le=50),
):
    mine = [row["job"] for id, row in jobs.items() if row["owner"] == who and id > after]
    found = [job for job in mine if status in (None, job["status"])]
    return {"jobs": found[:limit], "next": found[limit - 1]["id"] if len(found) > limit else None}


@app.get("/jobs/{id}")
def read_one(response: Response, row: dict = Depends(owned), if_none_match: str | None = Header(None)):
    if if_none_match == tag(row):
        return Response(status_code=304, headers={"ETag": tag(row)})
    response.headers["ETag"] = tag(row)
    return row["job"]


@app.patch("/jobs/{id}")
def change(to: Change, response: Response, row: dict = Depends(owned), if_match: str | None = Header(None)):
    if if_match not in (None, tag(row)):
        raise HTTPException(412)
    row["job"] = {**row["job"], "status": to.status}
    row["version"] += 1
    response.headers["ETag"] = tag(row)
    return row["job"]


@app.delete("/jobs/{id}", status_code=204)
def remove(row: dict = Depends(owned)):
    del jobs[row["job"]["id"]]
`,
    },
    {
      id: "who",
      title: "Who is asking",
      prompt: [
        "Write what stands at the door of an API: people who sign in with a password or through another service, programs that bring a token, and pages of other sites that would like to read a reply. Times are in seconds, from `clock()`.",
        "`Door(slow_hash, clock)` keeps people and their sessions. `slow_hash(password, salt)` stands for Argon2id: it takes two texts and gives one. `join(name, password)` stores a new person with a new random salt, and never the password. `sign_in(name, password)` returns the value of a `Set-Cookie` header, `session=<id>; Max-Age=3600; HttpOnly; Secure; SameSite=Lax` with a new random id of at least 32 characters, or `None` if the name or the password is wrong; it hashes exactly once either way, so that how long it takes does not tell a stranger which names exist. `who(cookie)` is given the value of a `Cookie` header, which may hold other cookies too, as in `theme=dark; session=<id>`, or `None`, and returns the name of the person, or `None`; a session ends 3600 seconds after signing in. `change(name, password)` sets a new password, with a new salt, and ends every session of that person.",
        '`sign(claims, key)` makes a token: the dict `claims` as JSON, in base64url without the `=` at its end, then a dot, then the HMAC with SHA-256 of what stands before the dot, in hexadecimal. `key` is bytes. `read(token, key, now)` returns the claims, or `None` if the token does not have that form, if its signature is not right, or if `now` is not before its `"exp"`; a token without an `"exp"` is refused too. It never raises an error, whatever text it is given, and trusts nothing in the token before it has checked the signature.',
        "`Visits(clock)` signs people in through another service. `begin()` returns three texts: an id to keep in the browser's cookie, a new random state, and the PKCE challenge, which is the SHA-256 of a new random verifier of 43 to 128 characters, in base64url without `=`. `finish(id, state)` is called when the browser comes back. It returns the verifier, to be sent with the code, or `None` if there is no such visit, if the state is not the one of this visit, or if 600 seconds or more have passed. Each visit can be finished once, and a wrong state ends it too.",
        "`cors(method, headers, allowed)` returns the CORS headers of a reply, as a dict. `headers` are those of the request, with names in lower case, and `allowed` is the set of origins whose pages may read replies, with cookies. When the request has an `origin` that is allowed, the reply has `Access-Control-Allow-Origin` with that origin and `Access-Control-Allow-Credentials: true`. If the request is a preflight too, an `OPTIONS` with `access-control-request-method`, it also has `Access-Control-Allow-Methods: GET, POST, PATCH, DELETE` and `Access-Control-Allow-Headers: Content-Type, Idempotency-Key`. Every reply, to an allowed origin or not, has `Vary: Origin`, since a cache must not give one site's reply to another.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "who.py",
        starterCode: `import base64
import hashlib
import json


class Door:
    def __init__(self, slow_hash, clock):
        self.people = {}
        self.sessions = {}

    def join(self, name, password):
        self.people[name] = password

    def sign_in(self, name, password):
        if self.people.get(name) != password:
            return None
        self.sessions[name] = name
        return f"session={name}"

    def who(self, cookie):
        return self.sessions.get(cookie.removeprefix("session="))


def sign(claims, key):
    return base64.urlsafe_b64encode(json.dumps(claims).encode()).decode() + "."


def read(token, key, now):
    return json.loads(base64.urlsafe_b64decode(token.split(".")[0]))


class Visits:
    def __init__(self, clock):
        self.clock = clock

    def begin(self):
        return "1", "state", "challenge"

    def finish(self, id, state):
        return "verifier"


def cors(method, headers, allowed):
    return {"Access-Control-Allow-Origin": "*"}
`,
        tests: `import base64
import hashlib
import hmac
import json

now = 0
hashed = []


def slow_hash(password, salt):
    hashed.append(salt)
    return hashlib.sha256(f"{salt}/{password}".encode()).hexdigest()


def door():
    global now
    now = 0
    d = Door(slow_hash, lambda: now)
    d.join("asha", "kite and string")
    d.join("ravi", "kite and string")
    return d


def cookie(line):
    return line.split(";")[0]


def test_signing_in():
    d = door()
    line = d.sign_in("asha", "kite and string")
    first, *rest = line.split("; ")
    expect_equal([first[:8], len(first) >= 40, rest], ["session=", True, ["Max-Age=3600", "HttpOnly", "Secure", "SameSite=Lax"]])
    expect_equal([d.who(first), d.who(f"theme=dark; {first}; lang=hi")], ["asha", "asha"])
    expect_equal(d.sign_in("asha", "kite and string") == line, False)


def test_who_is_not_let_in():
    d = door()
    expect_equal([d.sign_in("asha", "guess"), d.sign_in("nobody", "kite and string")], [None, None])
    good = cookie(d.sign_in("ravi", "kite and string"))
    wrong = [None, "", "session=", "session=guess", "session", good[8:], "xsession" + good[7:]]
    expect_equal([d.who(one) for one in wrong], [None] * 7)


def test_one_hash_each_and_a_salt_of_ones_own():
    hashed.clear()
    d = door()
    expect_equal([len(hashed), len(set(hashed)), min(len(str(salt)) for salt in hashed) >= 8], [2, 2, True])
    for name, password in [("asha", "kite and string"), ("asha", "guess"), ("nobody", "guess")]:
        hashed.clear()
        d.sign_in(name, password)
        expect_equal(len(hashed), 1)


def test_a_session_ends():
    global now
    d = door()
    session = cookie(d.sign_in("asha", "kite and string"))
    now = 3599
    expect_equal(d.who(session), "asha")
    now = 3600
    expect_equal(d.who(session), None)


def test_a_new_password_ends_every_session():
    d = door()
    a, b, r = [cookie(d.sign_in(name, "kite and string")) for name in ["asha", "asha", "ravi"]]
    hashed.clear()
    d.change("asha", "a longer string")
    d.change("asha", "a longer string")
    expect_equal(len(set(hashed)), 2)
    expect_equal([d.who(a), d.who(b), d.who(r)], [None, None, "ravi"])
    expect_equal(d.sign_in("asha", "kite and string"), None)
    expect_equal(d.who(cookie(d.sign_in("asha", "a longer string"))), "asha")


KEY = b"a key of the server"


def made(claims, key=KEY):
    body = base64.urlsafe_b64encode(json.dumps(claims).encode()).decode().rstrip("=")
    return f"{body}.{hmac.new(key, body.encode(), 'sha256').hexdigest()}"


def test_a_token_goes_and_comes_back():
    for claims in [{"sub": "asha", "exp": 100}, {"sub": "ravi?>", "exp": 100, "scope": ["read", "write"]}, {"exp": 100}]:
        token = sign(claims, KEY)
        expect_equal([read(token, KEY, 99), read(made(claims), KEY, 0)], [claims, claims])
        body, signature = token.split(".")
        expect_equal(signature, hmac.new(KEY, body.encode(), "sha256").hexdigest())
        expect_equal("=" in body or "+" in body or "/" in body, False)


def test_a_token_that_has_run_out():
    token = sign({"sub": "asha", "exp": 100}, KEY)
    expect_equal([read(token, KEY, 100), read(token, KEY, 500), read(sign({"sub": "asha"}, KEY), KEY, 0)], [None] * 3)


def test_a_token_someone_changed():
    token = sign({"sub": "asha", "exp": 100}, KEY)
    other = sign({"sub": "admin", "exp": 10**9}, b"a key of a stranger")
    body, signature = token.split(".")
    tried = [other, f"{other.split('.')[0]}.{signature}", f"{body}.{other.split('.')[1]}", f"{body}.", body]
    expect_equal([read(one, KEY, 0) for one in tried], [None] * 5)


def test_a_token_that_is_nothing_of_the_kind():
    odd = ["", ".", "..", "a.b.c", "not base64!.00", token_of(b"not json"), token_of(b"[1, 2]"), token_of(b'{"exp": "soon"}'), "\\u20b9.\\u20b9"]
    expect_equal([read(one, KEY, 0) for one in odd], [None] * len(odd))


def token_of(raw):
    body = base64.urlsafe_b64encode(raw).decode().rstrip("=")
    return f"{body}.{hmac.new(KEY, body.encode(), 'sha256').hexdigest()}"


def visits():
    global now
    now = 0
    return Visits(lambda: now)


def test_a_visit_to_another_service():
    v = visits()
    id, state, challenge = v.begin()
    verifier = v.finish(id, state)
    expect_equal(43 <= len(verifier) <= 128, True)
    digest = hashlib.sha256(verifier.encode()).digest()
    expect_equal(challenge, base64.urlsafe_b64encode(digest).decode().rstrip("="))
    expect_equal(v.finish(id, state), None)


def test_nothing_random_comes_twice():
    v = visits()
    seen = [text for _ in range(20) for text in v.begin()]
    expect_equal([len(set(seen)), min(len(text) for text in seen) >= 16], [60, True])


def test_a_reply_that_belongs_to_another_browser():
    global now
    v = visits()
    a, b, c, d = v.begin(), v.begin(), v.begin(), v.begin()
    expect_equal([v.finish(a[0], b[1]), v.finish(a[0], a[1]), v.finish("guess", b[1])], [None] * 3)
    now = 599
    expect_equal(v.finish(b[0], b[1]) is None, False)
    now = 600
    expect_equal([v.finish(c[0], c[1]), v.finish(d[0], d[1])], [None, None])


ALLOWED = {"https://app.example", "http://localhost:3000"}
READS = {"Vary": "Origin", "Access-Control-Allow-Origin": "https://app.example", "Access-Control-Allow-Credentials": "true"}


def test_which_sites_may_read_a_reply():
    expect_equal(cors("GET", {"origin": "https://app.example"}, ALLOWED), READS)
    strangers = ["https://app.example.evil.example", "http://app.example", "https://app.example:8443", "null"]
    for origin in strangers:
        expect_equal(cors("GET", {"origin": origin}, ALLOWED), {"Vary": "Origin"})
    expect_equal(cors("POST", {"host": "api.example"}, ALLOWED), {"Vary": "Origin"})


def test_a_preflight():
    asked = {"origin": "https://app.example", "access-control-request-method": "DELETE"}
    more = {
        "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE",
        "Access-Control-Allow-Headers": "Content-Type, Idempotency-Key",
    }
    expect_equal(cors("OPTIONS", asked, ALLOWED), {**READS, **more})
    expect_equal(cors("OPTIONS", {"origin": "https://app.example"}, ALLOWED), READS)
    expect_equal(cors("OPTIONS", {**asked, "origin": "https://evil.example"}, ALLOWED), {"Vary": "Origin"})
`,
        concepts: ["net.sessions", "net.tokens", "net.cors", "net.oauth"],
      },
      solution: `import base64
import hashlib
import hmac
import json
import secrets

LIFETIME = 3600
VISIT = 600


class Door:
    """People, their hashed passwords and their sessions."""

    def __init__(self, slow_hash, clock):
        self.slow_hash = slow_hash
        self.clock = clock
        self.people = {}
        self.sessions = {}

    def join(self, name, password):
        salt = secrets.token_hex(16)
        self.people[name] = (salt, self.slow_hash(password, salt))

    def sign_in(self, name, password):
        salt, stored = self.people.get(name, ("no such person", ""))
        if not hmac.compare_digest(self.slow_hash(password, salt), stored):
            return None
        id = secrets.token_hex(24)
        self.sessions[id] = (name, self.clock() + LIFETIME)
        return f"session={id}; Max-Age={LIFETIME}; HttpOnly; Secure; SameSite=Lax"

    def who(self, cookie):
        for one in (cookie or "").split("; "):
            key, _, id = one.partition("=")
            if key == "session" and id in self.sessions:
                name, until = self.sessions[id]
                return name if self.clock() < until else None
        return None

    def change(self, name, password):
        self.join(name, password)
        self.sessions = {id: kept for id, kept in self.sessions.items() if kept[0] != name}


def plain(raw):
    """Bytes in base64url, without the = at the end."""
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def signature(body, key):
    return hmac.new(key, body.encode(), "sha256").hexdigest()


def sign(claims, key):
    """A token that anyone can read and only the key's holder can make."""
    body = plain(json.dumps(claims).encode())
    return f"{body}.{signature(body, key)}"


def read(token, key, now):
    """The claims of a token that this key signed and that is still good."""
    body, dot, given = token.partition(".")
    if not dot or not hmac.compare_digest(signature(body, key).encode(), given.encode()):
        return None
    try:
        claims = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
    except ValueError:
        return None
    if not isinstance(claims, dict) or not isinstance(claims.get("exp"), (int, float)):
        return None
    return claims if now < claims["exp"] else None


class Visits:
    """Sign-ins that have gone to another service and not come back yet."""

    def __init__(self, clock):
        self.clock = clock
        self.away = {}

    def begin(self):
        id, state, verifier = (secrets.token_urlsafe(32) for _ in range(3))
        self.away[id] = (state, verifier, self.clock() + VISIT)
        return id, state, plain(hashlib.sha256(verifier.encode()).digest())

    def finish(self, id, state):
        kept = self.away.pop(id, None)
        if kept is None:
            return None
        expected, verifier, until = kept
        good = hmac.compare_digest(expected.encode(), state.encode()) and self.clock() < until
        return verifier if good else None


def cors(method, headers, allowed):
    """What tells a browser whether a page may read this reply."""
    reply = {"Vary": "Origin"}
    if headers.get("origin") in allowed:
        reply["Access-Control-Allow-Origin"] = headers["origin"]
        reply["Access-Control-Allow-Credentials"] = "true"
        if method == "OPTIONS" and "access-control-request-method" in headers:
            reply["Access-Control-Allow-Methods"] = "GET, POST, PATCH, DELETE"
            reply["Access-Control-Allow-Headers"] = "Content-Type, Idempotency-Key"
    return reply
`,
    },
    {
      id: "streams",
      title: "Words as they come",
      prompt: [
        "In TypeScript. The model answers word by word, and what comes over the network is only text or bytes until your program has looked at it. Read it, and give it a type that the rest of the program can trust. `ModelEvent` and the types of the chat are in the starter code; leave them as they are.",
        "`parseEvent(text)` takes text that should be the JSON of a `ModelEvent`, and may be anything. Return the event with the fields of its type and no others, or `null` if the text is not JSON, if its `type` is not one of the four, or if a field is missing or of the wrong type. The numbers in a `usage` are whole and not below 0.",
        "`eventReader()` returns a function that is given the chunks of an event stream, as text cut anywhere, and returns the events that each chunk completes, in order. A line ends with `\\n` or `\\r\\n`, and a blank line ends an event. What stands after `data:`, less one space if it begins with one, is the event's data, and several `data:` lines are joined by a `\\n`. Other lines are passed over, comments that begin with a colon among them, and so is an event with no data, or whose data `parseEvent` refuses.",
        "`summarise(events)` returns `{ model, text, tokens, finished }`: the model's name from the `start`, or `null`; the text of every token, joined; input and output tokens together from the last `usage`, or `null` if there is none; and whether it stopped for the reason `end`. `groupBy(items, keyOf)` returns a `Map` from each key that `keyOf` gives to the array of the items that have it, both in the order in which they first come, for items and keys of any type.",
        "`readFields(bytes)` reads one Protocol Buffers message, such as gRPC carries: a `Map` from each field's number to its value, for fields of wire type 0, a whole number below 2 to the 53, and wire type 2, a UTF-8 text. A field that comes twice has its last value. Throw an `Error` for another wire type, and for a message that ends in the middle of a field.",
        '`receive(room, message)` is one step of a chat over a WebSocket. It returns `{ room, send }`, the room as it is then and the message to send back, or `null`; the `room` it was given stays as it was. Every `say` has a number, `seq`, one more than the last. The next one adds the line `from: text` to the room and becomes its `last`. One that the room has already is passed over. If one is missing in between, nothing is added, and `{ kind: "resend", after: last }` asks for what comes after the last. A `ping` is answered with `{ kind: "pong" }`, and `typing` with nothing.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "streams.ts",
        starterCode: `type ModelEvent =
  | { type: "start"; model: string }
  | { type: "token"; text: string }
  | { type: "usage"; input: number; output: number }
  | { type: "stop"; reason: "end" | "length" };

type Reply = { model: string | null; text: string; tokens: number | null; finished: boolean };

type Message =
  | { kind: "say"; seq: number; from: string; text: string }
  | { kind: "typing"; from: string }
  | { kind: "ping" };
type Answer = { kind: "pong" } | { kind: "resend"; after: number };
type Room = { readonly last: number; readonly lines: readonly string[] };

function parseEvent(text: string): ModelEvent | null {
  return JSON.parse(text);
}

function eventReader(): (chunk: string) => ModelEvent[] {
  return (chunk) => chunk.split("\\n\\n").map((block) => parseEvent(block.slice(6))!);
}

function summarise(events: ModelEvent[]): Reply {
  return { model: null, text: events.join(""), tokens: null, finished: true };
}

function groupBy(items: any[], keyOf: (item: any) => any): Map<any, any[]> {
  return new Map(items.map((item) => [keyOf(item), [item]]));
}

function readFields(bytes: Uint8Array): Map<number, number | string> {
  return new Map([[bytes[0] >> 3, bytes[1]]]);
}

function receive(room: Room, message: Message): { room: Room; send: Answer | null } {
  return { room, send: null };
}
`,
        tests: `test("an event of each type", () => {
  const events: ModelEvent[] = [
    { type: "start", model: "small-1" },
    { type: "token", text: "" },
    { type: "usage", input: 12, output: 0 },
    { type: "stop", reason: "length" },
  ];
  for (const event of events) expectEqual(parseEvent(JSON.stringify(event)), event);
  expectEqual(parseEvent('{"text": "hi", "type": "token", "speed": 3}'), { type: "token", text: "hi" });
});

test("text that is no event", () => {
  const wrong = [
    "",
    "[DONE]",
    "null",
    "7",
    '"token"',
    "[]",
    "{}",
    '{"type": "token"}',
    '{"type": "token", "text": null}',
    '{"type": "start", "model": 1}',
    '{"type": "usage", "input": 3}',
    '{"type": "usage", "input": "3", "output": 4}',
    '{"type": "usage", "input": 3, "output": -1}',
    '{"type": "usage", "input": 3, "output": 1.5}',
    '{"type": "stop", "reason": "tired"}',
    '{"type": "toString", "text": "hi"}',
  ];
  for (const text of wrong) expectEqual([text, parseEvent(text)], [text, null]);
});

const HELLO = [
  'event: start\\ndata: {"type": "start", "model": "small-1"}\\n\\n',
  ": still here\\n\\n",
  'data: {"type": "token",\\ndata:  "text": "Hello, "}\\n\\n',
  'id: 7\\r\\ndata:{"type": "token", "text": "नमस्ते"}\\r\\n\\r\\n',
  'data: {"type": "news"}\\n\\n',
  'data: {"type": "stop", "reason": "end"}\\n\\n',
  'data: {"type": "token", "text": "never ended"}\\n',
].join("");
const SAID: ModelEvent[] = [
  { type: "start", model: "small-1" },
  { type: "token", text: "Hello, " },
  { type: "token", text: "नमस्ते" },
  { type: "stop", reason: "end" },
];

test("a stream in one piece, and in pieces of every size", () => {
  expectEqual(eventReader()(HELLO), SAID);
  for (const size of [1, 2, 3, 5, 8, 13, 40]) {
    const read = eventReader();
    const got: ModelEvent[] = [];
    for (let at = 0; at < HELLO.length; at += size) got.push(...read(HELLO.slice(at, at + size)));
    expectEqual([size, got], [size, SAID]);
  }
});

test("an event is given with the chunk that ends it, and readers share nothing", () => {
  const read = eventReader();
  const other = eventReader();
  expectEqual(read('data: {"type": "token", "te'), []);
  expectEqual(other('xt": "a"}\\n\\n'), []);
  expectEqual(read('xt": "b"}\\n'), []);
  expectEqual(read("\\n"), [{ type: "token", text: "b" }]);
  expectEqual(read("\\n\\n"), []);
});

test("a reply, put together", () => {
  expectEqual(summarise([]), { model: null, text: "", tokens: null, finished: false });
  expectEqual(summarise(SAID), { model: "small-1", text: "Hello, नमस्ते", tokens: null, finished: true });
  const cut: ModelEvent[] = [
    { type: "usage", input: 10, output: 1 },
    { type: "token", text: "a" },
    { type: "usage", input: 0, output: 0 },
    { type: "stop", reason: "length" },
  ];
  expectEqual(summarise(cut), { model: null, text: "a", tokens: 0, finished: false });
});

test("groups of anything", () => {
  const byLength = groupBy(["dal", "roti", "til", "chai", "ghee"], (word) => word.length);
  expectEqual([...byLength], [[3, ["dal", "til"]], [4, ["roti", "chai", "ghee"]]]);
  expectEqual(byLength.get(3)?.map((word) => word.toUpperCase()), ["DAL", "TIL"]);
  const byType = groupBy(SAID, (event) => event.type);
  expectEqual([...byType.keys()], ["start", "token", "stop"]);
  expectEqual(byType.get("token")?.length, 2);
  const odd = groupBy([1, 2, 3], (n) => (n % 2 === 1 ? undefined : null));
  expectEqual([...odd], [[undefined, [1, 3]], [null, [2]]]);
  expectEqual(groupBy([], (n: number) => n).size, 0);
});

const bytes = (hex: string) => Uint8Array.from(hex.split(" ").map((byte) => parseInt(byte, 16)));

test("a message in binary", () => {
  expectEqual([...readFields(bytes("0a 04 6b 69 74 65 10 ac 02"))], [[1, "kite"], [2, 300]]);
  expectEqual([...readFields(new Uint8Array())], []);
  expectEqual([...readFields(bytes("08 00 12 00 18 7f 20 80 01"))], [[1, 0], [2, ""], [3, 127], [4, 128]]);
  expectEqual([...readFields(bytes("0a 03 e2 82 b9 82 01 02 68 69"))], [[1, "₹"], [16, "hi"]]);
  expectEqual([...readFields(bytes("08 01 10 05 08 02"))], [[1, 2], [2, 5]]);
});

test("a number above 32 bits", () => {
  expectEqual(readFields(bytes("08 ff ff ff ff ff ff ff 0f")).get(1), Number.MAX_SAFE_INTEGER);
  expectEqual(readFields(bytes("08 80 80 80 80 10")).get(1), 2 ** 32);
});

test("a message that cannot be read", () => {
  for (const wrong of ["08", "08 80", "0a 05 68 69", "0a", "0d 00 00 00 00", "88"])
    expectThrows(() => readFields(bytes(wrong)));
});

const say = (seq: number, text: string): Message => ({ kind: "say", seq, from: "asha", text });

test("a chat in order", () => {
  const empty: Room = { last: 0, lines: [] };
  const one = receive(empty, say(1, "hello"));
  expectEqual(one, { room: { last: 1, lines: ["asha: hello"] }, send: null });
  const two = receive(one.room, { kind: "say", seq: 2, from: "ravi", text: "hi" });
  expectEqual(two.room, { last: 2, lines: ["asha: hello", "ravi: hi"] });
  expectEqual([empty, one.room.lines.length], [{ last: 0, lines: [] }, 1]);
});

test("a chat with a gap, and with something said twice", () => {
  const room: Room = { last: 4, lines: ["asha: d"] };
  expectEqual(receive(room, say(6, "f")), { room, send: { kind: "resend", after: 4 } });
  expectEqual(receive(room, say(4, "d")), { room, send: null });
  expectEqual(receive(room, say(2, "b")), { room, send: null });
  expectEqual(receive(room, say(5, "e")).room, { last: 5, lines: ["asha: d", "asha: e"] });
});

test("pings and typing", () => {
  const room: Room = { last: 1, lines: ["asha: a"] };
  expectEqual(receive(room, { kind: "ping" }), { room, send: { kind: "pong" } });
  expectEqual(receive(room, { kind: "typing", from: "ravi" }), { room, send: null });
});
`,
        concepts: [
          "ts.values",
          "ts.objects",
          "ts.types",
          "ts.narrowing",
          "ts.generics",
          "net.sse",
          "net.websockets",
          "net.grpc",
        ],
      },
      solution: `type ModelEvent =
  | { type: "start"; model: string }
  | { type: "token"; text: string }
  | { type: "usage"; input: number; output: number }
  | { type: "stop"; reason: "end" | "length" };

type Reply = { model: string | null; text: string; tokens: number | null; finished: boolean };

type Message =
  | { kind: "say"; seq: number; from: string; text: string }
  | { kind: "typing"; from: string }
  | { kind: "ping" };
type Answer = { kind: "pong" } | { kind: "resend"; after: number };
type Room = { readonly last: number; readonly lines: readonly string[] };

const isCount = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;

function parseEvent(text: string): ModelEvent | null {
  let given: unknown;
  try {
    given = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof given !== "object" || given === null) return null;
  const { type, model, text: words, input, output, reason } = given as Record<string, unknown>;
  if (type === "start" && typeof model === "string") return { type, model };
  if (type === "token" && typeof words === "string") return { type, text: words };
  if (type === "usage" && isCount(input) && isCount(output)) return { type, input, output };
  if (type === "stop" && (reason === "end" || reason === "length")) return { type, reason };
  return null;
}

function eventReader(): (chunk: string) => ModelEvent[] {
  let held = "";
  let data: string[] = [];
  return (chunk) => {
    const lines = (held + chunk).split("\\n");
    held = lines.pop() ?? "";
    const events: ModelEvent[] = [];
    for (const raw of lines) {
      const line = raw.endsWith("\\r") ? raw.slice(0, -1) : raw;
      if (line.startsWith("data:")) data.push(line.slice(line[5] === " " ? 6 : 5));
      if (line !== "") continue;
      const event = data.length > 0 ? parseEvent(data.join("\\n")) : null;
      if (event) events.push(event);
      data = [];
    }
    return events;
  };
}

function summarise(events: ModelEvent[]): Reply {
  const reply: Reply = { model: null, text: "", tokens: null, finished: false };
  for (const event of events) {
    switch (event.type) {
      case "start":
        reply.model = event.model;
        break;
      case "token":
        reply.text += event.text;
        break;
      case "usage":
        reply.tokens = event.input + event.output;
        break;
      case "stop":
        reply.finished = event.reason === "end";
        break;
      default:
        event satisfies never;
    }
  }
  return reply;
}

function groupBy<T, K>(items: readonly T[], keyOf: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}

function readFields(bytes: Uint8Array): Map<number, number | string> {
  const fields = new Map<number, number | string>();
  let at = 0;
  function whole(): number {
    let value = 0;
    for (let place = 1; ; place *= 128) {
      if (at >= bytes.length) throw new Error("the message ends inside a number");
      const byte = bytes[at++];
      value += (byte % 128) * place;
      if (byte < 128) return value;
    }
  }
  while (at < bytes.length) {
    const tag = whole();
    const field = Math.floor(tag / 8);
    const wire = tag % 8;
    if (wire !== 0 && wire !== 2) throw new Error("wire type " + wire);
    const value = whole();
    if (wire === 0) {
      fields.set(field, value);
      continue;
    }
    if (at + value > bytes.length) throw new Error("the message ends inside a text");
    fields.set(field, new TextDecoder().decode(bytes.subarray(at, at + value)));
    at += value;
  }
  return fields;
}

function receive(room: Room, message: Message): { room: Room; send: Answer | null } {
  if (message.kind === "ping") return { room, send: { kind: "pong" } };
  if (message.kind === "typing" || message.seq <= room.last) return { room, send: null };
  if (message.seq > room.last + 1) return { room, send: { kind: "resend", after: room.last } };
  const lines = [...room.lines, message.from + ": " + message.text];
  return { room: { last: message.seq, lines }, send: null };
}
`,
    },
    {
      id: "client",
      title: "A client that behaves",
      prompt: [
        "In TypeScript. Write the client that a program uses to talk to the API: one that never waits for ever, does not give up at the first failure, does not make a bad minute worse, and gives back only what it has checked.",
        "`createClient(options)` returns `{ get, post, all }`. `options.fetch` is `fetch` or a stand-in for it, and `options.sleep(ms)` and `options.random()` are given too, so that tests need no time and no chance.",
        "- `get(path, is)` asks for `path` and gives the JSON of the reply, once `is(value)`, a type guard, has said that it has the right shape.\n- `post(path, body, is)` sends `body` as JSON, with `Content-Type: application/json` and a new random `Idempotency-Key`, and gives the reply in the same way.\n- `all(paths, is)` gets many paths and gives an array in their order, of `{ ok: true, value }` or `{ ok: false, error }`, so that one failure does not lose the others.",
        "**Time.** Each try has a `signal` that stops it after `options.timeout` milliseconds.",
        "**Tries.** No reply, a 429 and any 5xx are tried again, up to `options.tries` tries in all, and every try of a `post` carries the same key. The pause before try `n + 1` is `random() * Math.min(8000, 500 * 2 ** (n - 1))` milliseconds, but never less than the seconds in the reply's `Retry-After`. After the last try, or for any other status that is not ok, throw an `Error` whose message is `HTTP 503`, with whatever the status was; if there was no reply, throw the error that `fetch` gave.",
        "**Shape.** A good reply that is not JSON, or that `is` refuses, is not tried again: throw a `TypeError`.",
        "**Not too many.** At most `options.limit` requests are under way at once, over everything this client does. The others wait, and go in the order they came. A call that is pausing between two tries is not under way and holds up nobody.",
        "**Not twice.** When a `get` is asked for while another for the same path has not ended, both share its request, each with its own `is`. A path asked for after that is fetched again.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "client.ts",
        starterCode: `type Guard<T> = (value: unknown) => value is T;
type Result<T> = { ok: true; value: T } | { ok: false; error: unknown };
type Options = {
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  sleep: (ms: number) => Promise<void>;
  random: () => number;
  timeout: number;
  tries: number;
  limit: number;
};

function createClient(options: Options) {
  async function get<T>(path: string, is: Guard<T>): Promise<T> {
    const reply = await options.fetch(path, { method: "GET" });
    return (await reply.json()) as T;
  }

  async function post<T>(path: string, body: unknown, is: Guard<T>): Promise<T> {
    const reply = await options.fetch(path, { method: "POST", body: JSON.stringify(body) });
    return (await reply.json()) as T;
  }

  async function all<T>(paths: string[], is: Guard<T>): Promise<Result<T>[]> {
    const values = await Promise.all(paths.map((path) => get(path, is)));
    return values.map((value) => ({ ok: true, value }));
  }

  return { get, post, all };
}
`,
        tests: `type Step = { status?: number; body?: unknown; text?: string; after?: string; lost?: true; hangs?: true; ms?: number };
type Call = { path: string; init: RequestInit };

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const isText = (value: unknown): value is string => typeof value === "string";
const isNumber = (value: unknown): value is number => typeof value === "number";

/** A service that goes through the steps of each path and stays at the last, and a client of it. */
function service(steps: Record<string, Step[]>, options: Partial<Options> = {}) {
  const calls: Call[] = [];
  const slept: number[] = [];
  const seen = { now: 0, most: 0 };
  async function answer(path: string, init: RequestInit): Promise<Response> {
    const nth = calls.filter((call) => call.path === path).length;
    calls.push({ path, init });
    const list = steps[path];
    const step = list[Math.min(nth, list.length - 1)];
    await wait(step.ms ?? 1);
    if (step.lost) throw new TypeError("no reply " + (nth + 1));
    if (step.hangs) await hang(init.signal);
    const headers: Record<string, string> = step.after === undefined ? {} : { "Retry-After": step.after };
    return new Response(step.text ?? JSON.stringify(step.body ?? path), { status: step.status ?? 200, headers });
  }
  const client = createClient({
    fetch: async (path, init) => {
      seen.now += 1;
      seen.most = Math.max(seen.most, seen.now);
      try {
        return await answer(path, init);
      } finally {
        seen.now -= 1;
      }
    },
    sleep: async (ms) => {
      slept.push(ms);
      await wait(1);
    },
    random: () => 1,
    timeout: 1000,
    tries: 3,
    limit: 10,
    ...options,
  });
  return { ...client, calls, slept, seen };
}

/** Waits until the signal says stop, and says so if there is none. */
function hang(signal: AbortSignal | null | undefined): Promise<never> {
  return new Promise((_, reject) => {
    if (!signal) return reject(new Error("a request without a time limit"));
    const late = setTimeout(() => reject(new Error("waited too long")), 1500);
    signal.addEventListener("abort", () => {
      clearTimeout(late);
      reject(signal.reason);
    });
  });
}

async function messageOf(work: Promise<unknown>): Promise<string> {
  try {
    await work;
  } catch (error) {
    return error instanceof Error ? error.message : "not an Error";
  }
  return "no error";
}

test("a get and its reply", async () => {
  const s = service({ "/a": [{ body: "one" }], "/n": [{ body: 0 }] });
  expectEqual([await s.get("/a", isText), await s.get("/n", isNumber)], ["one", 0]);
  expectEqual([s.calls[0].init.method ?? "GET", s.calls[0].init.body ?? null], ["GET", null]);
});

test("a post, with its key", async () => {
  const s = service({ "/jobs": [{ status: 201, body: 1 }] });
  await s.post("/jobs", { prompt: "hi" }, isNumber);
  await s.post("/jobs", { prompt: "hi" }, isNumber);
  const sent = s.calls.map(({ init }) => ({ method: init.method, body: init.body, headers: new Headers(init.headers) }));
  expectEqual([sent[0].method, sent[0].body], ["POST", '{"prompt":"hi"}']);
  expectEqual(sent[0].headers.get("content-type"), "application/json");
  const keys = sent.map(({ headers }) => headers.get("idempotency-key") ?? "");
  expectEqual([keys[0].length >= 16, keys[0] === keys[1]], [true, false]);
});

test("what may pass is tried again, and a post keeps its key", async () => {
  const s = service({ "/jobs": [{ lost: true }, { status: 503 }, { status: 429 }, { body: 5 }] }, { tries: 4 });
  expectEqual(await s.post("/jobs", {}, isNumber), 5);
  expectEqual(new Set(s.calls.map(({ init }) => new Headers(init.headers).get("idempotency-key"))).size, 1);
  expectEqual(s.slept, [500, 1000, 2000]);
});

test("the pauses have a limit, a random part and a least", async () => {
  const s = service({ "/a": [{ status: 500 }] }, { tries: 7, random: () => 0.5 });
  expectEqual(await messageOf(s.get("/a", isText)), "HTTP 500");
  expectEqual([s.calls.length, s.slept], [7, [250, 500, 1000, 2000, 4000, 4000]]);
  const polite = service({ "/a": [{ status: 429, after: "3" }, { status: 503, after: "0" }, { body: "ok" }] });
  expectEqual([await polite.get("/a", isText), polite.slept], ["ok", [3000, 1000]]);
});

test("what will not pass is not tried again", async () => {
  for (const status of [400, 401, 404, 422]) {
    const s = service({ "/a": [{ status }] });
    expectEqual([await messageOf(s.get("/a", isText)), s.calls.length], ["HTTP " + status, 1]);
  }
});

test("the last failure is the one that is thrown", async () => {
  const s = service({ "/a": [{ status: 503 }, { lost: true }], "/b": [{ lost: true }, { status: 502 }] }, { tries: 2 });
  expectEqual([await messageOf(s.get("/a", isText)), await messageOf(s.get("/b", isText))], ["no reply 2", "HTTP 502"]);
});

test("a try that hangs is stopped, and tried again", async () => {
  const s = service({ "/a": [{ hangs: true }, { body: "ok" }] }, { timeout: 20 });
  expectEqual([await s.get("/a", isText), s.calls.length], ["ok", 2]);
});

test("a reply of the wrong shape", async () => {
  const s = service({ "/a": [{ body: 7 }], "/html": [{ text: "<h1>Hello</h1>" }] });
  for (const path of ["/a", "/html"]) {
    let kind = "no error";
    await s.get(path, isText).catch((error: unknown) => (kind = error instanceof TypeError ? "TypeError" : String(error)));
    expectEqual([path, kind], [path, "TypeError"]);
  }
  expectEqual(s.calls.length, 2);
});

test("many at once, never more than the limit", async () => {
  const paths = Array.from({ length: 12 }, (_, n) => "/" + n);
  const s = service(Object.fromEntries(paths.map((path, n) => [path, [{ ms: n % 3 === 0 ? 12 : 3 }]])), { limit: 3 });
  const got = await s.all(paths, isText);
  expectEqual(got, paths.map((value) => ({ ok: true, value })));
  expectEqual([s.seen.most, s.calls.map((call) => call.path)], [3, paths]);
});

test("the limit is for everything the client does", async () => {
  const s = service({ "/a": [{ ms: 5 }], "/b": [{ ms: 5 }], "/c": [{ ms: 5 }], "/d": [{ ms: 5 }] }, { limit: 2 });
  await Promise.all([s.get("/a", isText), s.post("/b", 1, isText), s.all(["/c", "/d"], isText), s.post("/b", 2, isText)]);
  expectEqual([s.seen.most, s.calls.length], [2, 5]);
});

test("one failure does not lose the others, and the limit survives it", async () => {
  const s = service({ "/a": [{ ms: 4 }], "/b": [{ status: 404 }], "/c": [{ lost: true }], "/d": [{}] }, { limit: 1, tries: 2 });
  const got = await s.all(["/a", "/b", "/c", "/d"], isText);
  expectEqual(
    got.map((one) => (one.ok ? one.value : one.error instanceof Error ? one.error.message : "?")),
    ["/a", "HTTP 404", "no reply 2", "/d"],
  );
  expectEqual(await s.get("/a", isText), "/a");
});

test("a call that is pausing holds up nobody", async () => {
  let wake = () => {};
  const sleep = () => new Promise<void>((resolve) => (wake = resolve));
  const s = service({ "/a": [{ status: 503 }, { body: "a" }], "/b": [{ body: "b" }] }, { limit: 1, sleep });
  const slow = s.get("/a", isText);
  const quick = await Promise.race([s.get("/b", isText), wait(300).then(() => "held up")]);
  expectEqual(quick, "b");
  wake();
  expectEqual(await slow, "a");
});

test("the same get twice at once is one request", async () => {
  const s = service({ "/a": [{ status: 503 }, { body: "a" }, { body: "new" }] });
  const both = Promise.allSettled([s.get("/a", isText), s.get("/a", isNumber), s.get("/a", isText)]);
  expectEqual((await both).map((one) => one.status), ["fulfilled", "rejected", "fulfilled"]);
  expectEqual(s.calls.length, 2);
  expectEqual([await s.get("/a", isText), s.calls.length], ["new", 3]);
});

test("a shared failure is not kept", async () => {
  const s = service({ "/a": [{ status: 404 }, { body: "found" }] });
  const both = await Promise.allSettled([s.get("/a", isText), s.get("/a", isText)]);
  expectEqual([both.map((one) => one.status), s.calls.length], [["rejected", "rejected"], 1]);
  expectEqual(await s.get("/a", isText), "found");
});
`,
        concepts: ["ts.promises", "ts.concurrency", "ts.fetch", "net.retries"],
      },
      solution: `type Guard<T> = (value: unknown) => value is T;
type Result<T> = { ok: true; value: T } | { ok: false; error: unknown };
type Options = {
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  sleep: (ms: number) => Promise<void>;
  random: () => number;
  timeout: number;
  tries: number;
  limit: number;
};

function createClient({ fetch, sleep, random, timeout, tries, limit }: Options) {
  let free = limit;
  const queue: (() => void)[] = [];
  const going = new Map<string, Promise<unknown>>();

  /** Does the work when there is a place for it, and passes the place on. */
  async function inTurn<T>(work: () => Promise<T>): Promise<T> {
    if (free > 0) free -= 1;
    else await new Promise<void>((resolve) => queue.push(resolve));
    try {
      return await work();
    } finally {
      const next = queue.shift();
      if (next) next();
      else free += 1;
    }
  }

  /** The JSON of a good reply, or undefined if it is not JSON, after as many tries as it takes. */
  async function ask(path: string, init: RequestInit): Promise<unknown> {
    for (let n = 1; ; n++) {
      const reply = await inTurn(() => fetch(path, { ...init, signal: AbortSignal.timeout(timeout) })).catch(
        (error: unknown) => {
          if (n >= tries) throw error;
          return null;
        },
      );
      if (reply?.ok) return await reply.json().catch(() => undefined);
      const mayPass = reply === null || reply.status === 429 || reply.status >= 500;
      if (reply && (!mayPass || n >= tries)) throw new Error("HTTP " + reply.status);
      const least = Number(reply?.headers.get("Retry-After") ?? 0) * 1000;
      await sleep(Math.max(least, random() * Math.min(8000, 500 * 2 ** (n - 1))));
    }
  }

  function checked<T>(value: unknown, is: Guard<T>): T {
    if (!is(value)) throw new TypeError("not the reply that was expected");
    return value;
  }

  async function get<T>(path: string, is: Guard<T>): Promise<T> {
    let mine = going.get(path);
    if (!mine) {
      mine = ask(path, { method: "GET" }).finally(() => going.delete(path));
      going.set(path, mine);
    }
    return checked(await mine, is);
  }

  async function post<T>(path: string, body: unknown, is: Guard<T>): Promise<T> {
    const headers = { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() };
    return checked(await ask(path, { method: "POST", headers, body: JSON.stringify(body) }), is);
  }

  async function all<T>(paths: string[], is: Guard<T>): Promise<Result<T>[]> {
    const settled = await Promise.allSettled(paths.map((path) => get(path, is)));
    return settled.map((one) =>
      one.status === "fulfilled" ? { ok: true, value: one.value } : { ok: false, error: one.reason },
    );
  }

  return { get, post, all };
}
`,
    },
  ],
};

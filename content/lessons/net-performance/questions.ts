import "server-only";
import { amount, lines, reads, term, typedNumber, typedOutput, typedWord, writes } from "@/content/networking";

const TAIL = { concept: "net.latency", slot: "la-tail" };
const LOAD = { concept: "net.latency", slot: "la-load" };
const FRESH = { concept: "net.caching", slot: "ca-fresh" };
const KEY = { concept: "net.caching", slot: "ca-key" };
const BUCKET = { concept: "net.rate-limits", slot: "rl-bucket" };
const PAUSES = { concept: "net.retries", slot: "rt-pauses" };
const CARE = { concept: "net.retries", slot: "rt-care" };

/** The questions written for latency and limits, each served as written. */
export const questions = [
  // Latency.
  term(
    { ...TAIL, id: "la-which", seconds: 40 },
    "Every page of a shop waits for 80 calls made at the same time. Which number about one call says most about how long a page takes?",
    "the p99",
    ["the p50", "the mean", "the quickest"],
    {
      accept: ["p99", "p99 latency", "the 99th percentile", "99th percentile"],
      explanation:
        "A page is as slow as the slowest of its 80 calls, and more than half of the pages meet a call from the slowest one per cent. The p50 says how a middling call does, and hardly any page is so lucky.",
      hints: ["Which of the 80 does the page wait for?", "How rare is a slow call when there are 80 chances of one?"],
    },
  ),
  term(
    { ...TAIL, id: "la-mean-moves", seconds: 45 },
    "Since a new version, a service's p50 is still 12 ms, but its mean went from 14 ms to 60 ms. Which requests became slower?",
    "a few of them",
    ["all of them", "most of them", "none of them"],
    {
      accept: ["the slowest few", "the slowest", "a few", "the slowest ones", "few of them"],
      explanation:
        "Half of the requests still take 12 ms or less, so the usual request has not changed. A mean moves that far when a small share of requests has become very slow, and the p99 would show which share.",
      hints: ["What does an unchanged p50 say about the quicker half?", "One very large value can move a mean."],
    },
  ),
  amount(
    { ...LOAD, id: "la-far", seconds: 50 },
    "Light in glass takes 5 ms for 1,000 km. A server is 8,000 km away, and the connection is open already. How many milliseconds does a request need at the very least, there and back?",
    80,
    [40, 16, 160],
    {
      check: "2 * 8000 / 1000 * 5",
      explanation:
        "One way is 8 × 5 = 40 ms, and the reply has to come back: 80 ms. A faster connection does not change it, and only a nearer server would.",
      hints: ["How long is one way?", "The reply travels too."],
    },
  ),
  term(
    { ...LOAD, id: "la-batches", seconds: 40 },
    "A model server stops answering requests one by one and waits to handle them sixteen at a time. Its throughput goes up. What else goes up?",
    "the latency",
    ["the bandwidth", "the distance", "the number of users"],
    {
      accept: ["latency", "latency of each request", "each request's latency"],
      explanation:
        "The first request of a batch waits for the others to come, and then for the work on all sixteen. More are finished in a second, and each takes longer.",
      hints: [
        "What does the first request of a batch do until the last one comes?",
        "It is the other of the two words.",
      ],
    },
  ),
  typedNumber(
    { ...LOAD, id: "la-workers", seconds: 80, difficulty: 0.25 },
    "A server can hold 120 requests in progress at once, and each takes 400 ms. How many requests a second can it answer at most?",
    300,
    {
      check: "120 / 0.4",
      explanation:
        "Requests in progress are the rate times the latency, so the rate is 120 / 0.4 = 300 a second. If the latency doubled, the same server could answer only 150.",
      hints: ["What ties the rate, the latency and the number in progress together?", "Put the latency in seconds."],
    },
  ),
  typedNumber(
    { ...TAIL, id: "la-one-in-twenty", seconds: 100 },
    "One call in twenty is slow, whatever the others do. A page makes 10 calls and waits for all of them. What percentage of pages is slow, to the nearest whole number?",
    40,
    {
      check: "round(100 * (1 - 0.95 ** 10))",
      explanation:
        "A page is quick only if all 10 calls are: 0.95^10 = 0.599. So 40 per cent of the pages are slow, though only 5 per cent of the calls are.",
      hints: ["When is a page quick?", "Multiply the chance of one quick call by itself, ten times."],
    },
  ),
  typedOutput(
    { ...LOAD, id: "la-one-worker", seconds: 110 },
    lines([
      "arrivals = [0, 1, 2, 10]",
      "work = 4",
      "",
      "free_at = 0",
      "for at in arrivals:",
      "    start = max(at, free_at)",
      "    free_at = start + work",
      "    print(free_at - at)",
    ]),
    "4\n7\n10\n6",
    {
      explanation:
        "One worker takes them in order. The first runs from 0 to 4. The second came at 1 and runs from 4 to 8, so it took 7, and the third came at 2 and is finished at 12. The last came at 10, had to wait until 12 and ended at 16, so it took 6.",
      hints: ["When is the worker free again after each one?", "The latency counts the wait as well as the work."],
    },
  ),
  writes(
    { ...LOAD, id: "la-queue", difficulty: 1 },
    "Write `latencies(arrivals, work, workers)`. `arrivals` holds the times at which requests come, in order, and `work[i]` says how long request `i` takes. There are `workers` workers. A request goes to a worker that is free when it comes, and otherwise waits for the first one to become free; requests are started in the order they came. Return the latency of each request, from its arrival to its end, in the order of arrival.",
    {
      fileName: "queue_times.py",
      starterCode: `def latencies(arrivals, work, workers):
    """Return how long each request took, waiting included."""
    return list(work)
`,
      tests: `def test_no_waiting():
    expect_equal(latencies([0, 10, 20], [5, 5, 5], 1), [5, 5, 5])


def test_one_worker_and_a_queue():
    expect_equal(latencies([0, 1, 2, 3], [4, 4, 4, 1], 1), [4, 7, 10, 10])


def test_a_worker_who_waits_for_work():
    expect_equal(latencies([0, 1, 50], [10, 10, 10], 1), [10, 19, 10])


def test_two_workers():
    expect_equal(latencies([0, 0, 0, 0], [3, 5, 3, 3], 2), [3, 5, 6, 8])


def test_more_workers_than_requests():
    expect_equal(latencies([0, 0, 1], [7, 2, 4], 8), [7, 2, 4])


def test_nobody_came():
    expect_equal(latencies([], [], 3), [])


def test_the_lists_are_left_alone():
    arrivals, work = [0, 1], [5, 5]
    latencies(arrivals, work, 1)
    expect_equal([arrivals, work], [[0, 1], [5, 5]])
`,
      solution: `import heapq


def latencies(arrivals, work, workers):
    """Return how long each request took, waiting included."""
    free = [0] * workers
    took = []
    for at, needs in zip(arrivals, work):
        end = max(at, heapq.heappop(free)) + needs
        heapq.heappush(free, end)
        took.append(end - at)
    return took
`,
      hints: [
        "Keep, for each worker, the time at which it is free again.",
        "The next request goes to the worker that is free the earliest. It starts then, or when the request comes, whichever is later.",
        "A heap gives the earliest time at once, but the smallest of a list does as well.",
      ],
    },
  ),

  // Caching.
  term(
    { ...FRESH, id: "ca-asks", seconds: 40 },
    "A reply may be kept, but the cache must ask the server before every use whether it is still good. Which word in `Cache-Control` says so?",
    "no-cache",
    ["no-store", "private", "immutable"],
    {
      explanation:
        "The name misleads: no-cache lets a cache keep the reply and makes it ask each time. The one that keeps nothing is no-store.",
      hints: ["The name does not say what it seems to say.", "The word that forbids keeping is another one."],
    },
  ),
  term(
    { ...KEY, id: "ca-orders", seconds: 40 },
    "Asha opens /orders and sees Ravi's orders, which a cache near them both had kept. Which word in `Cache-Control` would have kept the reply in Ravi's browser alone?",
    "private",
    ["public", "immutable", "no-cache"],
    {
      explanation:
        "With private only the user's own browser may keep the reply. A shared cache finds replies by their address, and /orders is the same address for everyone.",
      hints: ["There are two kinds of cache: a user's own, and one shared by many.", "It is about who may keep it."],
    },
  ),
  term(
    { ...KEY, id: "ca-year", seconds: 40 },
    "A page loads `/app.3f9c.js`, which caches keep for a year. A new version of the program goes live. What makes browsers fetch it?",
    "a new address",
    ["a 304 reply", "a new cookie", "the end of the year"],
    {
      accept: ["its new address", "the new address", "its address", "a new hash", "a new name", "its new name"],
      explanation:
        "The 3f9c is a hash of the contents, so the new version has another name, which no cache holds yet. The page that names it must not be kept, or browsers would go on asking for the old one.",
      hints: ["What is 3f9c worked out from?", "The old copy is never asked about, and never needs to be."],
    },
  ),
  reads(
    { ...KEY, id: "ca-forgets-user", seconds: 60 },
    lines([
      "kept = {}",
      "",
      "",
      "def page(path, user):",
      "    if path not in kept:",
      '        kept[path] = f"orders of {user}"',
      "    return kept[path]",
      "",
      "",
      'print(page("/orders", "ravi"))',
      'print(page("/orders", "asha"))',
    ]),
    "orders of ravi\norders of ravi",
    ["orders of ravi\norders of asha", "orders of asha\norders of asha", "orders of ravi\nNone"],
    {
      explanation:
        "The reply depends on the path and on the user, and the key holds only the path. The second person gets what was kept for the first.",
      hints: ["What is the key of the dict?", "Is anything worked out in the second call?"],
    },
  ),
  typedNumber(
    { ...FRESH, id: "ca-mean", seconds: 90, difficulty: 0.25 },
    "A cache answers in 2 ms. When it has no copy, which is 1 time in 10, the reply comes from the server and takes 102 ms in all. How many milliseconds does a request take on average?",
    12,
    {
      check: "round(0.9 * 2 + 0.1 * 102, 6)",
      explanation:
        "0.9 × 2 + 0.1 × 102 = 1.8 + 10.2 = 12. The few misses make up most of it, so going from 90 per cent to 95 per cent of hits nearly halves the mean.",
      hints: ["Out of ten requests, how many take each time?", "Add up ten requests and divide."],
    },
  ),
  typedWord(
    { ...FRESH, id: "ca-old-price", seconds: 75, difficulty: 0.25 },
    "A price was fetched at 10:00 with `Cache-Control: max-age=900`, and changed on the server at 10:02. At what time does the browser ask again at the latest, if the page is in use all the time? Answer as in 10:00.",
    "10:15",
    {
      accept: ["10.15", "10:15 am", "10:15am"],
      check: '"10:" + str(900 // 60)',
      explanation:
        "The copy is fresh for 900 seconds, 15 minutes, from when it was fetched. The change at 10:02 tells no cache anything, so the old price may be shown until 10:15.",
      hints: ["What does the change on the server tell the browser?", "How many minutes are 900 seconds?"],
    },
  ),
  writes(
    { ...FRESH, id: "ca-ttl", difficulty: 0.5 },
    "Write `kept(fetch, seconds, clock)`. It returns a function of one key that gives `fetch(key)`, but fetches a key again only when `seconds` or more have passed since its copy was fetched; until then it gives the copy. `clock()` tells the time in seconds. A copy may be `None`, and is then a copy like any other. If `fetch` fails, its error goes on to the caller, except when there is an old copy, which is given instead.",
    {
      fileName: "kept.py",
      starterCode: `def kept(fetch, seconds, clock):
    """Return a function that fetches a key, or gives a copy young enough."""
    copies = {}

    def get(key):
        if key not in copies:
            copies[key] = fetch(key)
        return copies[key]

    return get
`,
      tests: `now = 0
asked = []


def shop(key):
    asked.append(key)
    if now >= 500:
        raise ConnectionError("no reply")
    return None if key == "nothing" else f"{key} at {now}"


def fresh(seconds):
    global now
    now = 0
    asked.clear()
    return kept(shop, seconds, lambda: now)


def test_a_young_copy_is_used():
    global now
    get = fresh(60)
    first = get("dal")
    now = 59
    expect_equal([first, get("dal"), asked], ["dal at 0", "dal at 0", ["dal"]])


def test_an_old_copy_is_fetched_again():
    global now
    get = fresh(60)
    get("dal")
    now = 60
    expect_equal(get("dal"), "dal at 60")
    now = 119
    expect_equal([get("dal"), len(asked)], ["dal at 60", 2])


def test_each_key_has_its_own_age():
    global now
    get = fresh(10)
    get("dal")
    now = 6
    get("roti")
    now = 12
    expect_equal([get("dal"), get("roti")], ["dal at 12", "roti at 6"])


def test_none_is_a_copy():
    get = fresh(60)
    expect_equal([get("nothing"), get("nothing"), len(asked)], [None, None, 1])


def test_an_old_copy_is_better_than_an_error():
    global now
    get = fresh(60)
    get("dal")
    now = 500
    expect_equal(get("dal"), "dal at 0")


def test_with_no_copy_the_error_goes_on():
    global now
    get = fresh(60)
    now = 500
    try:
        get("dal")
    except ConnectionError:
        return
    raise AssertionError("the error was hidden")
`,
      solution: `def kept(fetch, seconds, clock):
    """Return a function that fetches a key, or gives a copy young enough."""
    copies = {}

    def get(key):
        if key in copies and clock() - copies[key][1] < seconds:
            return copies[key][0]
        try:
            copies[key] = (fetch(key), clock())
        except Exception:
            if key not in copies:
                raise
        return copies[key][0]

    return get
`,
      hints: [
        "Keep two things for each key: the value, and when it was fetched.",
        "Ask whether the key is there, rather than whether its value is `None`.",
        "Put only the fetch in a try. If it fails and there is a copy, give the copy, however old.",
      ],
    },
  ),
  writes(
    { ...KEY, id: "ca-one-fetch", difficulty: 1 },
    "Write `sharing(load)`, where `load` is an async function of one text. It returns a function that does the same, but when a key is asked for while an earlier call for the same key is still going on, both get the result of that one call. Once a call has ended, well or badly, the next one for that key calls `load` again. Nothing is kept longer than that.",
    {
      fileName: "sharing.ts",
      starterCode: `function sharing<T>(load: (key: string) => Promise<T>): (key: string) => Promise<T> {
  const going = new Map<string, Promise<T>>();
  return async (key) => {
    if (!going.has(key)) {
      going.set(key, load(key));
    }
    return going.get(key)!;
  };
}
`,
      tests: `const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

test("a thousand at once make one call", async () => {
  let calls = 0;
  const get = sharing(async (key) => {
    calls += 1;
    await wait(5);
    return key.toUpperCase();
  });
  const got = await Promise.all(Array.from({ length: 1000 }, () => get("dal")));
  expectEqual([calls, new Set(got).size, got[0]], [1, 1, "DAL"]);
});

test("each key has its own call", async () => {
  const asked: string[] = [];
  const get = sharing(async (key) => {
    asked.push(key);
    await wait(5);
    return key.length;
  });
  expectEqual(await Promise.all([get("dal"), get("roti"), get("dal")]), [3, 4, 3]);
  expectEqual(asked, ["dal", "roti"]);
});

test("the next one after the end calls again", async () => {
  let calls = 0;
  const get = sharing(async () => ++calls);
  expectEqual([await get("dal"), await get("dal"), await get("dal")], [1, 2, 3]);
});

test("a failure goes to all who wait, and is not kept", async () => {
  let calls = 0;
  const get = sharing(async () => {
    calls += 1;
    await wait(5);
    if (calls === 1) throw new Error("no reply");
    return "ready";
  });
  const both = await Promise.allSettled([get("dal"), get("dal")]);
  expectEqual(
    both.map((one) => one.status),
    ["rejected", "rejected"],
  );
  expectEqual([await get("dal"), calls], ["ready", 2]);
});
`,
      solution: `function sharing<T>(load: (key: string) => Promise<T>): (key: string) => Promise<T> {
  const going = new Map<string, Promise<T>>();
  return (key) => {
    const earlier = going.get(key);
    if (earlier) return earlier;
    const mine = load(key).finally(() => going.delete(key));
    going.set(key, mine);
    return mine;
  };
}
`,
      hints: [
        "A map from the key to the promise that is going on is all that is needed.",
        "The entry has to go when the promise settles, whether it was fulfilled or rejected.",
        "`finally` runs in both cases, and gives back a promise with the same result.",
      ],
    },
  ),

  // Rate limits.
  term(
    { ...BUCKET, id: "rl-header", seconds: 30 },
    "A server answers 429. Which header tells the client how long to wait?",
    "Retry-After",
    ["Cache-Control", "Expires", "If-None-Match"],
    {
      explanation:
        "`Retry-After: 30` asks for half a minute. A client that comes back sooner is only refused again, and a good one takes the number over its own idea of a pause.",
      hints: ["Its name says what the client does next, and when.", "The other headers here are about copies."],
    },
  ),
  term(
    { ...BUCKET, id: "rl-size", seconds: 45 },
    "Two clients have token buckets that fill at the same rate, one of size 5 and one of size 50. What does the larger bucket allow?",
    "a longer burst",
    ["a higher lasting rate", "a shorter wait", "a longer Retry-After"],
    {
      accept: ["longer bursts", "a bigger burst", "bigger bursts", "a larger burst", "larger bursts", "a burst"],
      explanation:
        "The size says how many requests may come at once after a quiet time. In the long run both clients get as many through as tokens come in, which is the same.",
      hints: ["What has a full bucket saved up?", "Over an hour, what decides how many get through?"],
    },
  ),
  amount(
    { ...BUCKET, id: "rl-window", seconds: 50 },
    "A server allows each client 100 requests in each minute of the clock and counts from 0 when a new minute begins. How many can a client get through in the two seconds from 10:04:59 to 10:05:01?",
    200,
    [100, 3, 50],
    {
      check: "2 * 100",
      explanation:
        "All 100 of the old minute in its last second, and all 100 of the new one in its first. A token bucket has no such moment, since it never forgets all at once.",
      hints: ["How many minutes of the clock do the two seconds touch?", "What happens to the count at 10:05:00?"],
    },
  ),
  typedNumber(
    { ...BUCKET, id: "rl-most", seconds: 90, difficulty: 0.25 },
    "A token bucket holds 20 tokens and gains 3 a second. It is full when a client begins to send as fast as it can. How many requests get through in the first 10 seconds?",
    50,
    {
      check: "20 + 3 * 10",
      explanation:
        "The 20 saved tokens go at once, and then every new token is used as it comes: 20 + 3 × 10 = 50. Over an hour the 20 would hardly matter.",
      hints: ["What is in the bucket at the start?", "How many tokens come in during the ten seconds?"],
    },
  ),
  typedOutput(
    { ...BUCKET, id: "rl-trace", seconds: 120 },
    lines([
      "size, rate = 2, 0.5",
      "tokens, last = size, 0",
      "for now in [0, 0, 1, 2, 8, 8, 8]:",
      "    tokens = min(size, tokens + (now - last) * rate)",
      "    last = now",
      "    if tokens >= 1:",
      "        tokens -= 1",
      '        print(now, "ok")',
      "    else:",
      "        print(now, 429)",
    ]),
    "0 ok\n0 ok\n1 429\n2 ok\n8 ok\n8 ok\n8 429",
    {
      explanation:
        "Two go at 0. At 1 there is half a token, which is not enough, and it is kept: at 2 there is a whole one. From 2 to 8 three tokens would come, but the bucket holds two.",
      hints: ["What is in the bucket after each request?", "How full can it be at 8?"],
    },
  ),
  writes(
    { ...BUCKET, id: "rl-limiter", difficulty: 0.5 },
    "Write the class `Limiter(size, rate, clock)`, a token bucket for each client. `ask(client)` returns 0 if the request may go, and takes a token for it; otherwise it takes nothing and returns how many seconds the client should wait until there is a whole token. A client that is met for the first time has a full bucket. `clock()` tells the time in seconds, `rate` is in tokens a second, and the tests use numbers that a float holds exactly.",
    {
      fileName: "limiter.py",
      starterCode: `class Limiter:
    def __init__(self, size, rate, clock):
        self.size = size
        self.rate = rate
        self.clock = clock
        self.tokens = size

    def ask(self, client):
        """Return 0 if the request may go, or how long to wait."""
        if self.tokens >= 1:
            self.tokens -= 1
            return 0
        return 1 / self.rate
`,
      tests: `now = 0


def limiter(size, rate):
    global now
    now = 0
    return Limiter(size, rate, lambda: now)


def asks(limit, client, times):
    global now
    got = []
    for at in times:
        now = at
        got.append(limit.ask(client))
    return got


def test_a_burst_and_then_a_wait():
    expect_equal(asks(limiter(3, 0.5), "asha", [0, 0, 0, 0]), [0, 0, 0, 2])


def test_part_of_a_token_is_kept():
    expect_equal(asks(limiter(1, 0.25), "asha", [0, 1, 3, 4, 5]), [0, 3, 1, 0, 3])


def test_a_refusal_costs_nothing():
    expect_equal(asks(limiter(1, 1), "asha", [0, 0.25, 0.5, 0.75, 1]), [0, 0.75, 0.5, 0.25, 0])


def test_it_never_holds_more_than_its_size():
    expect_equal(asks(limiter(2, 1), "asha", [0, 100, 100, 100]), [0, 0, 0, 1])


def test_each_client_has_a_bucket():
    limit = limiter(1, 0.5)
    expect_equal([limit.ask("asha"), limit.ask("ravi"), limit.ask("asha")], [0, 0, 2])


def test_a_new_client_who_comes_late():
    limit = limiter(2, 1)
    expect_equal(asks(limit, "asha", [50, 50, 50]), [0, 0, 1])
    expect_equal(asks(limit, "ravi", [51, 51, 51]), [0, 0, 1])
`,
      solution: `class Limiter:
    def __init__(self, size, rate, clock):
        self.size = size
        self.rate = rate
        self.clock = clock
        self.buckets = {}

    def ask(self, client):
        """Return 0 if the request may go, or how long to wait."""
        now = self.clock()
        had, when = self.buckets.get(client, (self.size, now))
        have = min(self.size, had + (now - when) * self.rate)
        goes = have >= 1
        self.buckets[client] = (have - 1 if goes else have, now)
        return 0 if goes else (1 - have) / self.rate
`,
      hints: [
        "Keep two numbers for each client: the tokens, and when they were last counted.",
        "Nothing has to run in between. When a request comes, work out how many tokens the time since then has brought.",
        "What is missing is 1 less the tokens there are, and the rate says how long that takes.",
      ],
    },
  ),
  writes(
    { ...BUCKET, id: "rl-server", difficulty: 1 },
    'Write a FastAPI app named `app` with `GET /quote`, which answers `{"quote": "stay curious"}`. The header `X-Key` says who asks; without it the answer is 401. Each key may make 3 requests in each window of 60 seconds, a window that begins with the key\'s first request and is followed by a new one at the first request after its end. A request over the limit gets 429, with a `Retry-After` header that holds the whole seconds, rounded up, until the window ends. Take the time in seconds from `app.state.clock()`, a clock that the tests replace.',
    {
      fileName: "quotes.py",
      starterCode: `import math
import time

from fastapi import FastAPI, Header, HTTPException

app = FastAPI()
app.state.clock = time.monotonic


@app.get("/quote")
def quote():
    return {"quote": "stay curious"}
`,
      tests: `from fastapi.testclient import TestClient

client = TestClient(app)


def ask(key, at):
    app.state.clock = lambda: at
    reply = client.get("/quote", headers={"X-Key": key} if key else {})
    return reply.status_code, reply.headers.get("retry-after")


def test_what_it_says():
    expect_equal(client.get("/quote", headers={"X-Key": "first"}).json(), {"quote": "stay curious"})


def test_nobody():
    expect_equal(ask(None, 0), (401, None))


def test_three_and_no_more():
    got = [ask("a", at) for at in [0, 10, 20, 20.5]]
    expect_equal(got, [(200, None), (200, None), (200, None), (429, "40")])


def test_a_new_window():
    got = [ask("b", at)[0] for at in [100, 100, 100, 159.5, 160, 160, 160, 161]]
    expect_equal(got, [200, 200, 200, 429, 200, 200, 200, 429])


def test_a_window_begins_with_a_request():
    got = [ask("c", at) for at in [200, 290, 290, 300, 301]]
    expect_equal(got, [(200, None), (200, None), (200, None), (200, None), (429, "49")])


def test_keys_do_not_share():
    expect_equal([ask(key, 400)[0] for key in ["d", "d", "d", "e", "d", "e"]], [200, 200, 200, 200, 429, 200])
`,
      solution: `import math
import time

from fastapi import FastAPI, Header, HTTPException

app = FastAPI()
app.state.clock = time.monotonic
windows: dict[str, tuple[float, int]] = {}


@app.get("/quote")
def quote(x_key: str | None = Header(default=None)):
    if x_key is None:
        raise HTTPException(status_code=401)
    now = app.state.clock()
    began, used = windows.get(x_key, (now, 0))
    if now - began >= 60:
        began, used = now, 0
    if used == 3:
        wait = math.ceil(began + 60 - now)
        raise HTTPException(status_code=429, headers={"Retry-After": str(wait)})
    windows[x_key] = (began, used + 1)
    return {"quote": "stay curious"}
`,
      hints: [
        "Keep for each key when its window began and how many requests it has had.",
        "FastAPI gives you the header as a parameter named `x_key`, with `Header(default=None)`.",
        "`HTTPException` takes `headers`, a dict of texts.",
      ],
    },
  ),

  // Retries.
  term(
    { ...PAUSES, id: "rt-jitter", seconds: 35 },
    "A server fails for a moment, and a thousand clients try again exactly 1 second later, then 2, then 4. What is missing from their pauses?",
    "a random part",
    ["a longer limit", "a cookie", "a smaller first pause"],
    {
      accept: ["jitter", "randomness", "random jitter", "chance"],
      explanation:
        "They failed together and wait equally long, so they come back together, as one great wave each time. Jitter, a random part of each pause, spreads them out.",
      hints: ["Why do they all come at the same moment?", "The pauses grow already, and that did not help."],
    },
  ),
  term(
    { ...PAUSES, id: "rt-which-status", seconds: 40 },
    "A GET has failed. With which of these statuses is it worth sending the same request again after a pause?",
    "503",
    ["400", "404", "422"],
    {
      explanation:
        "503 says that the server cannot answer just now, which may pass. The others say that something is wrong with the request itself, and the same request will be just as wrong again.",
      hints: ["Whose fault is a status that begins with 4?", "What might be different in two seconds?"],
    },
  ),
  term(
    { ...CARE, id: "rt-breaker", seconds: 45 },
    "After five failures in a row a client stops calling a service for 30 seconds, and every call fails at once without being sent. In which state is its circuit breaker?",
    "open",
    ["closed", "half open", "asleep"],
    {
      explanation:
        "It is named after an electric circuit: open means that nothing flows. After the 30 seconds it is half open and lets one call through to see.",
      hints: ["Think of a switch in an electric circuit.", "In a closed circuit the current flows."],
    },
  ),
  amount(
    { ...CARE, id: "rt-layers", seconds: 50 },
    "An app calls a gateway, the gateway a service and the service a database. Each of the three makes up to 4 tries of its call. The database is down. How many queries does one tap in the app cause at most?",
    64,
    [12, 4, 16],
    {
      check: "4 ** 3",
      explanation:
        "Every try of the app makes 4 tries of the gateway, each of which makes 4 of the service: 4 × 4 × 4 = 64. With tries at one layer alone there would be 4.",
      hints: ["How many does the service make each time it is called?", "The layers multiply, they do not add."],
    },
  ),
  typedNumber(
    { ...PAUSES, id: "rt-total", seconds: 110 },
    "A client gives each try 2 seconds and makes 4 tries. Between them it waits 1 second, then 2, then 4, without jitter. The server never answers. After how many seconds does the client give up?",
    15,
    {
      check: "4 * 2 + 1 + 2 + 4",
      explanation:
        "Four tries of 2 seconds and three pauses: 8 + 1 + 2 + 4 = 15. A person has long since gone, so the time limit of the whole matters as much as that of one try.",
      hints: ["How many pauses are there between four tries?", "Each try takes its full time limit."],
    },
  ),
  typedWord(
    { ...CARE, id: "rt-post", seconds: 70, difficulty: 0.25 },
    "`POST /payments` gave no reply in time, and the client wants to try again. What must the first request have carried for that to be safe?",
    "an idempotency key",
    {
      accept: [
        "idempotency key",
        "Idempotency-Key",
        "an Idempotency-Key header",
        "the idempotency key",
        "a unique key",
        "an idempotent key",
      ],
      explanation:
        "No reply does not mean that nothing was done: the payment may have gone through and the answer been lost. With the same key on both, the server does it once and gives the first answer again.",
      hints: [
        "Could the payment have been made already?",
        "The server has to know that the second is the first again.",
      ],
    },
  ),
  typedOutput(
    { ...PAUSES, id: "rt-trace", seconds: 120 },
    lines([
      "const statuses = [503, 429, 503, 200];",
      "let waited = 0;",
      "",
      "for (let attempt = 0; attempt < 5; attempt++) {",
      "  const status = statuses[attempt];",
      "  if (status < 500 && status !== 429) {",
      "    console.log(status, waited);",
      "    break;",
      "  }",
      "  waited += Math.min(300, 100 * 2 ** attempt);",
      "  console.log(waited);",
      "}",
    ]),
    "100\n300\n600\n200 600",
    {
      lang: "ts",
      explanation:
        "Attempts 0, 1 and 2 fail with a status worth trying again. Their pauses are 100, 200 and 300, since 400 is cut to the limit, so the sums are 100, 300 and 600. The fourth is a 200, which ends the loop.",
      hints: ["Which statuses go past the if?", "The third pause would be 400 without the limit."],
    },
  ),
  writes(
    { ...PAUSES, id: "rt-again", difficulty: 1 },
    "Write `tryAgain(send, tries, sleep, random)`. `send()` makes one request and gives a promise of a `Response`, which rejects when there is no reply. Try up to `tries` times in all. No reply, a 429 and any 5xx are worth another try; every other reply is returned at once. Before try `n + 1`, wait `random() * 500 * 2 ** (n - 1)` milliseconds, at most `random() * 8000`, but never less than the seconds in the reply's `Retry-After` header, if it has one. When the tries are used up, return the last reply, or throw the last error.",
    {
      fileName: "try-again.ts",
      starterCode: `async function tryAgain(
  send: () => Promise<Response>,
  tries: number,
  sleep: (ms: number) => Promise<void>,
  random: () => number,
): Promise<Response> {
  let reply = await send();
  for (let n = 1; n < tries && !reply.ok; n++) {
    await sleep(500);
    reply = await send();
  }
  return reply;
}
`,
      tests: `type Step = number | "no reply" | [number, string];

/** A server that goes through its steps, and a sleep that only writes down how long it was asked for. */
function server(steps: Step[]) {
  const slept: number[] = [];
  let sent = 0;
  const send = async () => {
    const step = steps[Math.min(sent, steps.length - 1)];
    sent += 1;
    if (step === "no reply") throw new TypeError("fetch failed " + sent);
    const [status, after] = typeof step === "number" ? [step, null] : step;
    return new Response("", { status, headers: after === null ? {} : { "Retry-After": after } });
  };
  const sleep = async (ms: number) => void slept.push(ms);
  return { send, sleep, slept, sent: () => sent };
}

test("a good reply needs one try", async () => {
  const s = server([200]);
  expectEqual([(await tryAgain(s.send, 3, s.sleep, () => 1)).status, s.sent(), s.slept], [200, 1, []]);
});

test("a 404 or a 400 is returned at once", async () => {
  for (const status of [400, 404, 422]) {
    const s = server([status, 200]);
    expectEqual([(await tryAgain(s.send, 3, s.sleep, () => 1)).status, s.sent()], [status, 1]);
  }
});

test("the pauses double", async () => {
  const s = server([503, 500, 429, 200]);
  expectEqual([(await tryAgain(s.send, 5, s.sleep, () => 1)).status, s.slept], [200, [500, 1000, 2000]]);
});

test("up to a limit, and by chance", async () => {
  const s = server([503, 503, 503, 503, 503, 503, 200]);
  await tryAgain(s.send, 9, s.sleep, () => 0.5);
  expectEqual(s.slept, [250, 500, 1000, 2000, 4000, 4000]);
});

test("Retry-After is the least", async () => {
  const s = server([[429, "3"], [429, "1"], [503, "0"], 200]);
  await tryAgain(s.send, 5, s.sleep, () => 1);
  expectEqual(s.slept, [3000, 1000, 2000]);
});

test("no reply is tried again", async () => {
  const s = server(["no reply", 503, "no reply", 201]);
  expectEqual([(await tryAgain(s.send, 4, s.sleep, () => 1)).status, s.sent()], [201, 4]);
});

test("gives the last reply when the tries are used up, without another pause", async () => {
  const s = server([503, 500, 502]);
  expectEqual([(await tryAgain(s.send, 3, s.sleep, () => 1)).status, s.sent(), s.slept.length], [502, 3, 2]);
});

test("or throws the last error", async () => {
  const s = server([503, "no reply"]);
  let message = "";
  try {
    await tryAgain(s.send, 2, s.sleep, () => 1);
  } catch (error) {
    message = error instanceof Error ? error.message : "something else";
  }
  expectEqual([message, s.sent()], ["fetch failed 2", 2]);
});
`,
      solution: `async function tryAgain(
  send: () => Promise<Response>,
  tries: number,
  sleep: (ms: number) => Promise<void>,
  random: () => number,
): Promise<Response> {
  for (let n = 1; ; n++) {
    let least = 0;
    try {
      const reply = await send();
      const mayPass = reply.status === 429 || reply.status >= 500;
      if (!mayPass || n >= tries) return reply;
      least = Number(reply.headers.get("Retry-After") ?? 0) * 1000;
    } catch (error) {
      if (n >= tries) throw error;
    }
    await sleep(Math.max(least, random() * Math.min(8000, 500 * 2 ** (n - 1))));
  }
}
`,
      hints: [
        "Count the tries from 1, and ask in two places whether this was the last: after a reply, and after an error.",
        "`send()` has to be awaited inside a try, or its rejection is not caught.",
        "Work out the random pause with its limit, then take the larger of it and what the header asks.",
      ],
    },
  ),
  writes(
    { ...CARE, id: "rt-circuit", difficulty: 0.5 },
    'Write the class `Breaker(limit, rest, clock)`. `call(work)` runs `work()` and returns what it gives, and an error goes on to the caller. After `limit` failures in a row the breaker is open: for `rest` seconds from the last failure, `call` raises `RuntimeError("open")` without running anything. After that one call is let through: if it works the breaker is closed and counts from 0 again, and if it fails the breaker is open for another `rest` seconds.',
    {
      fileName: "breaker.py",
      starterCode: `class Breaker:
    def __init__(self, limit, rest, clock):
        self.limit = limit
        self.rest = rest
        self.clock = clock
        self.failures = 0

    def call(self, work):
        """Run the work, unless it has failed too often of late."""
        if self.failures >= self.limit:
            raise RuntimeError("open")
        try:
            return work()
        except Exception:
            self.failures += 1
            raise
`,
      tests: `now = 0


def play(limit, rest, steps):
    """Go through (time, works) pairs, and say what became of each call."""
    global now
    breaker = Breaker(limit, rest, lambda: now)
    seen = []
    for at, works in steps:
        now = at
        ran = []

        def work():
            ran.append(True)
            if not works:
                raise ConnectionError("no reply")
            return "ok"

        try:
            seen.append(breaker.call(work))
        except ConnectionError:
            seen.append("failed")
        except RuntimeError as error:
            seen.append(str(error) if not ran else "ran all the same")
    return seen


def test_all_is_well():
    expect_equal(play(2, 30, [(0, True), (1, True)]), ["ok", "ok"])


def test_it_opens_after_the_limit():
    expect_equal(play(2, 30, [(0, False), (1, False), (2, True), (30, True)]), ["failed", "failed", "open", "open"])


def test_only_failures_in_a_row_count():
    steps = [(0, False), (1, True), (2, False), (3, True)]
    expect_equal(play(2, 30, steps), ["failed", "ok", "failed", "ok"])


def test_after_the_rest_it_closes_again():
    steps = [(0, False), (1, False), (31, True), (32, False), (33, True)]
    expect_equal(play(2, 30, steps), ["failed", "failed", "ok", "failed", "ok"])


def test_or_opens_again_at_once():
    steps = [(0, False), (1, False), (31, False), (32, True), (60, True), (61, True)]
    expect_equal(play(2, 30, steps), ["failed", "failed", "failed", "open", "open", "ok"])


def test_a_limit_of_one():
    expect_equal(play(1, 10, [(0, False), (9, True), (10, True)]), ["failed", "open", "ok"])
`,
      solution: `class Breaker:
    def __init__(self, limit, rest, clock):
        self.limit = limit
        self.rest = rest
        self.clock = clock
        self.failures = 0
        self.failed_at = 0

    def call(self, work):
        """Run the work, unless it has failed too often of late."""
        if self.failures >= self.limit and self.clock() - self.failed_at < self.rest:
            raise RuntimeError("open")
        try:
            result = work()
        except Exception:
            self.failures += 1
            self.failed_at = self.clock()
            raise
        self.failures = 0
        return result
`,
      hints: [
        "Remember when the last failure was, beside how many there have been in a row.",
        "It is open only while both are true: enough failures, and too little time since the last.",
        "What has to happen to the count when a call works?",
      ],
    },
  ),
];

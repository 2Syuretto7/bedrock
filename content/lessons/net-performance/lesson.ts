import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "net-performance",
  title: "Latency and limits",
  dek: "An API that answers in ten milliseconds can still feel slow, fall over on a busy evening and be knocked down again by its own clients as it gets up. Learn to say how fast it is without fooling yourself, to answer from a copy when the copy is good enough, to refuse what is too much, and to try again in a way that helps.",
  minutes: 60,
  teaches: [
    {
      id: "net.latency",
      title:
        "Latency and throughput: latency is how long one request takes, throughput how many are finished in a second, and either can improve while the other gets worse; requests in progress are, on average, the rate times the latency; latencies are spread out with a long tail, so they are told by percentiles, p50 and p99, and not by a mean; a page that needs a hundred answers waits for the slowest, so 63 per cent of such pages meet the slowest one per cent; distance costs round trips that no bandwidth buys back; and as a server nears its full rate, waiting in the queue grows without limit",
    },
    {
      id: "net.caching",
      title:
        "Caching: a reply kept and used again, by a browser, a shared cache near the reader or the server itself; Cache-Control says how, max-age for how long without asking, no-cache to ask each time, no-store to keep nothing and private to keep it out of shared caches; a stale copy is checked with If-None-Match and the ETag, and 304 says that it is still good, with no body; the cache's key must hold everything the reply depends on, or one user sees another's page; a copy may always be out of date, so a file whose address changes with its contents can be kept for ever and anything else needs a time or a way to be told; and when a popular entry runs out, one request should fill it and not a thousand",
    },
    {
      id: "net.rate-limits",
      title:
        "Rate limits: a server protects itself, and each client from the others, by allowing so many requests a key, a user or an address; past that it answers 429, with Retry-After to say when to come back; a token bucket holds up to so many tokens, gains them at a steady rate and gives one to each request, so it allows a short burst and holds to the rate in the long run, with two numbers kept for each client; a count for each fixed minute is simpler and lets twice the limit through around the turn of the minute; several servers must share the counts; and refusing early, while it is still cheap, keeps a busy server answering the rest",
    },
    {
      id: "net.retries",
      title:
        "Timeouts and retries: a call without a time limit can hold its caller for ever, so every call has one, somewhat above the slowest replies that are worth waiting for; what is tried again is what may pass, no reply, 429 and 5xx, and only if doing it twice is safe; the pauses double from try to try, up to a limit, and a random part of each, jitter, keeps clients that failed together from coming back together; tries are few, and made at one layer alone, since three layers of three tries make 27 calls; the time left is passed on, so that nobody works on an answer that no one waits for; and after many failures in a row a client stops calling for a while",
    },
  ],
  requires: ["net.http", "net.server", "net.idempotency", "ts.fetch"],
  revisits: [
    "stats.quantiles",
    "conc.memory-model",
    "ts.promises",
    "ts.concurrency",
    "ts.generics",
    "net.sse",
    "net.websockets",
    "net.grpc",
    "net.sessions",
    "net.tokens",
    "net.cors",
    "net.oauth",
    "net.validation",
  ],
  links: [
    {
      type: "applies",
      from: "stats.quantiles",
      to: "net.latency",
      note: "The p99 of a service is the 99th percentile of its latencies: one request in a hundred takes longer, and a mean says nothing of it.",
    },
    {
      type: "contrasts",
      from: "conc.memory-model",
      to: "net.caching",
      note: "One core may read an old value from its cache until the hardware brings it up to date, in nanoseconds; an HTTP cache may serve an old reply for as long as max-age said, and nothing tells it.",
    },
    {
      type: "applies",
      from: "net.idempotency",
      to: "net.retries",
      note: "A client may try again only what is safe to do twice, so a POST needs a key before it can have a retry.",
    },
  ],
  tries: [
    {
      id: "nf-try-tail",
      fileName: "tail.py",
      code: 'import random\n\nrandom.seed(4)\n\n\ndef latency():\n    """One reply in a hundred is slow."""\n    return random.uniform(8, 12) if random.random() < 0.99 else random.uniform(200, 400)\n\n\ndef percentile(values, p):\n    return sorted(values)[round(len(values) * p / 100) - 1]\n\n\nfor parts in [1, 10, 100]:\n    pages = [max(latency() for _ in range(parts)) for _ in range(2000)]\n    slow = sum(page > 100 for page in pages) / len(pages)\n    print(f"{parts:3} parts: p50 {percentile(pages, 50):3.0f} ms, p99 {percentile(pages, 99):3.0f} ms, {slow:.0%} slow")\n',
    },
    {
      id: "nf-try-etag",
      fileName: "menu.py",
      code: 'from fastapi import FastAPI, Header, Response\nfrom fastapi.testclient import TestClient\n\napp = FastAPI()\nmenu = {"version": 7, "dishes": ["dal", "roti", "kheer"] * 50}\n\n\n@app.get("/menu")\ndef read_menu(response: Response, if_none_match: str | None = Header(default=None)):\n    tag = f\'"{menu["version"]}"\'\n    rules = {"ETag": tag, "Cache-Control": "private, max-age=60"}\n    if if_none_match == tag:\n        return Response(status_code=304, headers=rules)\n    response.headers.update(rules)\n    return menu["dishes"]\n\n\nclient = TestClient(app)\nfirst = client.get("/menu")\nprint(first.status_code, len(first.content), first.headers["cache-control"])\nkept = first.headers["etag"]\nagain = client.get("/menu", headers={"If-None-Match": kept})\nprint(again.status_code, len(again.content))\nmenu["version"] += 1\nprint(client.get("/menu", headers={"If-None-Match": kept}).status_code)\n',
    },
    {
      id: "nf-try-pauses",
      fileName: "pauses.ts",
      code: 'const longest = 8000;\n\nfunction pause(attempt: number): number {\n  return Math.random() * Math.min(longest, 500 * 2 ** attempt);\n}\n\nfor (const client of ["asha", "ravi", "mina"]) {\n  let at = 0;\n  const tries: string[] = [];\n  for (let attempt = 0; attempt < 5; attempt++) {\n    at += pause(attempt);\n    tries.push((at / 1000).toFixed(1));\n  }\n  console.log(client, tries.join("  "));\n}\n',
    },
  ],
});

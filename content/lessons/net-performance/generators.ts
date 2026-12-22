import "server-only";
import { number, output, quick, retry, short, tsProgram, word } from "@/content/make";
import { lines, others } from "@/content/networking";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const CLIENTS = ["asha", "ravi", "mina", "omar", "lata", "dev"];
const round = (n: number, places = 3) => Math.round(n * 10 ** places) / 10 ** places;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const ascending = (a: number, b: number) => a - b;

/** The value that p in a hundred are at or below, by nearest rank. */
const percentile = (xs: number[], p: number) => [...xs].sort(ascending)[Math.ceil((xs.length * p) / 100) - 1];

/** Moments that only go up, a few seconds apart. */
const moments = (rng: Rng, n: number, most: number) => {
  const at = [0];
  while (at.length < n) at.push(at.at(-1)! + rng.int(1, most));
  return at;
};

/** Which requests a token bucket lets through. */
const lets = (size: number, rate: number, at: number[]) => {
  let tokens = size;
  let last = 0;
  return at.map((now) => {
    tokens = Math.min(size, tokens + (now - last) * rate);
    last = now;
    if (tokens < 1) return false;
    tokens -= 1;
    return true;
  });
};

const templates: Generator[] = [
  // Latency.
  quick({
    id: "net.latency.in-progress",
    concept: "net.latency",
    slot: "la-load",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const rate = rng.int(2, 60) * 10;
        const ms = rng.pick([20, 50, 100, 200, 250, 500, 1500, 2000]);
        const right = (rate * ms) / 1000;
        if (!Number.isInteger(right) || right < 2) return null;
        const wrong = others(right, [rate * ms, rate / (ms / 1000), right * 10, right / 10, rate, right * 2]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A server gets ${rate} requests a second, and each takes ${ms} ms. How many are in progress at a time, on average?`,
            right,
            {
              check: `${rate} * ${ms} / 1000`,
              explanation: `Requests in progress are the rate times the latency, in the same unit of time: ${rate} × ${ms / 1000} = ${right}. If the latency doubled, so would this, with no more users.`,
              hints: [
                "The rate is in seconds and the latency in milliseconds.",
                "How many come while one is worked on?",
              ],
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "net.latency.trips",
    concept: "net.latency",
    slot: "la-load",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const trip = rng.int(2, 25) * 10;
        const work = rng.pick([5, 10, 15, 20, 30]);
        const calls = rng.int(2, 6);
        const together = rng.int(0, 1) === 1;
        const right = together ? trip + work : calls * (trip + work);
        const wrong = others(right, [
          calls * (trip + work),
          trip + work,
          trip + calls * work,
          calls * trip + work,
          trip,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A page needs ${calls} answers from an API ${trip} ms away, there and back, over connections that are open already. Each answer takes the server ${work} ms. ${together ? "The page asks for all of them at once, and the server works on them at the same time." : "The page asks for each when it has the one before."} How many milliseconds does it take?`,
            right,
            {
              check: together ? `max([${trip} + ${work}] * ${calls})` : `sum([${trip} + ${work}] * ${calls})`,
              explanation: together
                ? `All ${calls} are under way at the same time, so it takes as long as one: ${trip} + ${work} = ${right} ms. One after another it would be ${calls * (trip + work)} ms.`
                : `Each needs its own round trip: ${calls} × (${trip} + ${work}) = ${right} ms. Asked for at once, they would take ${trip + work} ms.`,
              hints: [
                "How long does one answer take, the way there and back included?",
                "Do the round trips happen one after another, or at the same time?",
              ],
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "net.latency.percentile-of-many",
    concept: "net.latency",
    slot: "la-tail",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const [p, share] = rng.pick([
          [50, 0.5],
          [90, 0.1],
          [95, 0.05],
          [99, 0.01],
        ]);
        const requests = rng.int(1, 40) * 1000;
        const ms = rng.int(3, 90) * 10;
        const right = round(requests * share);
        const wrong = others(right, [requests - right, right * 10, right / 10, (requests * p) / 1000, requests, ms]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A service answered ${requests} requests in an hour, with a p${p} of ${ms} ms. About how many of them took longer than ${ms} ms?`,
            right,
            {
              check: `round(${requests} * (100 - ${p}) / 100)`,
              explanation: `${p} in a hundred were at or below ${ms} ms, so ${100 - p} in a hundred took longer: ${requests} × ${share} = ${right}. In a busy service a small share is still many people.`,
              hints: [`What share is above a p${p}?`, "Take that share of all the requests."],
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "net.latency.nearest-rank",
    concept: "net.latency",
    slot: "la-tail",
    seconds: 100,
    make(rng) {
      const quicks = Array.from({ length: 8 }, () => rng.int(8, 40));
      const slow = [rng.int(90, 200), rng.int(300, 900)];
      const all = rng.shuffle([...quicks, ...slow]);
      const p = rng.pick([50, 80, 90]);
      const right = percentile(all, p);
      return number(
        `Ten requests took ${all.join(", ")} ms. The p${p} is the smallest of these numbers that at least ${p} per cent of the requests are at or below. What is it?`,
        right,
        {
          check: `sorted([${all.join(", ")}])[${p} // 10 - 1]`,
          explanation: `In order they are ${[...all].sort(ascending).join(", ")}. ${p} per cent of ten is ${p / 10}, and the ${p / 10}th is ${right}. The mean is ${round(sum(all) / 10, 1)}, which ${sum(all) / 10 > percentile(all, 80) ? "only the two slowest are above" : "says little about any of them"}.`,
          hints: ["Put them in order first.", `Then count up to ${p} per cent of ten.`],
        },
      );
    },
  }),
  short({
    id: "net.latency.queue",
    concept: "net.latency",
    slot: "la-load",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const work = rng.int(3, 9);
        const at = moments(rng, 4, work);
        let free = 0;
        const took = at.map((t) => {
          free = Math.max(t, free) + work;
          return free - t;
        });
        if (took.at(-1)! === work) return null;
        const code = lines([
          `free_at = 0`,
          `for at in [${at.join(", ")}]:`,
          `    free_at = max(at, free_at) + ${work}`,
          `    print(free_at - at, end=" ")`,
          `print()`,
        ]);
        return output(code, took.join(" "), {
          explanation: `One worker takes ${work} for each request, in order, so the ends are ${at.map((t, i) => t + took[i]).join(", ")}. Each latency is the end less the arrival, the wait in the queue included: ${took.join(", ")}.`,
          hints: ["Find when each request ends, one after another.", "Then take away when it came."],
        });
      });
    },
  }),
  short({
    id: "net.latency.fan-out",
    concept: "net.latency",
    slot: "la-tail",
    seconds: 110,
    make(rng) {
      return retry(() => {
        const share = rng.pick([1, 2, 5, 10]);
        const parts = rng.pick([2, 3, 5, 8, 10, 20, 30, 50, 100]);
        const right = Math.round(100 * (1 - (1 - share / 100) ** parts));
        if (right > 97 || right === share) return null;
        const good = 1 - share / 100;
        return number(
          `${share === 1 ? "One call in a hundred is" : `${share} calls in a hundred are`} slow, each by its own chance. A page makes ${parts} calls at the same time and waits for all of them. What percentage of pages is slow, to the nearest whole number?`,
          right,
          {
            check: `round(100 * (1 - ${good} ** ${parts}))`,
            explanation: `A page is quick when all ${parts} calls are: ${good}^${parts} = ${round(good ** parts)}. The rest, ${right} per cent, meet at least one slow call.`,
            hints: ["What is the chance that all of the calls are quick?", "Take it from 1."],
          },
        );
      });
    },
  }),
  short({
    id: "net.latency.batch",
    concept: "net.latency",
    slot: "la-load",
    difficulty: 0.75,
    seconds: 90,
    make(rng) {
      return retry(() => {
        const fixed = rng.pick([20, 30, 40, 60, 80, 90]);
        const each = rng.pick([1, 2, 5, 10]);
        const size = rng.pick([4, 8, 10, 16, 20, 32]);
        const ms = fixed + each * size;
        const right = (size * 1000) / ms;
        if (!Number.isInteger(right)) return null;
        const alone = round(1000 / (fixed + each), 1);
        return number(
          `A GPU needs ${fixed} ms for any batch and ${each} ms more for each request in it. It handles batches of ${size}, one after another. How many requests does it finish in a second?`,
          right,
          {
            check: `${size} * 1000 / (${fixed} + ${each} * ${size})`,
            explanation: `A batch takes ${fixed} + ${size} × ${each} = ${ms} ms, so there are ${round(1000 / ms, 2)} batches a second, with ${right} requests in them. One at a time it would be ${alone} a second, each after ${fixed + each} ms and not ${ms}.`,
            hints: [
              "How long does one batch take?",
              "How many batches are there in 1000 ms, and how many requests in each?",
            ],
          },
        );
      });
    },
  }),

  // Caching.
  quick({
    id: "net.caching.which-word",
    concept: "net.caching",
    slot: "ca-fresh",
    seconds: 50,
    make(rng) {
      const [answer, cases, why] = rng.pick<[string, string[], string]>([
        [
          "no-store",
          [
            "a one-time code for signing in, which must not be written down anywhere",
            "a bank statement that must leave no copy, even in the user's own browser",
            "a new API key, shown once and never kept",
          ],
          "nothing may keep it, not even the browser",
        ],
        [
          "no-cache",
          [
            "the home page that names the current version of the program: a copy may be kept, but it must be checked before every use",
            "a news page with an ETag: a copy may be kept, but no reader may see an old one",
            "a menu that a browser may keep, if it asks each time whether it has changed",
          ],
          "it may be kept, and is checked each time, which costs a round trip but usually no body",
        ],
        [
          "private",
          [
            "a list of the user's own orders, which their browser may keep for a minute and no shared cache may",
            "a page that greets the user by name, which only that user's browser may keep",
            "a user's settings, which a cache shared with other people must never hold",
          ],
          "only the user's own browser may keep it, since the address is the same for every user",
        ],
        [
          "immutable",
          [
            "`/app.91ce.js`, whose address changes with its contents and which no browser needs to ask about again while it is fresh",
            "a photo whose address is a hash of its bytes: no copy ever has to be checked",
            "version 4.2.0 of a library, at an address that will never hold anything else",
          ],
          "what is at this address never changes, so there is never anything to ask",
        ],
      ]);
      const what = rng.pick(cases);
      const all = ["no-store", "no-cache", "private", "immutable"];
      const path = rng.pick(["/a", "/b", "/c", "/d", "/e", "/f"]);
      return {
        ...word(
          `The reply to \`GET ${path}\` is ${what}. Which word belongs in its \`Cache-Control\`: \`no-store\`, \`no-cache\`, \`private\` or \`immutable\`?`,
          answer,
          {
            check: `"${answer}"`,
            explanation: `\`${answer}\`: ${why}.`,
            hints: ["Who may keep a copy, if anyone?", "And must the copy be checked before it is used?"],
          },
        ),
        wrong: all.filter((w) => w !== answer),
      };
    },
  }),
  quick({
    id: "net.caching.seen-until",
    concept: "net.caching",
    slot: "ca-fresh",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const life = rng.pick([30, 60, 90, 120, 300, 600]);
        const fetched = rng.int(1, 40) * 5;
        const changed = fetched + rng.int(1, Math.max(1, life / 10 - 1)) * 5;
        const right = fetched + life;
        const wrong = others(right, [changed, changed + life, life, fetched, right + life]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `At second ${fetched} a browser fetches a price sent with \`Cache-Control: max-age=${life}\`. At second ${changed} the price changes on the server. Until which second may the browser go on showing the old one?`,
            right,
            {
              check: `next(t for t in range(${fetched}, 5000) if t - ${fetched} >= ${life})`,
              explanation: `The copy is fresh for ${life} seconds from when it was fetched: ${fetched} + ${life} = ${right}. The change at ${changed} reaches nobody who has a copy.`,
              hints: ["From when does max-age count?", "Does the change on the server tell the browser anything?"],
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "net.caching.key-parts",
    concept: "net.caching",
    slot: "ca-key",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const users = rng.int(3, 9);
        const languages = rng.int(2, 6);
        const pages = rng.int(2, 9) * 5;
        const byUser = rng.int(0, 1) === 1;
        const right = byUser ? pages * users : pages * languages;
        const wrong = others(right, [
          pages,
          pages * users * languages,
          pages * users,
          pages * languages,
          pages + users,
          pages + languages,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A cache in a server keeps ${pages} pages. ${byUser ? "Each page names the signed-in user, and is in one language alone" : `Each page comes in ${languages} languages and is the same for every user`}. There are ${users} users${byUser ? "" : " who between them read every language"}. How many entries does the cache need, if everyone opens every page${byUser ? "" : " in every language"} and nobody may see a wrong one?`,
            right,
            {
              check: byUser
                ? `len({(page, user) for page in range(${pages}) for user in range(${users})})`
                : `len({(page, language) for page in range(${pages}) for language in range(${languages})})`,
              explanation: byUser
                ? `The reply depends on the page and on the user, so both are in the key: ${pages} × ${users} = ${right}. With the page alone there would be ${pages}, and people would see each other's names.`
                : `The reply depends on the page and the language, and not on the user: ${pages} × ${languages} = ${right}. A key with the user in it would only fill the cache with equal copies.`,
              hints: ["What does a reply depend on?", "Everything it depends on belongs in the key, and nothing else."],
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "net.caching.how-many-fetches",
    concept: "net.caching",
    slot: "ca-fresh",
    seconds: 100,
    make(rng) {
      const life = rng.pick([10, 20, 30, 60]);
      const at = moments(rng, 7, Math.round(life * 0.7));
      let kept = -Infinity;
      const fetches = at.filter((t) => {
        if (t - kept < life) return false;
        kept = t;
        return true;
      });
      return number(
        `A cache keeps a page for ${life} seconds from when it was fetched, and fetches it when it is asked for one it does not have or that is ${life} seconds old or more. It is asked at seconds ${at.join(", ")}. How many of these requests reach the server?`,
        fetches.length,
        {
          check: `(lambda at: (kept := [at[0]]) and [kept.append(t) for t in at if t - kept[-1] >= ${life}] and len(kept) or len(kept))([${at.join(", ")}])`,
          explanation: `It is fetched at ${fetches.join(", ")}, and each copy serves whoever comes within the next ${life} seconds. So ${fetches.length} of the ${at.length} reach the server.`,
          hints: [
            "The first is fetched. Until when is that copy good?",
            "The next fetch is at the first request after that, and the time starts from there.",
          ],
        },
      );
    },
  }),
  short({
    id: "net.caching.bytes",
    concept: "net.caching",
    slot: "ca-fresh",
    difficulty: 0.75,
    seconds: 100,
    make(rng) {
      const body = rng.int(2, 60) * 1000;
      const head = rng.pick([200, 250, 300, 400]);
      const asks = rng.int(4, 12);
      const changes = rng.int(0, 2);
      const full = 1 + changes;
      const right = asks * head + full * body;
      return number(
        `A browser asks for a page ${asks} times, with \`If-None-Match\` whenever it has a copy. The page changed ${changes === 0 ? "at no time" : changes === 1 ? "once" : "twice, with requests in between,"} between the first request and the last. The headers of every reply take ${head} bytes and the page itself ${body}. How many bytes do the ${asks} replies have in all?`,
        right,
        {
          check: `sum([${head} + ${body}] * ${full} + [${head}] * ${asks - full})`,
          explanation: `The first reply${changes ? ` and the ${changes === 1 ? "one" : "two"} after a change` : ""} carr${changes ? "y" : "ies"} the page: ${full} × ${head + body} = ${full * (head + body)}. The other ${asks - full} are 304s, with headers alone: ${asks - full} × ${head} = ${(asks - full) * head}. Together ${right}.`,
          hints: ["Which replies carry the page?", "A 304 has headers and no body."],
        },
      );
    },
  }),
  short({
    id: "net.caching.mean",
    concept: "net.caching",
    slot: "ca-key",
    seconds: 90,
    make(rng) {
      const hit = rng.pick([1, 2, 4, 5]);
      const miss = rng.pick([50, 100, 150, 200, 300]);
      const share = rng.pick([50, 70, 80, 90, 95, 99]);
      const right = round((share * hit + (100 - share) * miss) / 100, 2);
      return number(
        `${share} requests in a hundred are answered from a cache in ${hit} ms, and the rest from a database in ${miss} ms. How many milliseconds does a request take on average?`,
        right,
        {
          check: `round((${share} * ${hit} + ${100 - share} * ${miss}) / 100, 2)`,
          explanation: `In a hundred requests, ${share} × ${hit} = ${share * hit} ms are spent on hits and ${100 - share} × ${miss} = ${(100 - share) * miss} ms on misses: ${share * hit + (100 - share) * miss} / 100 = ${right}. The misses decide it, and the p99 does not improve at all until nearly every request is a hit.`,
          hints: ["Work out a hundred requests.", "Add the time of the hits and of the misses, then divide."],
        },
      );
    },
  }),

  // Rate limits.
  quick({
    id: "net.rate-limits.through",
    concept: "net.rate-limits",
    slot: "rl-bucket",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const size = rng.int(1, 12) * 5;
        const rate = rng.int(2, 12);
        const seconds = rng.pick([5, 10, 20, 30, 60]);
        const right = size + rate * seconds;
        const wrong = others(right, [rate * seconds, size, size * seconds, (size + rate) * seconds, size + rate]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A token bucket holds ${size} tokens, gains ${rate} a second and is full. A client sends requests as fast as it can for ${seconds} seconds. How many get through?`,
            right,
            {
              check: `${size} + ${rate} * ${seconds}`,
              explanation: `The ${size} tokens that were saved, and ${rate} × ${seconds} = ${rate * seconds} that come in meanwhile: ${right}. The longer it goes on, the less the size matters.`,
              hints: ["How many can go at once at the start?", "How many tokens come in after that?"],
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "net.rate-limits.tokens-now",
    concept: "net.rate-limits",
    slot: "rl-bucket",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const size = rng.int(5, 30);
        const left = rng.int(0, 4);
        const rate = rng.int(1, 5);
        const seconds = rng.int(2, 14);
        const right = Math.min(size, left + rate * seconds);
        const wrong = others(right, [
          left + rate * seconds,
          rate * seconds,
          size,
          size + rate * seconds,
          left,
          right - 1,
        ]);
        if (wrong.length < 3) return null;
        const over = left + rate * seconds > size;
        return {
          ...number(
            `A token bucket of size ${size} gains ${rate} token${rate === 1 ? "" : "s"} a second and has ${left} left. Nobody sends anything for ${seconds} seconds. How many tokens does it hold then?`,
            right,
            {
              check: `min(${size}, ${left} + ${rate} * ${seconds})`,
              explanation: over
                ? `${left} + ${rate} × ${seconds} would be ${left + rate * seconds}, but the bucket holds ${size}, and what comes in after that is lost.`
                : `${left} + ${rate} × ${seconds} = ${right}, which still fits into the bucket of ${size}.`,
              hints: ["How many come in?", "Do they all fit?"],
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "net.rate-limits.servers",
    concept: "net.rate-limits",
    slot: "rl-bucket",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const limit = rng.int(2, 30) * 10;
        const servers = rng.int(2, 8);
        const shared = rng.int(0, 2) === 0;
        const right = shared ? limit : limit * servers;
        const wrong = others(right, [limit, limit * servers, limit / servers, limit + servers, limit * servers * 2]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `An API runs on ${servers} servers, and each request goes to one of them in turn. Each key may make ${limit} requests a minute, and ${shared ? "the servers keep the counts in one shared store" : "each server keeps counts of its own"}. How many requests a minute can one key get through?`,
            right,
            {
              check: shared
                ? `sum(1 for n in range(100000) if n < ${limit})`
                : `sum(min(${limit}, len(range(s, 100000, ${servers}))) for s in range(${servers}))`,
              explanation: shared
                ? `All servers add to the same count, so the limit is the limit: ${limit}. The price is a trip to the store with each request.`
                : `Each server sees only its share of the requests and stops at ${limit} of its own: ${servers} × ${limit} = ${right}. The counts have to be in something they share.`,
              hints: [
                "What does one server know about the requests that went to another?",
                "Who refuses, and at what count?",
              ],
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "net.rate-limits.refused",
    concept: "net.rate-limits",
    slot: "rl-bucket",
    difficulty: 0.75,
    seconds: 120,
    make(rng) {
      return retry(() => {
        const size = rng.int(1, 3);
        const rate = rng.pick([1, 0.5, 0.5]);
        const at = [0, 0, ...moments(rng, 6, 2).slice(1)].slice(0, 7);
        const went = lets(size, rate, at);
        const refused = went.filter((ok) => !ok).length;
        if (refused === 0 || refused === at.length) return null;
        return number(
          `A token bucket holds ${size} token${size === 1 ? "" : "s"}, is full, and gains ${rate === 1 ? "1 token a second" : "half a token a second"}. A request needs a whole token, and one that is refused takes nothing. Requests come at seconds ${at.join(", ")}. How many are refused?`,
          refused,
          {
            check: `(lambda s: [s.update(n=min(${size}, s["n"] + (t - s["t"]) * ${rate}), t=t) or (s["n"] >= 1 and not s.update(n=s["n"] - 1)) for t in [${at.join(", ")}]].count(False))({"n": ${size}, "t": 0})`,
            explanation: `One after another: ${at.map((t, i) => `at ${t} ${went[i] ? "goes" : "refused"}`).join(", ")}. That is ${refused} refused.`,
            hints: [
              "Write down what is in the bucket after each request.",
              `Between two requests it gains, but never past ${size}.`,
            ],
          },
        );
      });
    },
  }),
  short({
    id: "net.rate-limits.wait",
    concept: "net.rate-limits",
    slot: "rl-bucket",
    difficulty: 0.25,
    seconds: 80,
    make(rng) {
      const each = rng.pick([2, 4, 5, 10, 20]);
      const have = rng.pick([0, 0.25, 0.5, 0.75]);
      const right = round((1 - have) * each, 2);
      const name = rng.pick(CLIENTS);
      return number(
        `The bucket of the client ${name} gains one token every ${each} seconds and holds ${have} of a token when a request comes. The server answers 429. How many seconds should \`Retry-After\` say, at the least${Number.isInteger(right) ? "" : " (whole seconds or not)"}?`,
        right,
        {
          check: `(1 - ${have}) * ${each}`,
          explanation: `What is missing is 1 − ${have} = ${1 - have} of a token, and a whole one takes ${each} seconds: ${1 - have} × ${each} = ${right}.${Number.isInteger(right) ? "" : ` The header holds whole seconds, so a server would say ${Math.ceil(right)}.`}`,
          hints: ["How much of a token is missing?", "How long does that much take to come in?"],
        },
      );
    },
  }),
  short({
    id: "net.rate-limits.window-program",
    concept: "net.rate-limits",
    slot: "rl-bucket",
    seconds: 110,
    make(rng) {
      return retry(() => {
        const limit = rng.int(1, 3);
        const window = rng.pick([10, 60]);
        const [a, b] = rng.shuffle(CLIENTS).slice(0, 2);
        const asks = moments(rng, 7, Math.round(window / 3)).map((t) => ({ t, who: rng.pick([a, a, b]) }));
        const used = new Map<string, number>();
        const got = asks.map(({ t, who }) => {
          const key = `${who} ${Math.floor(t / window)}`;
          used.set(key, (used.get(key) ?? 0) + 1);
          return used.get(key)! <= limit ? 200 : 429;
        });
        if (!got.includes(429) || new Set(asks.map(({ who }) => who)).size < 2) return null;
        return output(
          lines([
            "from collections import Counter",
            "",
            "used = Counter()",
            `for at, who in [${asks.map(({ t, who }) => `(${t}, "${who}")`).join(", ")}]:`,
            `    window = (who, at // ${window})`,
            "    used[window] += 1",
            `    print(200 if used[window] <= ${limit} else 429, end=" ")`,
            "print()",
          ]),
          got.join(" "),
          {
            explanation: `Each client has a count for each ${window} seconds of the clock, and ${limit} may pass. ${asks.map(({ t, who }, i) => `${who} at ${t}: ${got[i]}`).join("; ")}. A new window begins at every multiple of ${window}, whenever the last request was.`,
            hints: ["Which requests share a count?", `What is at // ${window} for each of them?`],
          },
        );
      });
    },
  }),

  // Retries.
  quick({
    id: "net.retries.pause",
    concept: "net.retries",
    slot: "rt-pauses",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const base = rng.pick([100, 200, 250, 500, 1000]);
        const most = rng.pick([2000, 5000, 8000, 10000, 30000]);
        const nth = rng.int(3, 8);
        const right = Math.min(most, base * 2 ** (nth - 1));
        const wrong = others(right, [
          base * nth,
          base * 2 ** (nth - 1),
          base * 2 ** nth,
          base * 2 ** (nth - 2),
          most,
          Math.min(most, base * 2 ** nth),
        ]);
        if (wrong.length < 3) return null;
        const cut = base * 2 ** (nth - 1) > most;
        return {
          ...number(
            `A client waits ${base} ms before its first retry and doubles the pause before each one after that, up to ${most} ms. How long does it wait before retry number ${nth}, before any jitter?`,
            right,
            {
              check: `min(${most}, ${base} * 2 ** (${nth} - 1))`,
              explanation: cut
                ? `It has doubled ${nth - 1} times: ${base} × 2^${nth - 1} = ${base * 2 ** (nth - 1)}, which is cut to the limit of ${most}.`
                : `It has doubled ${nth - 1} times: ${base} × 2^${nth - 1} = ${right}, still within the limit of ${most}.`,
              hints: ["How many times has it doubled by then? Not before the first.", "Is it past the limit?"],
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "net.retries.worth-it",
    concept: "net.retries",
    slot: "rt-pauses",
    seconds: 55,
    make(rng) {
      const good = rng.pick([429, 500, 502, 503, 504]);
      const bad = rng.shuffle([400, 401, 403, 404, 409, 413, 422]).slice(0, 3);
      const why: Record<number, string> = {
        429: "429 says that there were too many requests, which passes when the client waits",
        500: "500 says that the server failed, which may not happen the next time",
        502: "502 says that the server behind the first one gave no proper answer, which often passes in a moment",
        503: "503 says that the server cannot answer just now",
        504: "504 says that the server behind the first one took too long, and the next time it may not",
      };
      const shownOnes = rng.shuffle([good, ...bad]);
      const verb = rng.pick(["GET", "PUT", "DELETE"]);
      return {
        ...number(
          `A client sent the same ${verb} to four services and got ${shownOnes.slice(0, 3).join(", ")} and ${shownOnes[3]}. Which of the four is worth sending again after a pause, with nothing changed? Answer with its status.`,
          good,
          {
            check: `next(s for s in [${shownOnes.join(", ")}] if s == 429 or s >= 500)`,
            explanation: `${why[good]}. The others are about the request itself: sent again unchanged, it would get the same reply.`,
            hints: [
              "Which one is not a fault of the request?",
              "Statuses from 500 up are the server's, and one that begins with 4 is about haste.",
            ],
          },
        ),
        wrong: bad.map(String),
      };
    },
  }),
  quick({
    id: "net.retries.multiply",
    concept: "net.retries",
    slot: "rt-care",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const tries = [rng.int(2, 5), rng.int(2, 5), rng.int(1, 4)].slice(0, rng.int(2, 3));
        const right = tries.reduce((a, b) => a * b, 1);
        const wrong = others(right, [
          sum(tries),
          Math.max(...tries),
          right * 2,
          right + 1,
          tries.length,
          sum(tries) + 1,
        ]);
        if (wrong.length < 3 || right < 4) return null;
        const names = tries.length === 2 ? ["app", "service"] : ["app", "gateway", "service"];
        const next = [...names.slice(1), "database"];
        const said = names.map(
          (n, i) =>
            `the ${n} makes up to ${tries[i]} ${tries[i] === 1 ? "try" : "tries"} of each call to the ${next[i]}`,
        );
        return {
          ...number(
            `In a chain of calls, ${said.slice(0, -1).join(", ")} and ${said.at(-1)}. The database is down. How many times is it called at most when a user taps once?`,
            right,
            {
              check: tries.join(" * "),
              explanation: `Each try further out sets off all the tries further in: ${tries.join(" × ")} = ${right}. That is a storm at the worst moment, and tries at one layer alone would avoid it.`,
              hints: [
                "How often is the last service called, and what does each call set off?",
                "Multiply along the chain.",
              ],
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  short({
    id: "net.retries.total-time",
    concept: "net.retries",
    slot: "rt-care",
    seconds: 110,
    make(rng) {
      const limit = rng.int(1, 6);
      const tries = rng.int(2, 5);
      const first = rng.int(1, 3);
      const pauses = Array.from({ length: tries - 1 }, (_, i) => first * 2 ** i);
      const right = tries * limit + sum(pauses);
      return number(
        `A client gives each try ${limit} second${limit === 1 ? "" : "s"} and makes ${tries} tries. It waits ${first} second${first === 1 ? "" : "s"} after the first failure and twice as long after each one that follows, without jitter. The server never answers. After how many seconds does the client give up?`,
        right,
        {
          check: `${tries} * ${limit} + sum(${first} * 2 ** n for n in range(${tries} - 1))`,
          explanation: `${tries} tries take ${tries * limit} seconds, and the ${pauses.length === 1 ? "pause" : "pauses"} between them ${pauses.join(" + ")}${pauses.length > 1 ? ` = ${sum(pauses)}` : ""}: ${right} in all. After the last failure there is nothing to wait for.`,
          hints: [
            "Is there a pause after the last try?",
            "Add the time limits of the tries and the pauses between them.",
          ],
        },
      );
    },
  }),
  short({
    id: "net.retries.fits",
    concept: "net.retries",
    slot: "rt-care",
    difficulty: 0.75,
    seconds: 110,
    make(rng) {
      return retry(() => {
        const limit = rng.int(1, 4);
        const pause = rng.int(1, 3);
        const budget = rng.int(6, 30);
        let tries = 0;
        for (let at = 0; at + limit <= budget; at += limit + pause) tries += 1;
        if (tries < 2 || tries > 8) return null;
        const ends = (tries - 1) * (limit + pause) + limit;
        return number(
          `A caller waits ${budget} seconds for an answer and passes that on. The service gives each try of a call of its own ${limit} second${limit === 1 ? "" : "s"}, with a pause of ${pause} second${pause === 1 ? "" : "s"} between tries, and begins no try that could not end in time. Every try takes its full time and fails. How many does it make?`,
          tries,
          {
            check: `sum(1 for at in range(0, 1000, ${limit + pause}) if at + ${limit} <= ${budget})`,
            explanation: `A try begins every ${limit} + ${pause} = ${limit + pause} seconds. Number ${tries} ends at ${ends}, which is in time, and the next would end at ${ends + limit + pause}, after the caller has gone.`,
            hints: [
              "When does each try begin, and when does it end?",
              "The last one that counts has to end by the limit, and needs no pause after it.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "net.retries.loop",
    concept: "net.retries",
    slot: "rt-pauses",
    seconds: 110,
    make(rng) {
      return retry(() => {
        const base = rng.pick([50, 100, 200]);
        const most = base * rng.pick([2, 3, 4]);
        const tries = rng.int(3, 5);
        const statuses = Array.from({ length: tries }, () => rng.pick([503, 429, 500, 503, 502]));
        const end = rng.int(1, tries);
        if (end < tries) statuses[end] = rng.pick([200, 201, 404, 400]);
        const says: string[] = [];
        for (let n = 0; n < tries; n++) {
          const s = statuses[n];
          if (s !== 429 && s < 500) {
            says.push(`done ${s}`);
            break;
          }
          says.push(String(Math.min(most, base * 2 ** n)));
        }
        if (says.length < 3) return null;
        const last = says.at(-1)!;
        return tsProgram(
          lines([
            `const statuses = [${statuses.join(", ")}];`,
            "",
            "for (const [n, status] of statuses.entries()) {",
            "  if (status !== 429 && status < 500) {",
            '    console.log("done", status);',
            "    break;",
            "  }",
            `  console.log(Math.min(${most}, ${base} * 2 ** n));`,
            "}",
          ]),
          says.join("\n"),
          {
            explanation: `429 and everything from 500 up are tried again, after ${base} × 2^n, at most ${most}. ${last.startsWith("done") ? `The ${last.slice(5)} is not worth another try${last.endsWith("200") || last.endsWith("201") ? ", since it worked" : ", since it would only come again"}, and break ends the loop.` : "Every one of them failed, so the loop runs to its end."}`,
            hints: ["Which statuses skip the if?", `n begins at 0, and no pause is longer than ${most}.`],
          },
        );
      });
    },
  }),
];

/** Fresh questions on latency and limits, made anew each time. */
export const generators = generated(templates);

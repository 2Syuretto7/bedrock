import "server-only";
import { counted, number, output, quick, retry, short, word } from "@/content/make";
import { lines, others } from "@/content/networking";
import { generated, type Generator } from "@/engine/learn/items";

const HOSTS = ["www", "api", "app", "img", "docs", "mail", "cdn", "shop"];
const SITES = ["example.com", "example.org", "example.net"];
const TRIPS = [20, 30, 40, 50, 60, 80, 90, 100, 120, 150, 180, 200, 240];

const templates: Generator[] = [
  // DNS.
  quick({
    id: "net.dns.cached-for",
    concept: "net.dns",
    slot: "dn-lookup",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const ttl = rng.pick([60, 120, 300, 600, 900, 1800]);
        const first = rng.int(0, 30) * 10;
        const later = first + rng.int(1, 59) * 10;
        const fresh = later < first + ttl;
        const left = first + ttl - later;
        if (left === 0) return null;
        const answer = fresh ? left : ttl;
        const wrong = others(answer, [ttl, later - first, fresh ? ttl + left : 0, Math.abs(left), first + ttl]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A resolver looks up a name for one user at second ${first}, and the record's time to live is ${ttl}. Another user asks for the same name at second ${later}. For how many more seconds may the resolver keep the answer it gives then, if nobody has changed the record?`,
            answer,
            {
              check: `(${first} + ${ttl} - ${later}) if ${later} < ${first} + ${ttl} else ${ttl}`,
              explanation: fresh
                ? `The first answer is good until second ${first + ttl}, so at second ${later} it comes from the cache, with ${left} seconds left.`
                : `The first answer expired at second ${first + ttl}, so at second ${later} the resolver looks the name up again and gets a fresh answer, good for ${ttl} seconds.`,
              hints: ["At which second does the first answer expire?", "If it has expired, the resolver asks again."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "net.dns.asked",
    concept: "net.dns",
    slot: "dn-lookup",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const ttl = rng.pick([30, 60, 100, 120, 200, 300]);
        const times = [0];
        for (let i = 0; i < rng.int(3, 5); i++) times.push(times[times.length - 1] + rng.int(2, 24) * 10);
        let until = -1;
        let asked = 0;
        for (const t of times)
          if (t >= until) {
            asked++;
            until = t + ttl;
          }
        const wrong = others(
          asked,
          [times.length, 1, times.length - asked, asked + 1, asked - 1].filter((n) => n > 0),
        );
        if (wrong.length < 3 || asked === times.length) return null;
        return {
          ...number(
            `A name's time to live is ${ttl} seconds. A resolver with an empty cache is asked for it at seconds ${times.join(", ")}. How many times does it have to ask the name's own servers?`,
            asked,
            {
              check: `__import__("functools").reduce(lambda s, t: (t + ${ttl}, s[1] + 1) if t >= s[0] else s, ${JSON.stringify(times)}, (-1, 0))[1]`,
              explanation: `Each answer it fetches is good for the next ${ttl} seconds, and questions within that time come from the cache. Going through the times in order, it asks ${counted(asked, "time")}.`,
              hints: [
                "The first question always goes out. Until when is its answer good?",
                "The clock starts afresh at each lookup, not at each question.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "net.dns.follow",
    concept: "net.dns",
    slot: "dn-lookup",
    seconds: 80,
    make(rng) {
      const site = rng.pick(SITES);
      const names = rng.shuffle([...HOSTS]).slice(0, 5);
      const chain = rng.int(1, 3);
      const octets = rng.shuffle(Array.from({ length: 60 }, (_, i) => i + 10)).slice(0, 2);
      const records = [
        ...names.slice(0, chain).map((n, i) => [n, `CNAME ${names[i + 1]}.${site}`]),
        [names[chain], `A 203.0.113.${octets[0]}`],
        [names[4], `A 203.0.113.${octets[1]}`],
      ];
      const shown = rng.shuffle(records.slice()).map(([n, r]) => `\`${n}.${site} ${r}\``);
      const answer = `203.0.113.${octets[0]}`;
      const table = Object.fromEntries(records.map(([n, r]) => [`${n}.${site}`, r.split(" ")]));
      return word(
        `These are DNS records: ${shown.join("; ")}. Which address does a lookup of \`${names[0]}.${site}\` end at?`,
        answer,
        {
          check: `(lambda f, t: f(f, t, "${names[0]}.${site}"))(lambda f, t, n: t[n][1] if t[n][0] == "A" else f(f, t, t[n][1]), ${JSON.stringify(table)})`,
          explanation: `${names
            .slice(0, chain)
            .map((n, i) => `${n} is another name for ${names[i + 1]}`)
            .join(", ")}, and ${names[chain]} has the address ${answer}.`,
          hints: ["A CNAME is another name to look up.", "Go on until a name has an A record."],
        },
      );
    },
  }),
  short({
    id: "net.dns.oldest",
    concept: "net.dns",
    slot: "dn-lookup",
    difficulty: 0.75,
    seconds: 75,
    make(rng) {
      const ttl = rng.pick([1, 2, 4, 6, 8, 12, 24]);
      const lowered = rng.pick([5, 10, 15, 20, 30]);
      const hours = ttl + rng.int(1, 12);
      return number(
        `A record's time to live is ${counted(ttl, "hour")}. Its owner lowers it to ${lowered} minutes, waits ${hours} hours, and then changes the address. How many minutes after that change may a resolver still give out the old address, at the most?`,
        lowered,
        {
          check: `${lowered} if ${hours} >= ${ttl} else ${ttl} * 60`,
          explanation: `By the time the address changes, every answer with the old time to live has expired, since ${hours} hours is more than ${ttl}. Any copy still kept was fetched with the new one, so it lasts ${lowered} minutes at most.`,
          hints: [
            "Which time to live do the copies kept at that moment carry?",
            `Could any copy from before the lowering still be alive after ${hours} hours?`,
          ],
        },
      );
    },
  }),

  // HTTP.
  quick({
    id: "net.http.length",
    concept: "net.http",
    slot: "ht-messages",
    seconds: 45,
    make(rng) {
      const name = rng.pick(["né", "José", "Zoë", "Asha", "Ravi", "Renée", "Mina", "Chloé"]);
      const more = rng.pick(["!", " ok", " and co", " 24", ", hi"]);
      const text = name + more;
      const bytes = new TextEncoder().encode(text).length;
      return {
        ...number(
          `A server sends \`${text}\` as the whole body of a response, in UTF-8. What does \`Content-Length\` say?`,
          bytes,
          {
            check: `len(${JSON.stringify(text)}.encode())`,
            explanation:
              bytes === text.length
                ? `Content-Length counts bytes. Every character here is plain ASCII, one byte each, so it is ${bytes}.`
                : `Content-Length counts bytes, not letters, and the accented letter takes two in UTF-8, so the ${text.length} characters make ${bytes} bytes.`,
            hints: ["It counts bytes, not characters.", "How many bytes does an accented letter take in UTF-8?"],
          },
        ),
        wrong: others(bytes, [bytes === text.length ? bytes + 1 : text.length, bytes + 2, name.length, bytes - 2]),
      };
    },
  }),
  quick({
    id: "net.http.class",
    concept: "net.http",
    slot: "ht-messages",
    seconds: 45,
    make(rng) {
      const codes = rng
        .shuffle([200, 201, 204, 301, 302, 304, 400, 401, 403, 404, 409, 422, 429, 500, 502, 503, 504])
        .slice(0, rng.int(6, 8));
      const [first, words] = rng.pick([
        [4, "say that the request was at fault"],
        [5, "say that the server failed"],
        [2, "say that the request worked"],
      ] as const);
      const answer = codes.filter((c) => Math.floor(c / 100) === first).length;
      const count = (d: number) => codes.filter((c) => Math.floor(c / 100) === d).length;
      return {
        ...number(`A log holds the status codes ${codes.join(", ")}. How many of them ${words}?`, answer, {
          check: `sum(1 for c in ${JSON.stringify(codes)} if c // 100 == ${first})`,
          explanation: `The first digit says it: ${first} here. ${answer === 0 ? "None of them begins" : answer === 1 ? "One of them begins" : `${answer} of them begin`} with ${first}.`,
          hints: ["Look only at the first digit of each.", "2 is success, 4 the client's fault and 5 the server's."],
        }),
        wrong: others(answer, [count(4) + count(5), codes.length - answer, answer + 1, answer + 2, answer - 1]),
      };
    },
  }),
  short({
    id: "net.http.query",
    concept: "net.http",
    slot: "ht-urls",
    seconds: 60,
    make(rng) {
      const [a, b] = rng.shuffle(["red", "kite", "tea", "salt", "blue", "rope", "milk", "corn"]);
      const [sign, code] = rng.pick([
        ["&", "%26"],
        [" ", "%20"],
        ["=", "%3D"],
        ["+", "%2B"],
        ["#", "%23"],
        ["/", "%2F"],
      ]);
      const key = rng.pick(["q", "name", "tag"]);
      const page = rng.int(2, 9);
      const url = `https://example.com/find?${key}=${a}${code}${b}&page=${page}`;
      return word(`What does this program print?`, `${a}${sign}${b}`, {
        code: lines([
          "from urllib.parse import parse_qs, urlsplit",
          "",
          `url = "${url}"`,
          `print(parse_qs(urlsplit(url).query)["${key}"][0])`,
        ]),
        run: "stdout",
        explanation: `The query splits at the plain & into two parameters, and only then is ${code} turned back into the character it stands for, so ${key} is ${a}${sign}${b}.`,
        hints: [
          "The query is split into parameters first.",
          `${code} is the byte ${code.slice(1)} in hexadecimal: which character is that?`,
        ],
      });
    },
  }),

  // TLS.
  quick({
    id: "net.tls.first-byte",
    concept: "net.tls",
    slot: "tl-trust",
    seconds: 50,
    make(rng) {
      const trip = rng.pick(TRIPS);
      const work = rng.int(1, 9) * 10;
      const [name, trips] = rng.pick([
        ["TLS 1.3", 3],
        ["TLS 1.2", 4],
      ] as const);
      const answer = trips * trip + work;
      return {
        ...number(
          `A client already knows a server's address, and has no connection to it. A round trip takes ${trip} ms, and the server takes ${work} ms to answer a request. With TCP and ${name}, how many milliseconds pass before the first byte of the reply arrives?`,
          answer,
          {
            check: `(1 + ${trips - 2} + 1) * ${trip} + ${work}`,
            explanation: `TCP takes one round trip, ${name} ${trips - 2 === 1 ? "one" : "two"}, and the request and its reply one more: ${trips} times ${trip}, plus ${work}, is ${answer}.`,
            hints: [
              `Count the round trips: TCP, ${name}, then the request itself.`,
              "Add the server's own time at the end.",
            ],
          },
        ),
        wrong: others(answer, [answer - trip, answer + trip, trip + work, trips * trip, 2 * trip + work]),
      };
    },
  }),
  quick({
    id: "net.tls.accepts",
    concept: "net.tls",
    slot: "tl-trust",
    seconds: 45,
    make(rng) {
      const site = rng.pick(["shop", "bank", "mail", "news", "maps", "docs"]);
      const other = rng.pick(["store", "banc", "email", "daily", "atlas", "wiki"]);
      const day = rng.int(3, 26);
      const reasons = [
        ["none of them", "every check passes: the name, the dates and the signature"],
        ["the name", `the certificate is for ${other}.example, not the ${site}.example that was asked for`],
        ["the dates", "the certificate ran out before today"],
        ["the signature", "the authority that signed it is not one the browser trusts"],
      ] as const;
      const which = rng.int(0, 3);
      const name = which === 1 ? `${other}.example` : `${site}.example`;
      const until = which === 2 ? day - rng.int(1, 2) : day + rng.int(1, 4);
      const signer = which === 3 ? "an authority the browser has never heard of" : "an authority on the browser's list";
      const [answer, why] = reasons[which];
      return {
        ...word(
          `Today is ${day} March. A browser opens \`https://${site}.example\` and is given a certificate for \`${name}\`, good until ${until} March, signed by ${signer}. Which check fails: the name, the dates, the signature, or none of them?`,
          answer,
          {
            explanation: `${answer === "none of them" ? "None fails" : `It is ${answer}`}, since ${why}.`,
            hints: ["Compare each part of the certificate with what the browser knows.", "All three must hold."],
            check: `"the name" if "${name}" != "${site}.example" else "the dates" if ${until} < ${day} else "the signature" if ${which === 3 ? "True" : "False"} else "none of them"`,
          },
        ),
        wrong: reasons.map(([r]) => r).filter((r) => r !== answer),
      };
    },
  }),
  short({
    id: "net.tls.shared-secret",
    concept: "net.tls",
    slot: "tl-key",
    difficulty: 0.75,
    seconds: 110,
    make(rng) {
      return retry(() => {
        const [p, g] = rng.pick([
          [11, 2],
          [13, 2],
          [17, 3],
          [19, 2],
          [23, 5],
        ] as const);
        const a = rng.int(2, 4);
        const b = rng.int(3, 6);
        const power = (x: number, k: number) => Array.from({ length: k }).reduce<number>((v) => (v * x) % p, 1);
        const sent = power(g, b);
        const answer = power(sent, a);
        if (sent <= 1 || sent === p - 1) return null;
        return number(
          `Two sides agree a key modulo ${p}, with g = ${g}. Your secret is ${a}, and the other side sends you ${sent}. What is the shared secret?`,
          answer,
          {
            check: `pow(${sent}, ${a}, ${p})`,
            explanation: `Raise what you were sent to your own secret and take the remainder on division by ${p}: ${sent} to the power ${a} leaves ${answer}. You never learn the other side's secret, and never need it.`,
            hints: [
              "Raise the number you were sent to your own secret.",
              `Take the remainder on division by ${p} after each multiplication, to keep the numbers small.`,
            ],
          },
        );
      });
    },
  }),
  short({
    id: "net.tls.seen",
    concept: "net.tls",
    slot: "tl-key",
    difficulty: 0.5,
    seconds: 70,
    make(rng) {
      return retry(() => {
        const [p, g] = rng.pick([
          [11, 2],
          [13, 2],
          [17, 3],
          [19, 2],
          [23, 5],
          [29, 2],
          [31, 3],
        ] as const);
        const a = rng.int(3, 9);
        const value = g ** a;
        if (value < p) return null;
        return number(
          `Two sides agree a key modulo ${p}, with g = ${g}. You pick the secret ${a}. Which number do you send?`,
          value % p,
          {
            check: `pow(${g}, ${a}, ${p})`,
            explanation: `You send g to the power of your secret, modulo p: ${g} to the power ${a} is ${value}, which leaves ${value % p} on division by ${p}.`,
            hints: ["You send a power of g, never the secret.", `Take the remainder on division by ${p}.`],
          },
        );
      });
    },
  }),

  // The versions of HTTP.
  quick({
    id: "net.http-versions.rounds",
    concept: "net.http-versions",
    slot: "hv-versions",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const files = rng.int(7, 30);
        const trip = rng.pick([20, 40, 50, 60, 80, 100]);
        const connections = rng.pick([1, 6]);
        const http2 = rng.int(0, 2) === 0;
        const rounds = http2 ? 1 : Math.ceil(files / connections);
        const answer = rounds * trip;
        const wrong = others(answer, [
          files * trip,
          Math.ceil(files / 6) * trip,
          trip,
          Math.floor(files / 6) * trip,
          answer + trip,
        ]);
        if (wrong.length < 3) return null;
        const how = http2
          ? "one HTTP/2 connection"
          : connections === 1
            ? "one HTTP/1.1 connection, one file at a time"
            : "six HTTP/1.1 connections, one file at a time on each";
        return {
          ...number(
            `${files} tiny files are fetched over ${how}, already open. A round trip takes ${trip} ms, and the files are so small that nothing else counts. How many milliseconds does it take?`,
            answer,
            {
              check: `${http2 ? 1 : `-(-${files} // ${connections})`} * ${trip}`,
              explanation: http2
                ? `HTTP/2 asks for all ${files} at once, each on a stream of its own, so everything takes one round trip: ${answer} ms.`
                : `${connections === 1 ? "Each file waits for the one before it" : "Six files come in each round"}, so ${files} files take ${counted(rounds, "round trip")} of ${trip} ms: ${answer} ms.`,
              hints: ["How many files can be asked for at once?", "Each round of requests costs one round trip."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "net.http-versions.stalled",
    concept: "net.http-versions",
    slot: "hv-versions",
    seconds: 45,
    make(rng) {
      const streams = rng.int(5, 40);
      const three = rng.int(0, 1) === 1;
      const packet = rng.int(2, 60);
      const answer = three ? 1 : streams;
      return {
        ...number(
          `${streams} downloads share one ${three ? "HTTP/3" : "HTTP/2"} connection, all half done, when packet ${packet}, which belongs to one of them, is lost. How many of the downloads wait until it has been sent again?`,
          answer,
          {
            check: three ? "1" : `len(range(${streams}))`,
            explanation: three
              ? "QUIC keeps an order for each stream, so only the download that lost a packet waits. The others are handed over as they arrive."
              : `All ${streams}. They share one TCP connection, which hands over nothing that comes after the gap, whichever stream it belongs to.`,
            hints: [
              "What carries this version of HTTP: TCP or QUIC?",
              "Is there one order for everything, or one for each stream?",
            ],
          },
        ),
        wrong: others(answer, [three ? streams : 1, streams - 1, 0, Math.floor(streams / 2), 2]),
      };
    },
  }),
  short({
    id: "net.http-versions.kept",
    concept: "net.http-versions",
    slot: "hv-versions",
    seconds: 90,
    difficulty: 0.75,
    make(rng) {
      const calls = rng.int(5, 40);
      const trip = rng.pick([20, 30, 40, 50, 60, 80, 100]);
      const three = rng.int(0, 1) === 1;
      const setup = three ? 1 : 2;
      const answer = (calls - 1) * setup * trip;
      return number(
        `A program makes ${calls} calls to a server, one after another, over ${three ? "HTTP/3" : "HTTP/2 with TLS 1.3"}. A round trip takes ${trip} ms. How many milliseconds does it save by opening one connection and keeping it, instead of opening a new one for every call?`,
        answer,
        {
          check: `${calls} * (${setup} + 1) * ${trip} - (${setup} + ${calls}) * ${trip}`,
          explanation: `Opening a connection takes ${three ? "one round trip with QUIC" : "two round trips, one for TCP and one for TLS"}. Keeping it saves that for every call but the first: ${calls - 1} times ${setup * trip} is ${answer}.`,
          hints: ["How many round trips does opening one connection take?", "Every call but the first is spared it."],
        },
      );
    },
  }),
  short({
    id: "net.http-versions.reply",
    concept: "net.http-versions",
    slot: "hv-versions",
    seconds: 80,
    make(rng) {
      const texts = rng.shuffle(["kite", "stone", "river", "cloud", "amber", "tiger", "maple", "onion"]).slice(0, 2);
      const ids = rng.shuffle([1, 3, 5, 7, 9]).slice(0, 2);
      const cut = texts.map((t) => {
        const at = rng.int(1, t.length - 2);
        const next = rng.int(at + 1, t.length - 1);
        return [t.slice(0, at), t.slice(at, next), t.slice(next)];
      });
      const order = rng.shuffle([0, 0, 0, 1, 1, 1]);
      const taken = [0, 0];
      const frames = order.map((s) => [ids[s], cut[s][taken[s]++]] as const);
      const want = rng.int(0, 1);
      return output(
        lines([
          `frames = [${frames.map(([s, d]) => `(${s}, "${d}")`).join(", ")}]`,
          `print("".join(data for stream, data in frames if stream == ${ids[want]}))`,
        ]),
        texts[want],
        {
          explanation: `Frames of two streams are mixed on one connection. Keeping only those marked ${ids[want]}, in the order they came, gives ${cut[want].join(" + ")}, which is ${texts[want]}.`,
          hints: [`Pick out the frames of stream ${ids[want]}.`, "Within a stream, frames arrive in order."],
        },
      );
    },
  }),
];

export const generators = generated(templates);

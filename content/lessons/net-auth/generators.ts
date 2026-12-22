import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, quick, retry, short, word } from "@/content/make";
import { lines, others } from "@/content/networking";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const wrongOnes = (right: string, all: string[]) => {
  const wrong = mistakes(right, all);
  return wrong.length < 3 ? null : wrong;
};

const PEOPLE = ["asha", "ravi", "mina", "omar", "lata", "dev"];
const SITES = ["shop", "bank", "photos", "notes", "maps", "music", "school"];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const token = (rng: Rng, n = 6) => Array.from({ length: n }, () => rng.pick("0123456789abcdef".split(""))).join("");
const py = (b: boolean) => (b ? "True" : "False");

/** Addresses that differ from a site's own in one part, or in none that counts. */
const addresses = (rng: Rng, site: string) => {
  const own = `https://${site}.example`;
  return {
    own,
    same: [
      `${own}/`,
      `${own}/${rng.pick(["cart", "help", "a/b", "me"])}`,
      `${own}:443/${rng.pick(["x", "pay"])}`,
      `${own}/?q=${rng.int(1, 99)}`,
    ],
    scheme: [`http://${site}.example/`, `http://${site}.example/${rng.pick(["cart", "me"])}`],
    host: [
      `https://api.${site}.example/`,
      `https://www.${site}.example/`,
      `https://${site}.example.${rng.pick(SITES)}.example/`,
    ],
    port: [`${own}:8443/`, `${own}:${rng.pick([3000, 5000, 8000])}/me`],
  };
};

const templates: Generator[] = [
  // Passwords and sessions.
  quick({
    id: "net.sessions.guesses",
    concept: "net.sessions",
    slot: "pa-passwords",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const users = rng.int(2, 60) * 10;
        const tries = rng.int(1, 30) * 100;
        const salted = rng.int(0, 2) > 0;
        const right = salted ? users * tries : tries;
        const wrong = others(right, [users * tries, tries, users, users + tries, users * tries * 2]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A stolen table has the password hashes of ${users} users, ${salted ? "each with a salt of its own" : "made without any salt"}. A thief wants to try the ${tries} commonest passwords on all of them. How many hashes have to be worked out?`,
            right,
            {
              check: salted ? `${users} * ${tries}` : `${tries}`,
              explanation: salted
                ? `A salt makes each user's hash a different one, so every password must be hashed again for every user: ${users} × ${tries} = ${right}.`
                : `Without salts a password has the same hash for everyone, so each is hashed once and looked for in the whole table: ${right}.`,
              hints: ["Can one hash be compared with two users' rows?", "What does a salt change?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "net.sessions.missing-word",
    concept: "net.sessions",
    slot: "pa-sessions",
    seconds: 45,
    make(rng) {
      const words: [string, string, string][] = [
        ["HttpOnly", "a script that got into a page read it", "keeps it from the page's scripts"],
        ["Secure", "it was sent over plain HTTP, where a stranger on the same Wi-Fi read it", "sends it only over TLS"],
        [
          "SameSite=Lax",
          "a form on another site posted to yours with it",
          "leaves it out of requests that other sites cause",
        ],
      ];
      const [missing, what, why] = rng.pick(words);
      const there = rng.shuffle(words.map(([w]) => w).filter((w) => w !== missing));
      const name = rng.pick(["session", "sid", "id"]);
      return {
        ...word(
          `A server sends \`Set-Cookie: ${name}=${token(rng)}; ${there.join("; ")}\`. Later ${what}. Which word was missing?`,
          missing,
          {
            accept: missing === "SameSite=Lax" ? ["SameSite", "SameSite=Strict"] : [],
            check: `({"HttpOnly", "Secure", "SameSite=Lax"} - {${there.map((w) => `"${w}"`).join(", ")}}).pop()`,
            explanation: `\`${missing}\`: with it the browser ${why}. The two that are there stop other things.`,
            hints: ["Which of the three is about this?", "Two are there already, so it is neither of those."],
          },
        ),
        wrong: [...there, "Max-Age=60"],
      };
    },
  }),
  short({
    id: "net.sessions.ends-at",
    concept: "net.sessions",
    slot: "pa-sessions",
    seconds: 80,
    make(rng) {
      const life = rng.pick([10, 15, 20, 30]);
      const uses: number[] = [0];
      while (uses.length < 5) uses.push(uses.at(-1)! + rng.int(2, life + 6));
      let last = 0;
      for (const at of uses.slice(1)) {
        if (at - last >= life) break;
        last = at;
      }
      return number(
        `A session ends ${life} minutes after it was last used. It begins at minute 0, and the same browser then sends requests at minutes ${uses.slice(1).join(", ")}, without signing in again. At which minute does the session end?`,
        last + life,
        {
          check: `next(t for t in range(1000) if t - max(u for u in [${uses.filter((u) => u <= last).join(", ")}] if u <= t) >= ${life})`,
          explanation: `Each request in time moves the end on. The last that comes in time is at ${last}, so it ends at ${last} + ${life} = ${last + life}${last === uses.at(-1) ? "" : ", and the later requests find it gone"}.`,
          hints: [
            "Go through the requests, and ask of each whether it is in time.",
            "A request that comes too late does not bring the session back.",
          ],
        },
      );
    },
  }),
  short({
    id: "net.sessions.program",
    concept: "net.sessions",
    slot: "pa-sessions",
    seconds: 100,
    make(rng) {
      const [a, b] = rng.shuffle(PEOPLE).slice(0, 2);
      const ids = ["s1", "s2", "s3"];
      const who: Record<string, string> = { s1: a, s2: b, s3: a };
      const rows = new Map(ids.map((i) => [i, who[i]]));
      const step = rng.int(0, 2);
      const gone = rng.pick(ids);
      const code =
        step === 0
          ? [`del sessions["${gone}"]`]
          : step === 1
            ? [`sessions = {s: u for s, u in sessions.items() if u != "${who[gone]}"}`]
            : [`cookie = ""  # the browser forgets ${gone}`];
      if (step === 0) rows.delete(gone);
      if (step === 1) for (const i of ids) if (who[i] === who[gone]) rows.delete(i);
      const asked = rng.shuffle([...ids, "s4"]);
      return output(
        lines([
          `sessions = {${ids.map((i) => `"${i}": "${who[i]}"`).join(", ")}}`,
          ...code,
          `print([sessions.get(cookie, 401) for cookie in [${asked.map((i) => `"${i}"`).join(", ")}]])`,
        ]),
        `[${asked.map((i) => (rows.has(i) ? `'${rows.get(i)}'` : "401")).join(", ")}]`,
        {
          explanation:
            step === 0
              ? `The server deleted ${gone}, so whoever holds that id is a stranger again. The other ids keep their users, and nobody ever had s4.`
              : step === 1
                ? `Every session of ${cap(who[gone])} was removed at once, as after a changed password. The rest are untouched, and nobody ever had s4.`
                : `Only a browser forgot its cookie. The server still has every session, so a copy of ${gone} would work as before. Nobody ever had s4.`,
          hints: ["What does the server's dict hold now?", "An id that is not in it gets a 401."],
        },
      );
    },
  }),
  short({
    id: "net.sessions.cost",
    concept: "net.sessions",
    slot: "pa-passwords",
    difficulty: 0.25,
    seconds: 90,
    make(rng) {
      const ms = rng.pick([50, 100, 200, 250]);
      const cores = rng.pick([2, 4, 8]);
      const perMinute = rng.int(2, 9) * 60;
      const most = (cores * 1000) / ms;
      const ask = rng.int(0, 1) === 1;
      return ask
        ? number(
            `Hashing one password takes ${ms} ms on one core, and a server has ${cores} cores with nothing else to do. How many sign-ins a second can it check at most?`,
            most,
            {
              check: `${cores} * 1000 / ${ms}`,
              explanation: `One core does 1000 / ${ms} = ${1000 / ms} a second, and ${cores} do ${most}. It is one more reason to limit how often anyone may try.`,
              hints: ["How many does one core do in a second?", "Then all of them."],
            },
          )
        : number(
            `Hashing one password takes ${ms} ms on one core. A server gets ${perMinute} sign-ins a minute. How many seconds of one core's work do they need in that minute?`,
            (perMinute * ms) / 1000,
            {
              check: `${perMinute} * ${ms} / 1000`,
              explanation: `${perMinute} × ${ms} ms = ${perMinute * ms} ms, which is ${(perMinute * ms) / 1000} seconds${(perMinute * ms) / 1000 > 60 ? ", more than one core has in a minute" : ""}.`,
              hints: ["Find it in milliseconds first.", "A thousand milliseconds are a second."],
            },
          );
    },
  }),

  // Tokens.
  quick({
    id: "net.tokens.which-fit",
    concept: "net.tokens",
    slot: "tk-signed",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const [a, b] = rng.shuffle(PEOPLE).slice(0, 2);
        const kinds = rng
          .shuffle([
            { code: `("${a}", sign("${a}", KEY))`, ok: true },
            { code: `("${b}", sign("${a}", KEY))`, ok: false },
            { code: `("${a}", sign("${a}", b"guess"))`, ok: false },
            { code: `("${b}", sign("${b}", KEY))`, ok: true },
            { code: `("${a}", "")`, ok: false },
            { code: `("${cap(a)}", sign("${a}", KEY))`, ok: false },
          ])
          .slice(0, 3);
        const show = (ok: boolean[]) => `[${ok.map(py).join(", ")}]`;
        const right = kinds.map((k) => k.ok);
        const wrong = wrongOnes(
          show(right),
          rng.shuffle([1, 2, 3, 4, 5, 6, 7]).map((mask) => show(right.map((ok, i) => ok !== Boolean((mask >> i) & 1)))),
        );
        if (!wrong) return null;
        return {
          ...output(
            lines([
              "import hashlib",
              "import hmac",
              "",
              `KEY = b"${token(rng)}"`,
              "",
              "",
              "def sign(name, key):",
              "    return hmac.new(key, name.encode(), hashlib.sha256).hexdigest()",
              "",
              "",
              "tokens = [",
              ...kinds.map((k) => `    ${k.code},`),
              "]",
              "print([hmac.compare_digest(sign(name, KEY), mark) for name, mark in tokens])",
            ]),
            show(right),
            {
              explanation:
                "A signature fits only the very text it was made for, under the server's own key. A changed name, a guessed key or no signature at all is refused.",
              hints: ["Is the name in the token the one that was signed?", "And was it signed with KEY?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "net.tokens.how-long",
    concept: "net.tokens",
    slot: "tk-signed",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const life = rng.pick([15, 30, 60, 120, 240]);
        const start = rng.int(0, 50);
        const taken = start + rng.int(1, life + 20);
        const session = rng.int(0, 2) === 0;
        const right = session ? 0 : Math.max(0, start + life - taken);
        const what = rng.pick(["loses the right to delete things", "is dismissed", "has the account closed"]);
        const wrong = others(right, [start + life - taken, life, 0, taken - start, start + life, taken]);
        if (wrong.length < 3) return null;
        const name = cap(rng.pick(PEOPLE));
        return {
          ...number(
            session
              ? `At minute ${start}, ${name} signs in, and the server keeps a session that lasts ${life} minutes, looking up the user and their rights on every request. At minute ${taken}, ${name} ${what}. For how many minutes more can ${name} do what is no longer allowed?`
              : `At minute ${start}, ${name} signs in and gets a signed token that says what ${name} may do and is good for ${life} minutes. Servers check only the token. At minute ${taken}, ${name} ${what}. For how many minutes more does the token still open everything it did?`,
            right,
            {
              check: session ? "0" : `max(0, ${start} + ${life} - ${taken})`,
              explanation: session
                ? `Every request looks at the server's own rows, which have changed, so it ends at once: ${right}.`
                : `The token says what it said until it expires at minute ${start + life}${right === 0 ? ", which is already past" : `, which is ${right === 1 ? "a minute" : `${right} minutes`} away`}. Nothing the servers look at has changed.`,
              hints: [
                "What do the servers look at on each request?",
                session ? "Is it a copy, or the row itself?" : "When does the token expire?",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "net.tokens.length",
    concept: "net.tokens",
    slot: "tk-keys",
    difficulty: 0.25,
    seconds: 80,
    make(rng) {
      const bytes = rng.int(4, 40) * 2;
      const how = rng.int(0, 2);
      const b64 = Math.ceil((bytes * 4) / 3);
      const [ask, right, check, why] = [
        [
          "is written in hexadecimal. How many characters long is it?",
          bytes * 2,
          `len(bytes(${bytes}).hex())`,
          `Each byte takes two hexadecimal digits: ${bytes} × 2`,
        ],
        [
          "is written in base64url, without the `=` signs. How many characters long is it?",
          b64,
          `len(__import__("base64").urlsafe_b64encode(bytes(${bytes})).rstrip(b"="))`,
          `A character holds six bits, and there are ${bytes} × 8 = ${bytes * 8}: ${bytes * 8} / 6${(bytes * 8) % 6 ? `, rounded up,` : ""}`,
        ],
        [
          "is made. How many bits would a thief have to guess?",
          bytes * 8,
          `${bytes} * 8`,
          `Each byte is eight bits: ${bytes} × 8`,
        ],
      ][how] as [string, number, string, string];
      return number(`An API key of ${bytes} random bytes ${ask}`, right, {
        check,
        explanation: `${why} = ${right}.`,
        hints: [
          "How many bits are in a byte?",
          how === 0
            ? "A hexadecimal digit holds four bits."
            : how === 1
              ? "One of 64 characters holds six bits."
              : "All of them are random.",
        ],
      });
    },
  }),
  short({
    id: "net.tokens.scopes",
    concept: "net.tokens",
    slot: "tk-keys",
    seconds: 100,
    make(rng) {
      const scopes = ["orders:read", "orders:write", "users:read", "users:write"];
      const has = rng.shuffle(scopes).slice(0, 2).sort();
      const need: Record<string, string> = { GET: "read", POST: "write", DELETE: "write" };
      const calls = Array.from({ length: 3 }, () => [
        rng.pick(["GET", "POST", "DELETE"]),
        rng.pick(["orders", "users"]),
      ]);
      const unknown = rng.int(0, 2);
      const right = calls.map(([m, t], i) => (i === unknown ? 401 : has.includes(`${t}:${need[m]}`) ? 200 : 403));
      return output(
        lines([
          `KEYS = {"k1": {${has.map((s) => `"${s}"`).join(", ")}}}`,
          "",
          "",
          "def status(key, method, thing):",
          "    if key not in KEYS:",
          "        return 401",
          "    needed = f\"{thing}:{'read' if method == 'GET' else 'write'}\"",
          "    return 200 if needed in KEYS[key] else 403",
          "",
          "",
          ...calls.map(([m, t], i) => `print(status("${i === unknown ? "k2" : "k1"}", "${m}", "${t}"))`),
        ]),
        right.join("\n"),
        {
          explanation: `The key k1 may do only ${list(has)}. ${calls
            .map(([m, t], i) =>
              i === unknown ? "Nobody has k2, so 401" : `${m} ${t} needs ${t}:${need[m]}, so ${right[i]}`,
            )
            .join("; ")}.`,
          hints: ["First ask whether the key is known.", "GET needs read, and the others write."],
        },
      );
    },
  }),
  short({
    id: "net.tokens.accepted",
    concept: "net.tokens",
    slot: "tk-signed",
    seconds: 100,
    difficulty: 0.75,
    make(rng) {
      const now = rng.int(100, 900);
      const rows = Array.from({ length: 5 }, () => ({
        good: rng.int(0, 3) > 0,
        exp: now + rng.pick([-90, -5, 0, 1, 40, 300]),
        site: rng.pick(["shop", "shop", "game"]),
      }));
      const fine = rows.filter((r) => r.good && r.exp > now && r.site === "shop").length;
      return output(
        lines([
          `now = ${now}`,
          "tokens = [",
          ...rows.map((r) => `    {"signature_fits": ${py(r.good)}, "exp": ${r.exp}, "aud": "${r.site}"},`),
          "]",
          'good = [t for t in tokens if t["signature_fits"] and now < t["exp"] and t["aud"] == "shop"]',
          "print(len(good))",
        ]),
        String(fine),
        {
          explanation: `A token must be signed, not yet expired, and meant for this site, all three. At ${now}, a token whose exp is ${now} is already too late. ${fine === 0 ? "None passes" : fine === 1 ? "One passes" : `${fine} pass`}.`,
          hints: ["Take the three conditions one at a time.", "Is a token still good at the very moment it expires?"],
        },
      );
    },
  }),

  // Origins.
  quick({
    id: "net.cors.differs",
    concept: "net.cors",
    slot: "or-origins",
    seconds: 45,
    make(rng) {
      const site = rng.pick(SITES);
      const all = addresses(rng, site);
      const part = rng.pick(["same", "scheme", "host", "port"] as const);
      const right = { same: "none of it", scheme: "the scheme", host: "the host", port: "the port" };
      const other = rng.pick(all[part]);
      return {
        ...word(
          `A page at \`${all.own}/${rng.pick(["home", "cart", "me"])}\` calls \`${other}\`. Which part of its origin differs?`,
          right[part],
          {
            accept: {
              same: ["nothing", "none", "no part", "they are the same"],
              scheme: ["scheme", "http"],
              host: ["host"],
              port: ["port"],
            }[part],
            check: `(lambda a, b: next((p for p, x, y in [("the scheme", a.scheme, b.scheme), ("the host", a.hostname, b.hostname), ("the port", a.port or 443, b.port or 443)] if x != y), "none of it"))(*map(__import__("urllib.parse").parse.urlsplit, ["${all.own}", "${other}"]))`,
            explanation:
              part === "same"
                ? "The scheme, the host and the port are all equal, since 443 is what https uses when no port is written. Paths and queries do not count."
                : `${cap(right[part])} differs, so it is another origin, and the page may read the reply only if the reply allows it.`,
            hints: [
              "Compare the scheme, the host and the port, one after another.",
              "https means port 443 when none is written.",
            ],
          },
        ),
        wrong: Object.values(right).filter((r) => r !== right[part]),
      };
    },
  }),
  quick({
    id: "net.cors.first-request",
    concept: "net.cors",
    slot: "or-origins",
    seconds: 55,
    make(rng) {
      const site = rng.pick(SITES);
      const same = rng.int(0, 3) === 0;
      const at = same ? `https://${site}.example/api` : `https://api.${site}.example`;
      const [what, method, asks] = rng.pick<[string, string, boolean]>([
        ["a GET with no special headers", "GET", false],
        ["a POST of an ordinary form", "POST", false],
        ["a POST with `Content-Type: application/json`", "POST", true],
        ["a DELETE", "DELETE", true],
        ["a GET with an `Authorization` header", "GET", true],
      ]);
      const right = !same && asks ? "OPTIONS" : method;
      return {
        ...word(
          `A script on \`https://${site}.example\` makes ${what} to \`${at}/${rng.pick(["orders", "me", "items"])}\`. Which method does the first request that reaches the server have?`,
          right,
          {
            check: `"OPTIONS" if "${at}".split("/")[2] != "${site}.example" and ${py(asks)} else "${method}"`,
            explanation: same
              ? `It is the page's own origin, so nothing is asked first: ${method}.`
              : asks
                ? "It is another origin, and no plain form or link could make this request, so the browser asks first, with OPTIONS."
                : `It is another origin, but any form or link could make such a request, so the browser sends it as it is: ${method}. Only the reply may be kept from the script.`,
            hints: ["Is it the same origin?", "Could a plain form or a link have made the request?"],
          },
        ),
        wrong: ["OPTIONS", "GET", "POST", "DELETE"].filter((m) => m !== right),
      };
    },
  }),
  short({
    id: "net.cors.same-count",
    concept: "net.cors",
    slot: "or-origins",
    seconds: 90,
    make(rng) {
      const site = rng.pick(SITES);
      const all = addresses(rng, site);
      const chosen = rng.shuffle([...all.same, ...all.scheme, ...all.host, ...all.port]).slice(0, 5);
      const right = chosen.filter((a) => all.same.includes(a)).length;
      return number(
        `How many of these addresses have the same origin as \`${all.own}/start\`?\n\n\`\`\`\n${chosen.join("\n")}\n\`\`\``,
        right,
        {
          check: `sum((lambda u: (u.scheme, u.hostname, u.port or {"https": 443, "http": 80}[u.scheme]))(__import__("urllib.parse").parse.urlsplit(a)) == ("https", "${site}.example", 443) for a in ${JSON.stringify(chosen)})`,
          explanation: `Those with https, the host ${site}.example and port 443, written or not: ${right === 0 ? "none of them" : right}. The path and the query do not count, and a host that only begins or ends the same is another host.`,
          hints: [
            "Look at the scheme, the whole host and the port.",
            "Which port does https use when none is written?",
          ],
        },
      );
    },
  }),
  short({
    id: "net.cors.allowed",
    concept: "net.cors",
    slot: "or-origins",
    seconds: 100,
    difficulty: 0.75,
    make(rng) {
      const site = rng.pick(SITES);
      const own = `https://${site}.example`;
      const asks = rng
        .shuffle([
          own,
          `http://${site}.example`,
          `https://evil${site}.example`,
          `${own}.evil.example`,
          `https://api.${site}.example`,
        ])
        .slice(0, 3);
      const way = rng.int(0, 2);
      const test = [`origin == "${own}"`, `origin.startswith("${own}")`, `origin.endswith("${site}.example")`][way];
      const passes = (o: string) =>
        way === 0 ? o === own : way === 1 ? o.startsWith(own) : o.endsWith(`${site}.example`);
      const bad = asks.filter((o) => passes(o) && (o.includes("evil") || o.startsWith("http:")));
      return output(
        lines([
          "def allows(origin):",
          `    return ${test}`,
          "",
          "",
          "for origin in [",
          ...asks.map((o) => `    "${o}",`),
          "]:",
          "    print(allows(origin))",
        ]),
        asks.map((o) => py(passes(o))).join("\n"),
        {
          explanation:
            way === 0
              ? "Only the very same origin is allowed, which is how it should be done: whole origins, compared as they are."
              : `This compares only the ${way === 1 ? "beginning" : "end"}. ${bad.length ? `So ${list(bad.map((b) => `\`${b}\``))} ${bad.length === 1 ? "gets" : "get"} in as well, which is a hole` : "None of these three slips through, but others could"}. Compare whole origins.`,
          hints: [
            "Which part of the text does the test look at?",
            "Do not go by what it should allow, but by what it does.",
          ],
        },
      );
    },
  }),
  short({
    id: "net.cors.with-cookie",
    concept: "net.cors",
    slot: "or-forged",
    seconds: 100,
    difficulty: 0.75,
    make(rng) {
      const site = rng.pick(SITES);
      const pool: [string, boolean, string][] = [
        [`a form on ${site}.example posts to it`, true, "its own form"],
        ["a form on evil.example posts to it", false, "another site's form"],
        ["a person follows a link to it from a search engine", true, "a link that is followed"],
        ["a picture on evil.example has an address on it", false, "another site's picture"],
        [`a script on ${site}.example fetches from it`, true, "its own script"],
        ["a script on evil.example fetches from it", false, "another site's script"],
      ];
      const chosen = rng.shuffle(pool).slice(0, 4);
      const right = chosen.filter(([, sent]) => sent);
      return number(
        `A person is signed in to ${site}.example, whose session cookie is \`SameSite=Lax\`. Four things happen: ${chosen.map(([w]) => w).join("; ")}. How many of the four requests carry the cookie?`,
        right.length,
        {
          check: `[${chosen.map(([, sent]) => py(sent)).join(", ")}].count(True)`,
          explanation: `Lax sends the cookie with the site's own requests, and with a link from elsewhere that is followed. ${right.length ? `Here: ${list(right.map(([, , why]) => why))}.` : "Here there are none of those."} It is left out of whatever else another site causes.`,
          hints: ["Which of them begin on the site itself?", "Following a link is the one exception for other sites."],
        },
      );
    },
  }),

  // OAuth.
  quick({
    id: "net.oauth.through-browser",
    concept: "net.oauth",
    slot: "oa-flow",
    seconds: 60,
    make(rng) {
      const site = rng.pick(SITES);
      const hidden = ["the client secret", "the access token", "the refresh token", "the code verifier"];
      const open = ["the state", "the code", "the client id", "the code challenge", "the scopes"];
      const chosen = rng.shuffle([...hidden, ...open]).slice(0, 5);
      const seen = chosen.filter((c) => open.includes(c));
      return {
        ...number(
          `People sign in to ${site}.example with a provider, by a code and PKCE, and the site's server does the exchange. How many of these pass through the browser: ${list(chosen)}?`,
          seen.length,
          {
            check: `len({${chosen.map((c) => `"${c}"`).join(", ")}} & {${open.map((c) => `"${c}"`).join(", ")}})`,
            explanation: `The browser carries what stands in the addresses it is sent to: ${list(seen)}. The secret, the verifier and the tokens go straight between the site's server and the provider.`,
            hints: [
              "What is written in the two addresses the browser is sent to?",
              "The exchange is between two servers.",
            ],
          },
        ),
        wrong: rng.shuffle(others(seen.length, [1, 2, 3, 4, 5])).slice(0, 3),
      };
    },
  }),
  quick({
    id: "net.oauth.defence",
    concept: "net.oauth",
    slot: "oa-flow",
    seconds: 50,
    make(rng) {
      const site = `${rng.pick(SITES)}.example`;
      const who = cap(rng.pick(PEOPLE));
      const [what, right, why] = rng.pick<[string, string, string]>([
        [
          `Another page sends ${who}'s browser to the callback of ${site} with the attacker's own code.`,
          "the state",
          "The callback's state is not one that this browser's session was given",
        ],
        [
          `Another app on ${who}'s phone reads the code on its way to ${site} and tries to exchange it first.`,
          "the code verifier",
          "The provider wants the verifier whose hash it was shown, and the app does not have it",
        ],
        [
          `An attacker changes the address so that the provider would send ${who}'s code to evil.example and not to ${site}.`,
          "the registered redirect address",
          "The provider sends codes only to addresses that the site registered beforehand",
        ],
        [
          `A game to which ${who} once signed in uses ${who}'s token from there to get into ${site}.`,
          "the token's audience",
          "The id token says for which site it was made, and that is the game",
        ],
      ]);
      const all = ["the state", "the code verifier", "the registered redirect address", "the token's audience"];
      return {
        ...word(`${what} What stops this?`, right, {
          accept: [right.slice(4), ...(right === "the code verifier" ? ["PKCE", "the verifier"] : [])],
          explanation: `${why}.`,
          hints: [
            "Who notices first that something is wrong, the site or the provider?",
            "What does that one compare?",
          ],
        }),
        wrong: all.filter((a) => a !== right),
      };
    },
  }),
  short({
    id: "net.oauth.claims",
    concept: "net.oauth",
    slot: "oa-flow",
    seconds: 100,
    make(rng) {
      const [mine, other] = rng.shuffle(SITES).slice(0, 2);
      const now = rng.int(100, 900);
      const people = rng.shuffle(PEOPLE).slice(0, 3);
      const rows = people.map((sub) => ({
        sub,
        aud: rng.pick([mine, mine, other]),
        exp: now + rng.pick([-20, 0, 1, 60]),
      }));
      const say = (r: (typeof rows)[number]) => (r.aud !== mine ? "wrong site" : now >= r.exp ? "expired" : r.sub);
      return output(
        lines([
          "def who(claims, now):",
          `    if claims["aud"] != "${mine}":`,
          '        return "wrong site"',
          '    if now >= claims["exp"]:',
          '        return "expired"',
          '    return claims["sub"]',
          "",
          "",
          "for claims in [",
          ...rows.map((r) => `    {"sub": "${r.sub}", "aud": "${r.aud}", "exp": ${r.exp}},`),
          "]:",
          `    print(who(claims, ${now}))`,
        ]),
        rows.map(say).join("\n"),
        {
          explanation: `The check of the site comes before the check of the time. ${rows.map((r) => `${cap(r.sub)}: ${say(r) === r.sub ? "both are right" : say(r)}`).join("; ")}.`,
          hints: ["Which check comes first?", "Is a token still good at the moment it expires?"],
        },
      );
    },
  }),
  short({
    id: "net.oauth.scopes",
    concept: "net.oauth",
    slot: "oa-flow",
    difficulty: 0.25,
    seconds: 90,
    make(rng) {
      const all = ["email", "calendar.read", "calendar.write", "photos.read", "photos.write", "contacts.read"];
      const asked = rng.shuffle(all).slice(0, 4);
      const refused = rng.shuffle(asked).slice(0, rng.int(1, 2));
      const granted = asked.filter((s) => !refused.includes(s));
      const wants = rng.shuffle(all).slice(0, 4);
      const right = wants.filter((s) => granted.includes(s)).length;
      return number(
        `A site asks a provider for the scopes ${list(asked)}. The person agrees to all but ${list(refused)}. The site then uses its access token four times, for things that need ${list(wants)}, one each. How many of the four does the provider allow?`,
        right,
        {
          check: `len(({${asked.map((s) => `"${s}"`).join(", ")}} - {${refused.map((s) => `"${s}"`).join(", ")}}) & {${wants.map((s) => `"${s}"`).join(", ")}})`,
          explanation: `The token is good for what was asked for and agreed to: ${list(granted)}. Of the four uses, ${right === 0 ? "none is" : right === 1 ? "one is" : `${right} are`} among them.`,
          hints: [
            "Which scopes does the token have in the end?",
            "A read scope does not allow writing, nor the other way round.",
          ],
        },
      );
    },
  }),
  short({
    id: "net.oauth.codes",
    concept: "net.oauth",
    slot: "oa-flow",
    seconds: 100,
    difficulty: 0.75,
    make(rng) {
      const life = rng.pick([30, 60, 90]);
      const codes = ["c1", "c2"];
      const made = [0, rng.int(5, 40)];
      const steps: [string, number, boolean][] = [];
      let at = made[1];
      for (let i = 0; i < 4; i++) {
        at += rng.int(5, Math.round(life * 0.6));
        steps.push([rng.pick(codes), at, rng.int(0, 3) > 0]);
      }
      const used = new Set<string>();
      const replies = steps.map(([code, t, verifier]) => {
        if (used.has(code) || t - made[codes.indexOf(code)] > life) return 400;
        used.add(code);
        return verifier ? 200 : 400;
      });
      return output(
        lines([
          `made = {"c1": ${made[0]}, "c2": ${made[1]}}`,
          "",
          "",
          "def exchange(code, now, verifier_fits):",
          "    # A code works once: whoever brings it, it is gone afterwards.",
          `    if code not in made or now - made.pop(code) > ${life}:`,
          "        return 400",
          "    return 200 if verifier_fits else 400",
          "",
          "",
          ...steps.map(([c, t, v]) => `print(exchange("${c}", ${t}, ${py(v)}))`),
        ]),
        replies.join("\n"),
        {
          explanation: `A code is good once, for ${life} seconds, and only with its verifier. Each try takes the code away, whether it works or not: ${steps.map(([c, t], i) => `${c} at ${t}, ${replies[i]}`).join("; ")}.`,
          hints: ["Has this code been brought before?", `Was it made more than ${life} seconds ago?`],
        },
      );
    },
  }),
];

export const generators = generated(templates);

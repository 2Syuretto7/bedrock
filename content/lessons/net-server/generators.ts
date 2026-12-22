import "server-only";
import { mistakes } from "@/content/algebra";
import { gapOf, number, output, quick, retry, short, word } from "@/content/make";
import { lines, others } from "@/content/networking";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const wrongOnes = (right: string, all: string[]) => {
  const wrong = mistakes(right, all);
  return wrong.length < 3 ? null : wrong;
};

const THINGS = ["orders", "photos", "books", "songs", "tickets", "letters", "recipes", "courses"];
const PEOPLE = ["asha", "ravi", "mina", "omar", "lata", "dev"];
const one = (things: string) => things.slice(0, -1);
/** Things in a sentence: "a", "a and b", "a, b and c". */
const allOf = (things: string[]) =>
  things.length < 2 ? things.join("") : `${things.slice(0, -1).join(", ")} and ${things.at(-1)}`;

/** A request and what it asks for, in words, for questions on what each method means. */
const deeds = (rng: Rng) => {
  const things = rng.pick(THINGS);
  const thing = one(things);
  const id = rng.int(2, 99);
  return { things, thing, id };
};

const SERVER = [
  "from fastapi import FastAPI, HTTPException",
  "from fastapi.testclient import TestClient",
  "",
  "app = FastAPI()",
];

const templates: Generator[] = [
  // REST.
  quick({
    id: "net.rest.request",
    concept: "net.rest",
    slot: "re-resources",
    seconds: 45,
    make(rng) {
      const { things, thing, id } = deeds(rng);
      const asks: [string, string, string][] = [
        [`read ${thing} ${id}`, `GET /${things}/${id}`, "It reads one member, at the member's own address."],
        [`remove ${thing} ${id}`, `DELETE /${things}/${id}`, "The method is the verb, and the address says which one."],
        [
          `add a new ${thing}, whose id the server chooses`,
          `POST /${things}`,
          "A new member with no address yet is sent to the collection.",
        ],
        [
          `put a whole new version of ${thing} ${id} in place of the old one`,
          `PUT /${things}/${id}`,
          "PUT says what is to be at the address, the whole of it.",
        ],
        [
          `change one field of ${thing} ${id} and leave the rest`,
          `PATCH /${things}/${id}`,
          "PATCH sends only what changes.",
        ],
        [`list the ${things}`, `GET /${things}`, "It reads the collection."],
      ];
      const [ask, right, why] = rng.pick(asks);
      const wrong = [
        ...asks.map(([, r]) => r).filter((r) => r !== right && (r.endsWith(String(id)) || !right.endsWith(String(id)))),
        `POST /${things}/${id}`,
      ];
      return {
        ...word(`In a REST API with a collection at \`/${things}\`, which request is used to ${ask}?`, right, {
          explanation: `\`${right}\`. ${why}`,
          hints: ["Is it about the collection, or one member?", "Which method means that?"],
        }),
        wrong: rng.shuffle([...new Set(wrong)]).slice(0, 3),
      };
    },
  }),
  quick({
    id: "net.rest.status",
    concept: "net.rest",
    slot: "re-statuses",
    seconds: 45,
    make(rng) {
      const { things, thing, id } = deeds(rng);
      const who = rng.pick(PEOPLE);
      const name = who[0].toUpperCase() + who.slice(1);
      const cases: [string, number, string][] = [
        [`A \`POST /${things}\` has made a new ${thing}.`, 201, "201 Created, with the new address in Location"],
        [
          `There is no ${thing} ${id}, and a client asks for \`/${things}/${id}\`.`,
          404,
          "404: there is nothing at that address",
        ],
        [
          `${name} has not signed in, and asks for \`/${things}/${id}\`, which only its owner may see.`,
          401,
          "401: the server does not know who is asking",
        ],
        [
          `${name} is signed in, and asks to delete ${thing} ${id}, which belongs to someone else.`,
          403,
          "403: the server knows who is asking, and says no",
        ],
        [
          `A client sends \`DELETE /${things}\`, and the API lets nobody delete the whole collection at once.`,
          405,
          "405: the address is there, but does not take that method",
        ],
        [
          `A client sends 500 requests in a second, and the server wants it to slow down.`,
          429,
          "429: too many requests",
        ],
        [
          `The server's database is down, so it cannot answer for \`/${things}\` just now.`,
          503,
          "503: the trouble is the server's, and may pass",
        ],
        [
          `A \`DELETE /${things}/${id}\` has worked, and there is nothing to put in the body.`,
          204,
          "204: it worked, and there is no body",
        ],
      ];
      const [said, status, why] = rng.pick(cases);
      const near: Record<number, number[]> = {
        201: [200, 204, 409],
        404: [400, 405, 500],
        401: [403, 404, 400],
        403: [401, 404, 409],
        405: [404, 403, 409],
        429: [503, 400, 403],
        503: [500, 429, 404],
        204: [200, 201, 404],
      };
      return {
        ...number(`${said} Which status should the reply have?`, status, {
          check: `__import__('http').HTTPStatus(${status}).value`,
          explanation: `${why}.`,
          hints: [
            "Did it work? If not, whose fault is it?",
            "Statuses from 400 are about the request, and from 500 about the server.",
          ],
        }),
        wrong: near[status].map(String),
      };
    },
  }),
  short({
    id: "net.rest.count-ok",
    concept: "net.rest",
    slot: "re-statuses",
    seconds: 75,
    make(rng) {
      const things = rng.pick(THINGS);
      const [a, b] = rng.shuffle([3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
      const calls = rng
        .shuffle([
          ["GET", `/${things}`],
          ["GET", `/${things}/${a}`],
          ["GET", `/${things}/${b}`],
          ["POST", `/${things}`],
          ["POST", `/${things}/${a}`],
          ["DELETE", `/${things}/${a}`],
          ["DELETE", `/${things}`],
          ["GET", `/${one(things)}`],
        ])
        .slice(0, 4) as [string, string][];
      const here = new Set([a]);
      const statuses = calls.map(([method, path]) => {
        const [collection, id] = path.slice(1).split("/");
        if (collection !== things) return 404;
        if (!id) return method === "GET" ? 200 : method === "POST" ? 201 : 405;
        if (method === "POST") return 405;
        if (!here.has(Number(id))) return 404;
        if (method === "DELETE") here.delete(Number(id));
        return method === "GET" ? 200 : 204;
      });
      return output(
        lines([
          ...SERVER,
          `held = {${a}: "first"}`,
          "",
          "",
          `@app.get("/${things}")`,
          "def read_all():",
          "    return list(held.values())",
          "",
          "",
          `@app.post("/${things}", status_code=201)`,
          "def add():",
          '    held[100 + len(held)] = "new"',
          "",
          "",
          `@app.get("/${things}/{key}")`,
          "def read(key: int):",
          "    if key not in held:",
          "        raise HTTPException(status_code=404)",
          "    return held[key]",
          "",
          "",
          `@app.delete("/${things}/{key}", status_code=204)`,
          "def remove(key: int):",
          "    if held.pop(key, None) is None:",
          "        raise HTTPException(status_code=404)",
          "",
          "",
          "client = TestClient(app)",
          `for method, path in [${calls.map(([m, p]) => `("${m}", "${p}")`).join(", ")}]:`,
          "    print(client.request(method, path).status_code)",
        ]),
        statuses.join("\n"),
        {
          explanation: `Only ${one(things)} ${a} is held at the start. ${calls.map(([m, p], i) => `${m} ${p}: ${statuses[i]}`).join("; ")}. An address that takes other methods answers 405, and one that no route fits, or whose member is not there, 404.`,
          hints: [
            "Find the route for each request. Does its path fit, and its method?",
            `Which ${things} does the server hold at that moment?`,
          ],
        },
      );
    },
  }),
  short({
    id: "net.rest.pages",
    concept: "net.rest",
    slot: "re-resources",
    seconds: 75,
    make(rng) {
      const things = rng.pick(THINGS);
      const size = rng.pick([10, 20, 25, 50]);
      const total = rng.int(size * 2 + 1, size * 9);
      const last = Math.ceil(total / size);
      const page = rng.int(2, last);
      const askLast = rng.int(0, 1) === 1;
      const from = (page - 1) * size + 1;
      return askLast
        ? number(
            `A collection has ${total} ${things}, and \`GET /${things}?page=1&size=${size}\` gives the first ${size}. A client reads page after page until it has them all. How many requests does it make?`,
            last,
            {
              check: `-(-${total} // ${size})`,
              explanation: `${total} over ${size} is ${Number((total / size).toFixed(2))}${total % size ? ", and a part of a page is a page" : ", with nothing left over"}: ${last}.`,
              hints: ["Divide, and think about what is left over.", "The last page need not be full."],
            },
          )
        : number(
            `A collection has ${total} ${things}, numbered from 1, and \`GET /${things}?page=1&size=${size}\` gives numbers 1 to ${size}. What is the first number on page ${page}?`,
            from,
            {
              check: `(${page} - 1) * ${size} + 1`,
              explanation: `The ${page === 2 ? "page" : `${page - 1} pages`} before it ${page === 2 ? "holds" : "hold"} ${(page - 1) * size}, so it begins at ${from}.`,
              hints: ["How many are on the pages before it?", "The first page begins at 1, not 0."],
            },
          );
    },
  }),

  // Idempotency.
  quick({
    id: "net.idempotency.left",
    concept: "net.idempotency",
    slot: "id-twice",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const { things, id } = deeds(rng);
        const had = rng.int(1, 9);
        const tries = rng.int(2, 5);
        const [request, left, why] = rng.pick<[string, number, string]>([
          [`POST /${things}`, had + tries, "Each POST that arrives makes a new one"],
          [
            `PUT /${things}/${id}`,
            had + 1,
            "They all name the same address, so there is one there afterwards, however many arrive",
          ],
          [`DELETE /${things}/${id}`, had - 1, "The first removes it, and the others find nothing to remove"],
          [`GET /${things}/${id}`, had, "Reading changes nothing"],
        ]);
        const about = request.startsWith("POST")
          ? ""
          : request.startsWith("PUT")
            ? `, and has no ${one(things)} ${id}`
            : `, and ${one(things)} ${id} is ${had === 1 ? "the one" : "one of them"}`;
        const wrong = others(left, [had + tries, had + 1, had, had - 1, had - tries, had + tries + 1]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A server holds ${had} ${had === 1 ? one(things) : things}${about}. A client whose replies keep getting lost sends \`${request}\` ${tries} times, and all ${tries} arrive. How many does the server hold now?`,
            left,
            {
              check: String(
                request.startsWith("POST")
                  ? `${had} + ${tries}`
                  : request.startsWith("PUT")
                    ? `${had} + 1`
                    : request.startsWith("DELETE")
                      ? `${had} - 1`
                      : had,
              ),
              explanation: `${why}: ${left}.`,
              hints: ["What does the second one find there?", "Does the address say which one is meant?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "net.idempotency.keys",
    concept: "net.idempotency",
    slot: "id-keys",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const keys = Array.from({ length: rng.int(4, 6) }, () => `k${rng.int(1, 4)}`);
        const distinct = new Set(keys).size;
        const amount = rng.int(1, 9) * 10;
        const right = distinct * amount;
        const wrong = others(right, [
          keys.length * amount,
          amount,
          (keys.length - distinct) * amount,
          (distinct + 1) * amount,
          (distinct - 1) * amount,
        ]);
        if (distinct === keys.length || wrong.length < 3) return null;
        return {
          ...number(
            `A shop's \`POST /payments\` keeps to Idempotency-Key. These requests arrive, each for ${amount} rupees, with the keys ${keys.join(", ")}. How many rupees are taken in all?`,
            right,
            {
              check: `len(set("${keys.join(" ")}".split())) * ${amount}`,
              explanation: `Each key is one payment, however often it comes. There are ${distinct} different keys, so ${distinct} × ${amount} = ${right}.`,
              hints: ["What does the server do with a key it has seen?", "Count the different keys."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "net.idempotency.if-match",
    concept: "net.idempotency",
    slot: "id-keys",
    seconds: 100,
    difficulty: 0.75,
    make(rng) {
      const people = rng.shuffle(PEOPLE).slice(0, 2);
      const start = rng.int(1, 9);
      const read: Record<string, number> = {};
      let version = start;
      const log: string[] = [];
      const steps = [`${people[0]} = page["version"]`, `${people[1]} = page["version"]`];
      people.forEach((p) => (read[p] = version));
      const order = [rng.pick(people), rng.pick(people), rng.pick(people)];
      const again = rng.int(0, 2);
      order.forEach((p, i) => {
        if (i === again) {
          steps.push(`${p} = page["version"]`);
          read[p] = version;
        }
        steps.push(`print(save(${p}))`);
        if (read[p] === version) {
          version += 1;
          log.push("200");
        } else log.push("412");
      });
      return output(
        lines([
          `page = {"version": ${start}}`,
          "",
          "",
          "def save(if_match):",
          '    if if_match != page["version"]:',
          "        return 412",
          '    page["version"] += 1',
          "    return 200",
          "",
          "",
          ...steps,
          'print(page["version"])',
        ]),
        [...log, version].join("\n"),
        {
          explanation: `A save goes through only while the version is still the one that person last read, and then moves it on. The replies are ${log.join(", ")}, and the page ends at version ${version}.`,
          hints: [
            "Keep three numbers: the page's version, and what each of the two has read.",
            "A save that goes through makes what the others have read out of date, the saver's own too.",
          ],
        },
      );
    },
  }),
  short({
    id: "net.idempotency.function",
    concept: "net.idempotency",
    slot: "id-twice",
    seconds: 80,
    make(rng) {
      const start = rng.int(2, 9);
      const by = rng.int(2, 6);
      const steps: [string, (x: number) => number][] = [
        [`stock = ${by}`, () => by],
        [`stock = stock - ${by}`, (x) => x - by],
        [`stock = max(stock, ${by + 3})`, (x) => Math.max(x, by + 3)],
        [`stock = stock * ${by}`, (x) => x * by],
        [`stock = min(stock, ${by})`, (x) => Math.min(x, by)],
        ["stock = abs(stock)", (x) => Math.abs(x)],
        [`stock = stock // ${by} * ${by}`, (x) => Math.floor(x / by) * by],
        ["stock = -stock", (x) => -x],
      ];
      const chosen = rng.shuffle(steps).slice(0, 4);
      const good = chosen.filter(([, f]) =>
        Array.from({ length: 41 }, (_, i) => i - 20).every((x) => f(f(x)) === f(x)),
      );
      return number(
        `A PUT must be idempotent. Four handlers do one of these lines each, on any whole number \`stock\`. How many of the four lines leave the same \`stock\` when they are done twice as when they are done once?\n\n\`\`\`\n${chosen.map(([line]) => line).join("\n")}\n\`\`\``,
        good.length,
        {
          check: `sum(all(f(f(x)) == f(x) for x in range(-50, 51)) for f in [${chosen.map(([line]) => `lambda stock: ${line.slice(8)}`).join(", ")}])`,
          explanation: `${good.length ? `Done a second time, ${allOf(good.map(([line]) => `\`${line}\``))} ${good.length === 1 ? "finds" : "find"} nothing left to change` : "None of them does"}. The others move \`stock\` again, as with a start of ${start}.`,
          hints: [
            "Try each on a number, and then on what it gave.",
            "Setting a value is not the same as changing it by something.",
          ],
        },
      );
    },
  }),

  // The server.
  quick({
    id: "net.server.which-status",
    concept: "net.server",
    slot: "se-routes",
    seconds: 60,
    make(rng) {
      const things = rng.pick(THINGS);
      const held = rng.int(2, 9);
      const [path, status, why] = rng.pick<[string, number, string]>([
        [`/${things}/${held}`, 200, `${held} is held, so the handler returns it`],
        [
          `/${things}/${held + rng.int(1, 9)}`,
          404,
          "the id is a whole number, but nothing is held under it, so the handler raises a 404",
        ],
        [
          `/${things}/${rng.pick(["first", "last", "new", "all", "x"])}`,
          422,
          "the path fits the route, but its last part is not a whole number, so the handler is never called",
        ],
        [`/${things}`, 404, "no route fits the path without an id"],
        [
          `/${things}/${held}/${rng.pick(["edit", "notes", "size"])}`,
          404,
          "no route has a third part, so nothing fits",
        ],
      ]);
      return {
        ...number("What status does the server give, which this program puts in `status`?", status, {
          code: lines([
            ...SERVER,
            `held = {${held}: "here"}`,
            "",
            "",
            `@app.get("/${things}/{key}")`,
            "def read(key: int):",
            "    if key not in held:",
            "        raise HTTPException(status_code=404)",
            "    return held[key]",
            "",
            "",
            `status = TestClient(app).get("${path}").status_code`,
          ]),
          run: { value: "status" },
          explanation: `${status}: ${why}.`,
          hints: ["Does the path fit the route at all?", "Can its last part become an int, and is it held?"],
        }),
        wrong: [200, 404, 422, 500].filter((s) => s !== status).map(String),
      };
    },
  }),
  quick({
    id: "net.server.gap",
    concept: "net.server",
    slot: "se-routes",
    seconds: 65,
    make(rng) {
      return retry(() => {
        const things = rng.pick(THINGS);
        const a = rng.int(2, 40);
        const b = rng.int(2, 9);
        const program = lines([
          "from fastapi import FastAPI",
          "from fastapi.testclient import TestClient",
          "",
          "app = FastAPI()",
          "",
          "",
          `@app.get("____")`,
          `def read(${one(things)}: int, times: int = 1):`,
          `    return ${one(things)} * times`,
          "",
          "",
          `reply = TestClient(app).get("/${things}/${a}?times=${b}")`,
          "print(reply.status_code, reply.text)",
        ]);
        const right = { fill: `/${things}/{${one(things)}}`, prints: `200 ${a * b}` };
        const missing = '404 {"detail":"Not Found"}';
        return gapOf(
          rng,
          program,
          right,
          [
            { fill: `/${things}`, prints: missing },
            { fill: `/${things}/{${one(things)}}/{times}`, prints: missing },
            { fill: `/${things}/${one(things)}`, prints: missing },
            { fill: `/{${one(things)}}`, prints: missing },
          ],
          {
            explanation: `The path has two parts, and the second is the ${one(things)}, so it stands in braces under the name of the parameter. \`times\` is not in the path, so it comes from the query: ${a} × ${b} = ${a * b}.`,
            hints: [
              "How many parts does the path that is asked for have?",
              "What comes after the question mark is not part of the path.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "net.server.which-route",
    concept: "net.server",
    slot: "se-routes",
    seconds: 80,
    make(rng) {
      const things = rng.pick(THINGS);
      const fixed = rng.pick(["new", "latest", "count", "mine"]);
      const id = rng.int(2, 60);
      const routes = rng.shuffle([
        `/${things}/{id}`,
        `/${things}/${fixed}`,
        `/${things}`,
        `/${things}/{id}/${rng.pick(["notes", "owner"])}`,
        `/{name}/${fixed}`,
      ]);
      const path = rng.pick([
        `/${things}/${fixed}`,
        `/${things}/${fixed}`,
        `/${things}/${id}`,
        `/${things}/${id}/notes`,
        `/${rng.pick(THINGS)}/${fixed}`,
        `/${things}/${id}/pages/2`,
      ]);
      const parts = path.split("/");
      const fits = (route: string) => {
        const wanted = route.split("/");
        return wanted.length === parts.length && wanted.every((w, i) => w.startsWith("{") || w === parts[i]);
      };
      const right = routes.findIndex(fits) + 1;
      const all = routes.flatMap((route, i) => (fits(route) ? [i + 1] : []));
      return number(
        `A FastAPI app has five routes for GET, whose braces take any text, added in this order: ${routes.map((route, i) => `${i + 1}. \`${route}\``).join(", ")}. Which one answers \`GET ${path}\`? Type its number, or 0 if the reply is a 404.`,
        right,
        {
          check: `next((n for n, r in enumerate([${routes.map((r) => `"${r}"`).join(", ")}], 1) if len(r.split("/")) == ${parts.length} and all(w[:1] == "{" or w == p for w, p in zip(r.split("/"), "${path}".split("/")))), 0)`,
          explanation:
            right === 0
              ? "None of them fits: a route must have as many parts as the path, and each part must be the same or stand in braces. So FastAPI answers 404 itself."
              : all.length > 1
                ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)} fit, and the first that fits is taken: ${right}. The others are never asked about this path.`
                : `Only ${right} fits. The others have another number of parts, or a part that is not the same.`,
          hints: [
            "Which of them have as many parts as the path?",
            "A part in braces takes anything. If more than one fits, the order decides.",
          ],
        },
      );
    },
  }),
  short({
    id: "net.server.own-memory",
    concept: "net.server",
    slot: "se-handlers",
    difficulty: 0.25,
    seconds: 80,
    make(rng) {
      const processes = rng.int(2, 6);
      const before = rng.int(5, 40);
      const right = Math.floor(before / processes) + 1;
      const what = rng.pick(["visits", "orders", "votes", "downloads"]);
      return number(
        `A server keeps the number of its ${what} in a variable that begins at 0. Each request adds 1 and is told the new number. It runs as ${processes} processes, which take the requests strictly in turn. After ${before} requests one more comes. What number is it told?`,
        right,
        {
          check: `(lambda own: [own.__setitem__(n % ${processes}, own[n % ${processes}] + 1) or own[n % ${processes}] for n in range(${before} + 1)][-1])([0] * ${processes})`,
          explanation: `Each process has a variable of its own. The one whose turn it is has had ${right - 1} of the ${before} so far, so it says ${right}, and not ${before + 1}. A number that all of them add to belongs in a database.`,
          hints: [
            "How many variables are there?",
            "How many of the earlier requests went to the process that takes this one?",
          ],
        },
      );
    },
  }),
  short({
    id: "net.server.state",
    concept: "net.server",
    slot: "se-handlers",
    seconds: 100,
    make(rng) {
      const calls = Array.from({ length: 4 }, () => rng.pick(["add", "add", "take"])).map(
        (c) => [c, rng.int(1, 9)] as [string, number],
      );
      let stock = rng.int(3, 12);
      const start = stock;
      const statuses = calls.map(([what, n]) => {
        if (what === "add") {
          stock += n;
          return 200;
        }
        if (n > stock) return 409;
        stock -= n;
        return 200;
      });
      return output(
        lines([
          ...SERVER,
          `shop = {"stock": ${start}}`,
          "",
          "",
          '@app.post("/add/{count}")',
          "def add(count: int):",
          '    shop["stock"] += count',
          "",
          "",
          '@app.post("/take/{count}")',
          "def take(count: int):",
          '    if count > shop["stock"]:',
          "        raise HTTPException(status_code=409)",
          '    shop["stock"] -= count',
          "",
          "",
          "client = TestClient(app)",
          `for path in [${calls.map(([w, n]) => `"/${w}/${n}"`).join(", ")}]:`,
          "    last = client.post(path).status_code",
          'print(last, shop["stock"])',
        ]),
        `${statuses.at(-1)} ${stock}`,
        {
          explanation: `The handlers share one dict, which lasts from request to request. From ${start}: ${calls.map(([w, n], i) => `${w} ${n}${statuses[i] === 409 ? " is refused" : ""}`).join(", ")}. That leaves ${stock}, and the last reply was ${statuses.at(-1)}.`,
          hints: ["Follow the stock from one request to the next.", "A take that is refused changes nothing."],
        },
      );
    },
  }),
  short({
    id: "net.server.shared-work",
    concept: "net.server",
    slot: "se-handlers",
    seconds: 90,
    make(rng) {
      const page = rng.int(2, 5);
      const size = rng.int(2, 6);
      const total = size * page + rng.int(-1, 9);
      const items = Array.from({ length: total }, (_, i) => i + 1);
      const right = items.slice((page - 1) * size, page * size);
      const things = rng.pick(THINGS);
      return output(
        lines([
          "from fastapi import Depends, FastAPI",
          "from fastapi.testclient import TestClient",
          "",
          "app = FastAPI()",
          "",
          "",
          `def part(page: int = 1, size: int = ${size}):`,
          "    start = (page - 1) * size",
          "    return range(start, start + size)",
          "",
          "",
          `@app.get("/${things}")`,
          "def read(where: range = Depends(part)):",
          `    return [n + 1 for n in where if n < ${total}]`,
          "",
          "",
          `print(TestClient(app).get("/${things}?page=${page}").json())`,
        ]),
        `[${right.join(", ")}]`,
        {
          explanation: `part is called first, with page ${page} from the query and its default size of ${size}: it starts at ${(page - 1) * size}. The handler is given that range and adds 1 to each: ${right.join(", ")}.`,
          hints: ["Where do part's two arguments come from?", "Work out where the page starts."],
        },
      );
    },
  }),

  // Validation.
  quick({
    id: "net.validation.fits",
    concept: "net.validation",
    slot: "vl-models",
    seconds: 55,
    make(rng) {
      const low = rng.int(1, 5);
      const high = low + rng.int(4, 20);
      const [sent, result, why] = rng.pick<[string, string, string]>([
        [String(rng.int(low, high)), "fits", "a whole number within the limits"],
        [
          `"${rng.int(low, high)}"`,
          "fits",
          "text, but text that writes a whole number within the limits, so it becomes one",
        ],
        [String(high), "fits", "exactly the highest allowed, and le means less than or equal"],
        [String(high + rng.int(1, 9)), "too large", `above ${high}`],
        [String(low - rng.int(1, 3)), "too small", `below ${low}`],
        [`${rng.int(low, high)}.5`, "wrong type", "not a whole number"],
        [`"${rng.pick(["few", "two", "lots", "some"])}"`, "wrong type", "text that does not write a number"],
        ["None", "wrong type", "None, and the field is an int, not int | None"],
      ]);
      const all = ["fits", "too small", "too large", "wrong type"];
      const program = lines([
        "from pydantic import BaseModel, Field, ValidationError",
        "",
        "",
        "class Order(BaseModel):",
        `    count: int = Field(ge=${low}, le=${high})`,
        "",
        "",
        "try:",
        `    Order(count=${sent})`,
        '    said = "fits"',
        "except ValidationError as error:",
        '    kind = error.errors()[0]["type"]',
        '    said = {"greater_than_equal": "too small", "less_than_equal": "too large"}.get(kind, "wrong type")',
        "print(said)",
      ]);
      return {
        ...output(program, result, {
          explanation: `The count is ${why}, so the model says: ${result}.`,
          hints: ["Can it become a whole number?", `ge=${low} and le=${high} allow both ends.`],
        }),
        wrong: all.filter((o) => o !== result),
      };
    },
  }),
  quick({
    id: "net.validation.what-arrives",
    concept: "net.validation",
    slot: "vl-boundary",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const item = rng.pick(["kite", "reel", "tail", "sail", "flag"]);
        const count = rng.int(2, 9);
        const price = rng.int(1, 9);
        const standard = rng.int(10, 40);
        const sends = rng.int(0, 1) === 1;
        const right = sends ? `{'item': '${item}', 'count': ${count}}` : `{'item': '${item}', 'count': 1}`;
        const wrong = wrongOnes(right, [
          `{'item': '${item}', 'count': ${count}, 'price': ${price}}`,
          `{'item': '${item}', 'price': ${price}}`,
          `{'item': '${item}'}`,
          `{'item': '${item}', 'count': 1, 'price': ${price}}`,
          `{'item': '${item}', 'count': None}`,
        ]);
        if (!wrong) return null;
        const body = sends
          ? `{"item": "${item}", "count": "${count}", "price": ${price}}`
          : `{"item": "${item}", "price": ${price}, "paid": True, "total": ${standard}}`;
        return {
          ...output(
            lines([
              "from pydantic import BaseModel",
              "",
              "",
              "class NewOrder(BaseModel):",
              "    item: str",
              "    count: int = 1",
              "",
              "",
              `body = ${body}`,
              "print(NewOrder(**body).model_dump())",
            ]),
            right,
            {
              explanation: `The model has an item and a count and nothing else, so the price${sends ? "" : " and the rest"} the client sent never gets in. ${sends ? `The text "${count}" becomes the number ${count}.` : "The count was left out, so it is the default, 1."}`,
              hints: [
                "Which fields does the class name?",
                sends ? "The class says that count is an int." : "What does count get when it is not sent?",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "net.validation.problem-count",
    concept: "net.validation",
    slot: "vl-models",
    seconds: 100,
    difficulty: 0.75,
    make(rng) {
      const min = rng.int(2, 4);
      const over = rng.int(1, 5) * 10;
      const good = { name: rng.pick(["Dart", "Delta", "Comet"]), price: over + rng.int(1, 30), size: "small" };
      const bad: [string, string, string][] = [
        ["name", `"${"K".repeat(min - 1)}"`, "the name is too short"],
        ["price", String(over), `the price must be above ${over}, not equal to it`],
        ["price", `"cheap"`, "the price is not a number"],
        ["size", `"huge"`, "the size is not one of the two"],
        ["size", "", "the size is missing"],
        ["name", "12", "a number is not taken for text"],
      ];
      const fields: Record<string, string> = {
        name: `"${good.name}"`,
        price: String(good.price),
        size: `"${good.size}"`,
      };
      const reasons: string[] = [];
      for (const [field, value, why] of rng.shuffle(bad).slice(0, rng.int(1, 4))) {
        if (reasons.some((r) => r.startsWith(field))) continue;
        reasons.push(`${field}:${why}`);
        fields[field] = value;
      }
      const sent = Object.entries(fields).filter(([, v]) => v !== "");
      return number("How many problems does this program find?", reasons.length, {
        code: lines([
          "from typing import Literal",
          "",
          "from pydantic import BaseModel, Field, ValidationError",
          "",
          "",
          "class Kite(BaseModel):",
          `    name: str = Field(min_length=${min})`,
          `    price: int = Field(gt=${over})`,
          '    size: Literal["small", "large"]',
          "",
          "",
          "try:",
          `    Kite(${sent.map(([k, v]) => `${k}=${v}`).join(", ")})`,
          "    problems = 0",
          "except ValidationError as error:",
          "    problems = error.error_count()",
        ]),
        run: { value: "problems" },
        explanation: `Every field is checked, and all the problems are reported at once: ${reasons.map((r) => r.slice(r.indexOf(":") + 1)).join("; ")}.`,
        hints: ["Take the three fields one at a time.", "gt means greater than, so the limit itself is refused."],
      });
    },
  }),
  short({
    id: "net.validation.sent-out",
    concept: "net.validation",
    slot: "vl-boundary",
    seconds: 90,
    make(rng) {
      const name = rng.pick(PEOPLE);
      const id = rng.int(2, 99);
      const [first, second] = rng.shuffle([
        ["points", String(rng.int(1, 90))],
        ["age", String(rng.int(13, 80))],
        ["visits", String(rng.int(1, 90))],
      ]) as [string, string][];
      const both = rng.int(0, 1) === 1;
      const right = `{'id': ${id}, 'name': '${name}'${both ? `, '${first[0]}': ${first[1]}` : ""}}`;
      return output(
        lines([
          "from fastapi import FastAPI",
          "from fastapi.testclient import TestClient",
          "from pydantic import BaseModel",
          "",
          "app = FastAPI()",
          `row = {"id": ${id}, "name": "${name}", "password_hash": "9f2c", "${second[0]}": ${second[1]}, "${first[0]}": ${first[1]}}`,
          "",
          "",
          "class Public(BaseModel):",
          "    id: int",
          "    name: str",
          ...(both ? [`    ${first[0]}: int`] : []),
          "",
          "",
          '@app.get("/me", response_model=Public)',
          "def me():",
          "    return row",
          "",
          "",
          'print(TestClient(app).get("/me").json())',
        ]),
        right,
        {
          explanation: `The handler returns the whole row, but only the fields of Public are sent, in the model's order: ${right}. The hash and the ${second[0]} stay inside.`,
          hints: ["Which model stands between the handler and the client?", "List that model's fields."],
        },
      );
    },
  }),
];

export const generators = generated(templates);

import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "net-async-ts",
  title: "Async TypeScript",
  dek: "A page has one thread, and it must not stand still while the network answers. Learn what a promise is and what await does with it, how to wait for several calls without adding up their times, and how to call an API with fetch so that every way it can go wrong, from a lost connection to a reply of the wrong shape, is caught where it happens.",
  minutes: 50,
  teaches: [
    {
      id: "ts.promises",
      title:
        "Promises: an object that stands for a value still to come, pending until it is fulfilled with a value or rejected with an error, once and for good; an async function always returns one and runs at once up to its first await, unlike a Python coroutine; await gives the value or throws the error, and lets everything else run meanwhile; code after an await always runs later than the line after the call, and promises that have settled go before timers; a promise that is never awaited loses its error, and one used without await is not the value, which TypeScript points out where the types differ",
    },
    {
      id: "ts.concurrency",
      title:
        "Several promises at once: awaiting each call before making the next adds up their times, while making them all and then awaiting takes as long as the slowest; Promise.all gives every value in the order asked, or throws the first error and leaves the others running; Promise.allSettled waits for all and says how each went; race takes the first to settle and any the first to work; map with an async function gives an array of promises, and forEach waits for none; and a list of hundreds is worked through by a few workers, so that only that many calls are open at once",
    },
    {
      id: "ts.fetch",
      title:
        "fetch and its errors: fetch(url, { method, headers, body }) gives a Response as soon as the status and headers have come, and rejects only when no reply came at all, so a 404 or a 500 must be asked about with response.ok; response.json() reads the body, once, and throws a SyntaxError when it is not JSON; its result is any, so its shape is checked before it is trusted; a request with no time limit may wait forever, which signal: AbortSignal.timeout(ms) ends; and a caller needs to know which of these happened, since only some are worth trying again",
    },
  ],
  requires: ["ts.types", "ts.narrowing", "net.http", "conc.event-loop"],
  revisits: ["ts.objects", "ts.generics", "conc.tasks", "conc.cancellation", "conc.semaphores", "net.dns"],
  links: [
    {
      type: "contrasts",
      from: "conc.event-loop",
      to: "ts.promises",
      note: "Calling a Python coroutine runs none of it until something awaits it or makes it a task; calling an async function in TypeScript runs it at once, as far as its first await.",
    },
    {
      type: "contrasts",
      from: "conc.tasks",
      to: "ts.concurrency",
      note: "A TaskGroup cancels the other tasks when one fails; Promise.all throws the error and leaves the others running, since a promise cannot be cancelled.",
    },
    {
      type: "applies",
      from: "net.http",
      to: "ts.fetch",
      note: "A fetch is one HTTP request, and response.status, response.headers and the body are the parts of the reply.",
    },
  ],
  tries: [
    {
      id: "na-try-order",
      fileName: "order.ts",
      code: 'const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));\n\nasync function brew(name: string, ms: number): Promise<string> {\n  console.log("start", name);\n  await wait(ms);\n  console.log("done", name);\n  return name;\n}\n\nconst order = brew("tea", 300);\nconsole.log(order);\nconsole.log("waiting");\nconsole.log(await order);\n',
    },
    {
      id: "na-try-several",
      fileName: "several.ts",
      code: 'const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));\n\nasync function priceOf(item: string): Promise<number> {\n  await wait(200);\n  if (item === "cloud") throw new Error(`no ${item} in stock`);\n  return item.length * 10;\n}\n\nconst items = ["kite", "reel", "string"];\n\nlet from = Date.now();\nconst slow: number[] = [];\nfor (const item of items) slow.push(await priceOf(item));\nconsole.log(slow, "one by one took", Math.round((Date.now() - from) / 100) * 100, "ms");\n\nfrom = Date.now();\nconst quick = await Promise.all(items.map((item) => priceOf(item)));\nconsole.log(quick, "all at once took", Math.round((Date.now() - from) / 100) * 100, "ms");\n',
    },
    {
      id: "na-try-fetch",
      fileName: "shop.ts",
      code: '// A stand-in for the network: a shop that answers three addresses.\nconst fetch = async (url: string): Promise<Response> => {\n  if (url.endsWith("/7")) return Response.json({ id: 7, name: "Dart" });\n  if (url.endsWith("/busy")) return new Response("<h1>Try later</h1>", { status: 503 });\n  if (url.endsWith("/odd")) return new Response("<h1>Welcome</h1>");\n  throw new TypeError("fetch failed");\n};\n\nasync function getKite(id: string): Promise<{ id: number; name: string }> {\n  const response = await fetch(`https://shop.example/kites/${id}`);\n  if (!response.ok) throw new Error(`status ${response.status}`);\n  return await response.json();\n}\n\nfor (const id of ["7", "busy", "odd", "nowhere"]) {\n  try {\n    console.log(id, await getKite(id));\n  } catch (error) {\n    console.log(id, String(error).slice(0, 40));\n  }\n}\n',
    },
  ],
});

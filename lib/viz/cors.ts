import type { Message } from "./sequence";

/**
 * A page of https://shop.example that calls an API: what the browser sends
 * and what it lets the page read, by where the API is, what the request is
 * and whether the API names the page's origin. The tests put the API's part
 * to a FastAPI server, with and without its CORS middleware.
 */
export const PAGE = "https://shop.example";
export const APIS = ["shop.example/api", "api.shop.example"] as const;
export type Api = (typeof APIS)[number];
export const KINDS = ["GET", "a form's POST", "a POST of JSON"] as const;
export type Kind = (typeof KINDS)[number];
export const SAYS = ["nothing", "Allow-Origin: the page"] as const;
export type Says = (typeof SAYS)[number];

export type Call = {
  messages: Message[];
  /** Whether the API was asked to do the work, and did. */
  done: boolean;
  /** Whether the page's own program is given the reply. */
  read: boolean;
};

export function callApi(api: Api, kind: Kind, says: Says): Call {
  const same = api === APIS[0];
  const allowed = says === SAYS[1];
  const method = kind === "GET" ? "GET" : "POST";
  const messages: Message[] = [
    {
      from: 0,
      to: 1,
      text: `fetch, ${method}`,
      note: same
        ? "The API has the page's own scheme, host and port, so it is the same origin and nothing more is asked."
        : "The API's host is another one, so this is another origin, even though both belong to the shop.",
    },
  ];
  if (!same && kind === KINDS[2]) {
    messages.push(
      {
        from: 1,
        to: 2,
        text: "OPTIONS, may I?",
        note: "No form could send JSON, so before it does anything the browser asks: a preflight, which names the origin, the method and the header.",
      },
      {
        from: 2,
        to: 1,
        text: allowed ? "200, Allow-Origin" : "405, no headers",
        note: allowed
          ? "The API names the page's origin, the method and the header, so the browser goes on."
          : "The API has never heard of preflights, and its reply names no origin.",
      },
    );
    if (!allowed) {
      messages.push({
        from: 1,
        to: 0,
        text: "TypeError",
        note: "The browser stops here. The POST was never sent, and the page learns only that the fetch failed.",
      });
      return { messages, done: false, read: false };
    }
  }
  messages.push(
    {
      from: 1,
      to: 2,
      text: same || kind === KINDS[2] ? method : `${method}, Origin`,
      note: same
        ? "The browser sends the request, with the site's cookies."
        : kind === KINDS[2]
          ? "Only now does the request itself go out."
          : "Any page has always been able to send a request like this, with a link, a picture or a form, so the browser sends it without asking.",
    },
    {
      from: 2,
      to: 1,
      text: !same && allowed ? "200, Allow-Origin" : "200",
      note:
        same || allowed
          ? "The API does the work and replies."
          : "The API does the work and replies. Nothing in the reply says that this page may read it.",
    },
  );
  const read = same || allowed;
  messages.push(
    read
      ? { from: 1, to: 0, text: "the reply", note: "The page's program gets the reply." }
      : {
          from: 1,
          to: 0,
          text: "TypeError",
          note: "The browser has the reply and keeps it from the page. The work was done all the same.",
        },
  );
  return { messages, done: true, read };
}

import type { Message } from "./sequence";

/**
 * One request to a shop's API, tried again when no reply comes: what each
 * method leaves behind when the first try, or its reply, is lost. The tests
 * send the same requests to a FastAPI server written as the lesson says.
 */
export const REQUESTS = ["GET", "PUT", "DELETE", "POST", "POST with a key"] as const;
export type Request = (typeof REQUESTS)[number];
export const LOST = ["nothing", "the request", "the reply"] as const;
export type Lost = (typeof LOST)[number];

export type Exchange = {
  /** The orders the shop holds before anything is sent. */
  before: string[];
  messages: (Message & { orders: string[] })[];
};

/** The request's first line, as it is sent each time. */
export const FIRST_LINE: Record<Request, string> = {
  GET: "GET /orders/7",
  PUT: "PUT /orders/7",
  DELETE: "DELETE /orders/7",
  POST: "POST /orders",
  "POST with a key": "POST /orders, key 5f3a",
};

type Shop = { orders: string[]; seen: Map<string, string> };

/** What the server does with a request that reaches it: what it says it did, its reply, and why. */
function serve(shop: Shop, request: Request): { does: string; reply: string; note: string } {
  const has = shop.orders.includes("7");
  switch (request) {
    case "GET":
      return { does: "reads order 7", reply: "200 OK", note: "Reading changes nothing, however often it is done." };
    case "PUT":
      if (!has) shop.orders.push("7");
      return has
        ? {
            does: "replaces 7 with the same",
            reply: "200 OK",
            note: "Order 7 is already as the request says, and still is.",
          }
        : {
            does: "makes order 7",
            reply: "201 Created",
            note: "The client chose the address, so there can be only one order 7.",
          };
    case "DELETE":
      shop.orders = shop.orders.filter((o) => o !== "7");
      return has
        ? { does: "deletes order 7", reply: "204 No Content", note: "The order is gone." }
        : {
            does: "finds no order 7",
            reply: "404 Not Found",
            note: "The reply differs, but what is on the server is the same as after one: no order 7.",
          };
    case "POST": {
      const id = String(8 + shop.orders.length);
      shop.orders.push(id);
      return {
        does: `makes order ${id}`,
        reply: `201 Created, ${id}`,
        note: "The server chooses the address and makes a new order each time it is asked.",
      };
    }
    case "POST with a key": {
      const saved = shop.seen.get("5f3a");
      if (saved)
        return {
          does: "has seen 5f3a",
          reply: saved,
          note: "It knows the key, so it makes nothing and sends the reply it saved the first time.",
        };
      const id = String(8 + shop.orders.length);
      shop.orders.push(id);
      shop.seen.set("5f3a", `201 Created, ${id}`);
      return {
        does: `makes order ${id}`,
        reply: `201 Created, ${id}`,
        note: "It makes the order and saves its reply under the key.",
      };
    }
  }
}

export function sendTwice(request: Request, lost: Lost): Exchange {
  const shop: Shop = { orders: request === "GET" || request === "DELETE" ? ["7"] : [], seen: new Map() };
  const before = [...shop.orders];
  const messages: Exchange["messages"] = [];
  const add = (m: Message) => messages.push({ ...m, orders: [...shop.orders] });
  const tries = lost === "nothing" ? 1 : 2;
  for (let n = 1; n <= tries; n++) {
    const again = n === 2;
    const gone = !again && lost === "the request";
    add({
      from: 0,
      to: 1,
      text: FIRST_LINE[request],
      lost: gone,
      note: gone
        ? "The request never arrives, and the client cannot know that."
        : again
          ? "The client sends exactly the same request again."
          : "The client sends its request.",
    });
    if (!gone) {
      const { does, reply, note } = serve(shop, request);
      add({ from: 1, to: 1, text: does, note });
      const replyGone = !again && lost === "the reply";
      add({
        from: 1,
        to: 0,
        text: reply,
        lost: replyGone,
        note: replyGone ? "The work is done, but the reply that says so is lost." : "The client has its reply.",
      });
      if (!replyGone) continue;
    }
    add({
      from: 0,
      to: 0,
      text: "no reply: timeout",
      note: "Was the request lost, or the reply? From here the two look the same, so all the client can do is try again.",
    });
  }
  return { before, messages };
}

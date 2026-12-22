import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "net-server",
  title: "REST APIs and a server",
  dek: "An API is a promise about addresses, methods and statuses. Learn the conventions that let a stranger guess yours, why a client that gets no reply must be able to ask again, and how to write a server in Python with FastAPI that turns each request into a function call and refuses, before your code runs, whatever does not have the right shape.",
  minutes: 60,
  teaches: [
    {
      id: "net.rest",
      title:
        "REST: each thing the API deals in is a resource with an address, named by nouns, a collection such as /orders and one member such as /orders/7; the method says what is done, GET reads, POST adds to a collection, PUT puts the whole thing at an address, PATCH changes part of it and DELETE removes it; the query filters, sorts and pages a collection; and the status says how it went, 200, 201 with a Location for a new thing, 204 for success with nothing to say, 400 or 422 for a request that makes no sense, 401 for who are you, 403 for not allowed, 404 for no such thing, 405 for a method the address does not take, 409 for a clash with what is there, 429 for too many and 5xx for the server's own failures",
    },
    {
      id: "net.idempotency",
      title:
        "Idempotency: a client that gets no reply cannot tell a lost request from a lost reply, so it must be free to ask again; a method is safe if it changes nothing, as GET, and idempotent if doing it twice leaves the server as doing it once does, as PUT and DELETE; POST is neither, so the client sends a key it made up with each new order and the server answers a key it has seen with the reply it saved; and to change something others may also be changing, the client sends the version it read, its ETag, in If-Match, and the server refuses with 412 if the version has moved on, which is compare-and-swap over HTTP",
    },
    {
      id: "net.server",
      title:
        "A web framework: it reads each request, finds the first route whose method and path fit, and calls that route's function, its handler, with the parts of the path in braces, the query's values and the body as arguments, each turned into the type written on it; what the handler returns becomes JSON with status 200 or the status the route names, and raising HTTPException gives any other; a dependency, a function named with Depends, does work many handlers share; an error nobody catches is a 500; what a handler keeps in memory is lost with the process and not shared with the next one; and a test client calls the server without a network",
    },
    {
      id: "net.validation",
      title:
        "Validation at the boundary: whatever a client sends may be anything, so its shape is described once, as a Pydantic model with types, defaults and limits, and checked before the handler runs; what does not fit is refused with 422 and a list of what is wrong where, and what fits arrives as an object whose fields can be trusted; text that writes a number becomes one, unless the model is strict, and fields nobody asked for are dropped unless forbidden; what the client must not choose, such as a price or an owner, is not in the model; and a response model keeps fields such as a password hash from leaving",
    },
  ],
  requires: ["net.http", "ts.fetch", "py.decorators", "py.type-hints"],
  revisits: [
    "py.dataclasses",
    "py.custom-exceptions",
    "py.json",
    "conc.atomics",
    "conc.races",
    "ts.narrowing",
    "ts.promises",
  ],
  links: [
    {
      type: "applies",
      from: "conc.atomics",
      to: "net.idempotency",
      note: "If-Match with an ETag is compare-and-swap: the write happens only if the value is still the one that was read, and otherwise the client reads again and retries.",
    },
    {
      type: "applies",
      from: "py.decorators",
      to: "net.server",
      note: "A route such as @app.get(path) is a decorator that takes an argument: it adds the function to the app's table of routes and gives it back unchanged.",
    },
    {
      type: "contrasts",
      from: "ts.types",
      to: "net.validation",
      note: "TypeScript's types are gone when a program runs; a Pydantic model is there at run time and checks each value as it comes in.",
    },
  ],
  tries: [
    {
      id: "ns-try-etag",
      fileName: "versions.py",
      code: 'from fastapi import FastAPI, Header, HTTPException, Response\nfrom fastapi.testclient import TestClient\n\napp = FastAPI()\npage = {"text": "hello", "version": 1}\n\n\n@app.get("/page")\ndef read_page(response: Response):\n    response.headers["ETag"] = f\'"{page["version"]}"\'\n    return {"text": page["text"]}\n\n\n@app.put("/page")\ndef write_page(text: str, if_match: str = Header()):\n    if if_match != f\'"{page["version"]}"\':\n        raise HTTPException(status_code=412, detail="someone else has changed it")\n    page["text"] = text\n    page["version"] += 1\n    return {"text": text}\n\n\nclient = TestClient(app)\nasha = client.get("/page").headers["ETag"]\nravi = client.get("/page").headers["ETag"]\nprint(asha, ravi)\nprint(client.put("/page?text=hello+from+Asha", headers={"If-Match": asha}).status_code)\nprint(client.put("/page?text=hello+from+Ravi", headers={"If-Match": ravi}).status_code)\nprint(client.get("/page").json())\n',
    },
    {
      id: "ns-try-server",
      fileName: "shop.py",
      code: 'from fastapi import FastAPI, HTTPException\nfrom fastapi.testclient import TestClient\n\napp = FastAPI()\nkites = {1: {"id": 1, "name": "Dart", "price": 250}, 2: {"id": 2, "name": "Delta", "price": 400}}\n\n\n@app.get("/kites")\ndef list_kites(under: int = 1000):\n    return [k for k in kites.values() if k["price"] < under]\n\n\n@app.get("/kites/{kite_id}")\ndef read_kite(kite_id: int):\n    if kite_id not in kites:\n        raise HTTPException(status_code=404, detail="no such kite")\n    return kites[kite_id]\n\n\nclient = TestClient(app)\nfor path in ["/kites?under=300", "/kites/2", "/kites/9", "/kites/two", "/reels"]:\n    reply = client.get(path)\n    print(reply.status_code, reply.text[:60])\n',
    },
    {
      id: "ns-try-model",
      fileName: "orders.py",
      code: 'from pydantic import BaseModel, Field, ValidationError\n\n\nclass NewOrder(BaseModel):\n    item: str = Field(min_length=1)\n    count: int = Field(default=1, ge=1, le=100)\n    note: str | None = None\n\n\nfor sent in [\n    {"item": "kite"},\n    {"item": "kite", "count": "3", "price": 1},\n    {"item": "", "count": 0},\n]:\n    try:\n        print(NewOrder(**sent))\n    except ValidationError as error:\n        for problem in error.errors():\n            print(problem["loc"], problem["msg"])\n',
    },
  ],
});

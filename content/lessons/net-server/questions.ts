import "server-only";
import { lines, reads, term, typedNumber, typedOutput, typedWord, writes } from "@/content/networking";

const RESOURCES = { concept: "net.rest", slot: "re-resources" };
const STATUSES = { concept: "net.rest", slot: "re-statuses" };
const TWICE = { concept: "net.idempotency", slot: "id-twice" };
const KEYS = { concept: "net.idempotency", slot: "id-keys" };
const ROUTES = { concept: "net.server", slot: "se-routes" };
const HANDLERS = { concept: "net.server", slot: "se-handlers" };
const MODELS = { concept: "net.validation", slot: "vl-models" };
const BOUNDARY = { concept: "net.validation", slot: "vl-boundary" };

const SERVER = [
  "from fastapi import FastAPI, HTTPException",
  "from fastapi.testclient import TestClient",
  "",
  "app = FastAPI()",
];

/** The questions written for REST APIs and a server, each served as written. */
export const questions = [
  // REST.
  term(
    { ...RESOURCES, id: "re-add", seconds: 30 },
    "In a REST API, which request adds a new kite to a shop, when the server is to choose its id?",
    "POST /kites",
    ["GET /kites/add", "PUT /kites/new", "POST /kites/7"],
    {
      explanation:
        "POST to the collection. The server picks the address of the new member and says it in Location. PUT needs an address the client already knows, and a GET must change nothing.",
      hints: ["The address of the new kite is not known yet.", "What is there to send it to, then?"],
    },
  ),
  term(
    { ...RESOURCES, id: "re-part", seconds: 25 },
    "Which method changes only the price of an order and leaves its other fields as they are?",
    "PATCH",
    ["PUT", "POST", "GET"],
    {
      explanation:
        "PATCH sends the fields that change. PUT sends the whole thing, so a field left out of it would be gone.",
      hints: ["PUT puts the whole thing there.", "It is the word for mending a hole."],
    },
  ),
  term(
    { ...RESOURCES, id: "re-empty", seconds: 35 },
    "`GET /kites?colour=pink` finds that the shop has no pink kites. What status should come back?",
    "200",
    ["404", "204", "400"],
    {
      accept: ["200 OK"],
      explanation:
        "200, with an empty list. The collection is there and the question was answered: none. 404 is for an address with nothing at it, such as `/kites/999`.",
      hints: ["Did the search work?", "Is it the address that is missing, or only matches?"],
    },
  ),
  term(
    { ...STATUSES, id: "re-forbidden", seconds: 35 },
    "Asha is signed in, and asks to delete Ravi's order. The server knows who Asha is and will not allow it. Which status?",
    "403",
    ["401", "409", "405"],
    {
      accept: ["403 Forbidden"],
      explanation:
        "403: I know who you are, and you may not. 401 would say that the server does not know who is asking, and that signing in would help.",
      hints: ["Would signing in again change anything?", "It is one of 401 and 403."],
    },
  ),
  term(
    { ...STATUSES, id: "re-clash", seconds: 35 },
    "Someone signs up with a name that another user already has. The request is well formed. Which status fits best?",
    "409",
    ["400", "404", "500"],
    {
      accept: ["409 Conflict"],
      explanation:
        "409, a conflict with what is already there. Nothing is wrong with the shape of the request, and the same one would have worked yesterday.",
      hints: ["What is wrong is not in the request alone.", "There is a status for a clash."],
    },
  ),
  typedWord(
    { ...RESOURCES, id: "re-nested", seconds: 70, difficulty: 0.25 },
    "Following the habits of REST, which path would you GET for all the comments on photo 12? The photos are at `/photos`.",
    "/photos/12/comments",
    {
      accept: ["GET /photos/12/comments", "photos/12/comments", "/photos/12/comments/"],
      explanation:
        "The photo is one member of a collection, and the comments are a collection that belongs to it, so its address comes first: `/photos/12/comments`.",
      hints: ["Begin with the address of photo 12.", "Then a noun, in the plural."],
    },
  ),
  typedNumber(
    { ...STATUSES, id: "re-delete-status", seconds: 60, difficulty: 0.25 },
    "A DELETE has worked, and the server has nothing at all to put in the body. Which status says exactly that?",
    204,
    {
      check: "__import__('http').HTTPStatus.NO_CONTENT.value",
      explanation: "204 No Content: it worked, and there is no body, so a client should not try to read one as JSON.",
      hints: ["It begins with a 2, since it worked.", "Its name is No Content."],
    },
  ),
  writes(
    { ...STATUSES, id: "re-choose", difficulty: 0.5 },
    "Write `status_for(method, path, user, orders)`, which decides the status of a request without doing it. `orders` maps an order's id, as text, to the name of its owner, and `user` is who is asking, or `None`. The API has `/orders`, which takes GET and POST, and `/orders/<id>`, which takes GET and DELETE. Decide in this order: 404 for a path that is neither of these; 405 for a method the path does not take; 401 when nobody is signed in; for one order, 404 when it does not exist and 403 when it belongs to someone else; and otherwise 201 for a POST, 204 for a DELETE and 200 for a GET.",
    {
      fileName: "statuses.py",
      starterCode: `def status_for(method, path, user, orders):
    """Return the status code that the request should get."""
    if user is None:
        return 401
    return 200
`,
      tests: `ORDERS = {"7": "asha", "8": "ravi"}


def test_what_works():
    expect_equal(status_for("GET", "/orders", "asha", ORDERS), 200)
    expect_equal(status_for("POST", "/orders", "asha", ORDERS), 201)
    expect_equal(status_for("GET", "/orders/7", "asha", ORDERS), 200)
    expect_equal(status_for("DELETE", "/orders/8", "ravi", ORDERS), 204)


def test_no_such_address():
    expect_equal(status_for("GET", "/kites", "asha", ORDERS), 404)
    expect_equal(status_for("GET", "/orders/7/items", "asha", ORDERS), 404)
    expect_equal(status_for("GET", "/", None, ORDERS), 404)


def test_a_method_the_address_does_not_take():
    expect_equal(status_for("DELETE", "/orders", "asha", ORDERS), 405)
    expect_equal(status_for("POST", "/orders/7", "asha", ORDERS), 405)
    expect_equal(status_for("PUT", "/orders/7", None, ORDERS), 405)


def test_nobody_signed_in():
    expect_equal(status_for("GET", "/orders", None, ORDERS), 401)
    expect_equal(status_for("GET", "/orders/99", None, ORDERS), 401)


def test_orders_that_are_missing_or_not_yours():
    expect_equal(status_for("GET", "/orders/99", "asha", ORDERS), 404)
    expect_equal(status_for("DELETE", "/orders/8", "asha", ORDERS), 403)
`,
      solution: `ALLOWED = {"collection": {"GET", "POST"}, "member": {"GET", "DELETE"}}


def status_for(method, path, user, orders):
    """Return the status code that the request should get."""
    parts = path.strip("/").split("/")
    if parts[0] != "orders" or len(parts) > 2:
        return 404
    kind = "collection" if len(parts) == 1 else "member"
    if method not in ALLOWED[kind]:
        return 405
    if user is None:
        return 401
    if kind == "member":
        if parts[1] not in orders:
            return 404
        if orders[parts[1]] != user:
            return 403
    return {"POST": 201, "DELETE": 204}.get(method, 200)
`,
      hints: [
        "Split the path at its slashes and look at how many parts there are.",
        "Take the checks one at a time in the order given, returning as soon as one fails.",
        "Whether an order exists comes after whether anyone is signed in, so a stranger learns nothing.",
      ],
    },
  ),

  // Idempotency.
  term(
    { ...TWICE, id: "id-lost", seconds: 40 },
    "A client sent a POST and got no reply at all. What does it know about the order?",
    "nothing",
    ["it was made", "it was not made", "it was made twice"],
    {
      accept: ["it cannot tell", "nothing at all"],
      explanation:
        "The request may have been lost before it arrived, or the reply on its way back. From the client's side the two look the same, which is why the server must cope with being asked again.",
      hints: ["Two different messages could have been lost.", "Can the client tell which?"],
    },
  ),
  term(
    { ...TWICE, id: "id-delete-again", seconds: 40 },
    "The first `DELETE /orders/7` gets 204 and a second gets 404. Is DELETE idempotent all the same?",
    "yes",
    ["no", "only with a key", "only if both get 204"],
    {
      accept: ["yes, it is"],
      explanation:
        "Idempotent is about what is left on the server, not about the reply. After one DELETE or after five, there is no order 7.",
      hints: ["What is on the server after the first, and after the second?", "The word says nothing of the status."],
    },
  ),
  term(
    { ...TWICE, id: "id-not", seconds: 25 },
    "Which of these is not idempotent: GET, PUT, DELETE or POST?",
    "POST",
    ["GET", "PUT", "DELETE"],
    {
      explanation:
        "Two POSTs to `/orders` make two orders. The others name the thing by its address, so the second finds the work done.",
      hints: ["Which of them makes something new each time?", "Three of them say which thing they mean."],
    },
  ),
  term(
    { ...KEYS, id: "id-key-who", seconds: 45 },
    "Who makes up the `Idempotency-Key` of an order, and when is it a new one?",
    "client, per order",
    ["server, per order", "client, per try", "server, per try"],
    {
      accept: ["the client, for each order", "the client, per order", "the client", "client"],
      explanation:
        "The client, once for each order, before the first try. If the server made it up, it would be lost with the reply, and if each try had its own, the server could not tell that they are the same order.",
      hints: ["The key has to survive a lost reply.", "Two tries at one order must look like one order."],
    },
  ),
  term(
    { ...KEYS, id: "id-moved-on", seconds: 40 },
    'A client sends `If-Match: "4"`, and the page is now at version 5. What does the server do?',
    "refuses with 412",
    ["writes it as version 6", "writes over version 5", "sends back version 4"],
    {
      accept: ["it refuses with 412", "412", "answers 412", "refuses"],
      explanation:
        "412 Precondition Failed, and nothing is changed: the client's edit was made on a version that is no longer there. It reads version 5, makes its change again and tries once more.",
      hints: ["The client said which version it was changing.", "It is compare-and-swap, and the comparison fails."],
    },
  ),
  typedWord(
    { ...KEYS, id: "id-like-cas", seconds: 60, difficulty: 0.25 },
    "An update with `If-Match` succeeds only if the thing is still what the client read. What is the same operation called when a processor does it to a word of memory?",
    "compare-and-swap",
    {
      accept: ["compare and swap", "CAS", "compare-and-swap (CAS)", "compare and exchange", "compare-and-exchange"],
      explanation:
        "Compare-and-swap. Both compare with the value that was read, write only if it is unchanged, and leave the caller to read again and retry if it is not. Neither holds a lock while the caller thinks.",
      hints: ["It has two steps that nothing can come between.", "The first compares."],
    },
  ),
  typedOutput(
    { ...KEYS, id: "id-replay", seconds: 100 },
    lines([
      "replies = {}",
      "orders = []",
      "",
      "",
      "def post_order(item, key):",
      "    if key in replies:",
      "        return replies[key]",
      "    orders.append(item)",
      "    replies[key] = len(orders)",
      "    return replies[key]",
      "",
      "",
      'print(post_order("kite", "k1"), post_order("kite", "k2"), post_order("kite", "k1"), len(orders))',
    ]),
    "1 2 1 2",
    {
      explanation:
        "k1 makes order 1 and k2 order 2, although both are for a kite, since they are two orders. The second k1 is another try at the first, so it gets the saved 1 and adds nothing.",
      hints: [
        "Which of the three calls have a key not seen before?",
        "What does the third give, and does it add an order?",
      ],
    },
  ),
  writes(
    { ...KEYS, id: "id-payments", difficulty: 1 },
    'Write the class `Payments`. `pay(key, account, amount)` returns a pair, a status and a body. The first time it meets `key` it takes the amount from the account\'s balance and returns `(201, {"left": balance})`, or, if the balance is too small, changes nothing and returns `(402, {"left": balance})`. The same key with the same account and amount returns what it returned the first time and changes nothing, whatever has happened since. The same key with another account or amount is a mistake: return `(422, {"detail": "key used before"})`. `Payments(balances)` is given a dict, which it changes.',
    {
      fileName: "payments.py",
      starterCode: `class Payments:
    def __init__(self, balances):
        self.balances = balances

    def pay(self, key, account, amount):
        """Take the amount once for each key, and return a status and a body."""
        self.balances[account] -= amount
        return 201, {"left": self.balances[account]}
`,
      tests: `def test_a_payment():
    balances = {"asha": 100}
    expect_equal(Payments(balances).pay("k1", "asha", 30), (201, {"left": 70}))
    expect_equal(balances, {"asha": 70})


def test_a_second_try_takes_nothing():
    balances = {"asha": 100}
    p = Payments(balances)
    first = p.pay("k1", "asha", 30)
    p.pay("k2", "asha", 50)
    expect_equal(p.pay("k1", "asha", 30), first)
    expect_equal(balances, {"asha": 20})


def test_too_little_money():
    balances = {"asha": 10}
    p = Payments(balances)
    expect_equal(p.pay("k1", "asha", 30), (402, {"left": 10}))
    expect_equal(balances, {"asha": 10})
    expect_equal(p.pay("k2", "asha", 10), (201, {"left": 0}))


def test_a_refusal_is_remembered_too():
    balances = {"asha": 10}
    p = Payments(balances)
    p.pay("k1", "asha", 30)
    balances["asha"] = 100
    expect_equal(p.pay("k1", "asha", 30), (402, {"left": 10}))
    expect_equal(balances, {"asha": 100})


def test_the_same_key_for_something_else():
    balances = {"asha": 100, "ravi": 100}
    p = Payments(balances)
    p.pay("k1", "asha", 30)
    expect_equal(p.pay("k1", "asha", 40), (422, {"detail": "key used before"}))
    expect_equal(p.pay("k1", "ravi", 30), (422, {"detail": "key used before"}))
    expect_equal(balances, {"asha": 70, "ravi": 100})
`,
      solution: `class Payments:
    def __init__(self, balances):
        self.balances = balances
        self.seen = {}

    def pay(self, key, account, amount):
        """Take the amount once for each key, and return a status and a body."""
        asked = (account, amount)
        if key in self.seen:
            before, reply = self.seen[key]
            return reply if before == asked else (422, {"detail": "key used before"})
        if self.balances[account] < amount:
            reply = (402, {"left": self.balances[account]})
        else:
            self.balances[account] -= amount
            reply = (201, {"left": self.balances[account]})
        self.seen[key] = (asked, reply)
        return reply
`,
      hints: [
        "Keep a dict from each key to the reply it was given.",
        "Save what was asked beside the reply, so that a key used for something else can be told apart.",
        "A refusal is a reply too, and is saved like the rest.",
      ],
    },
  ),

  // The server.
  term(
    { ...ROUTES, id: "se-query", seconds: 40 },
    '`@app.get("/kites")` stands above `def list_kites(colour: str)`. Where does FastAPI take `colour` from?',
    "the query",
    ["the path", "the body", "a header"],
    {
      accept: ["query", "the query string", "the URL's query"],
      explanation:
        "The path has no `{colour}`, and str is not a model, so it is read from the query, as in `/kites?colour=red`. Without a default it must be there, or the reply is 422.",
      hints: ["Is there a name in braces in the path?", "A body needs a model."],
    },
  ),
  term(
    { ...ROUTES, id: "se-bad-int", seconds: 40 },
    '`@app.get("/kites/{kite_id}")` stands above `def read_kite(kite_id: int)`. What does a request for `/kites/red` get?',
    "422",
    ["404", "500", "200"],
    {
      accept: ["a 422", "status 422"],
      explanation:
        "The path fits the route, but red is not a whole number, so FastAPI answers 422 and the function is never called.",
      hints: ["Does the path fit the route?", "Who turns the text into an int, and when?"],
    },
  ),
  reads(
    { ...ROUTES, id: "se-first-route", seconds: 60 },
    lines([
      ...SERVER,
      "",
      "",
      '@app.get("/users/{name}")',
      "def user(name: str):",
      '    return f"user {name}"',
      "",
      "",
      '@app.get("/users/me")',
      "def me():",
      '    return "it is you"',
      "",
      "",
      "client = TestClient(app)",
      'print(client.get("/users/me").json(), client.get("/users").status_code)',
    ]),
    "user me 404",
    ["it is you 404", "user me 200", "it is you 422"],
    {
      explanation:
        "Routes are tried in the order they were added, and `/users/{name}` fits `/users/me`, so me never gets a look. Nothing fits `/users`, so that is a 404.",
      hints: ["Which route is tried first?", "Does either path fit /users alone?"],
    },
  ),
  term(
    { ...HANDLERS, id: "se-uncaught", seconds: 35 },
    "A handler divides by zero, and nothing catches the error. What does the client see?",
    "500",
    ["no reply at all", "422", "200 with an error in it"],
    {
      accept: ["a 500", "status 500", "500 Internal Server Error"],
      explanation:
        "500 Internal Server Error, with no details, since those would tell a stranger about your code. The traceback goes to the server's log, and the server goes on.",
      hints: ["Whose fault is it, the client's or the server's?", "The server itself does not stop."],
    },
  ),
  term(
    { ...HANDLERS, id: "se-memory", seconds: 45 },
    "A server keeps its orders in a dict, and runs as four processes. A client adds an order and then reads it. How often is it found, about?",
    "one time in four",
    ["every time", "never", "every other time"],
    {
      accept: ["a quarter of the time", "1 in 4", "25%", "a quarter", "one in four"],
      explanation:
        "Each process has a dict of its own, and the read may go to any of the four. Only the one that took the POST has the order. What must be shared goes in a database.",
      hints: ["Do processes share their memory?", "To which of the four does the second request go?"],
    },
  ),
  typedOutput(
    { ...HANDLERS, id: "se-depends", seconds: 110 },
    lines([
      "from fastapi import Depends, FastAPI",
      "from fastapi.testclient import TestClient",
      "",
      "app = FastAPI()",
      "",
      "",
      "def span(page: int = 1, size: int = 3):",
      "    return slice((page - 1) * size, page * size)",
      "",
      "",
      '@app.get("/letters")',
      "def letters(part: slice = Depends(span)):",
      '    return "abcdefgh"[part]',
      "",
      "",
      "client = TestClient(app)",
      'for query in ["", "?page=2", "?page=2&size=4"]:',
      '    print(client.get("/letters" + query).json())',
    ]),
    "abc\ndef\nefgh",
    {
      explanation:
        "span takes page and size from the query, or its defaults, and what it gives is passed on as part. Page 1 of three is 0 to 3, page 2 is 3 to 6, and page 2 of four is 4 to 8.",
      hints: ["Who calls span, and with what?", "Work out the slice for each query."],
    },
  ),
  writes(
    { ...ROUTES, id: "se-todo", difficulty: 0.5 },
    'Write a server for a list of tasks: a FastAPI app named `app`. `POST /tasks?title=...` adds a task and answers 201 with `{"id": 1, "title": ..., "done": false}`, with ids that count up from 1. `GET /tasks` gives the list, in the order added; with `?done=true` or `?done=false` it gives only those. `PUT /tasks/<id>/done` marks one done and gives it. `DELETE /tasks/<id>` removes one and answers 204; an id is never used again. A task that does not exist is a 404.',
    {
      fileName: "tasks.py",
      starterCode: `from fastapi import FastAPI, HTTPException

app = FastAPI()
tasks = {}


@app.get("/tasks")
def list_tasks():
    return list(tasks.values())
`,
      tests: `from fastapi.testclient import TestClient

client = TestClient(app)


def test_the_whole_life_of_the_list():
    expect_equal(client.get("/tasks").json(), [])
    made = client.post("/tasks", params={"title": "fold"})
    expect_equal((made.status_code, made.json()), (201, {"id": 1, "title": "fold", "done": False}))
    expect_equal(client.post("/tasks", params={"title": "glue"}).json()["id"], 2)

    done = client.put("/tasks/2/done")
    expect_equal((done.status_code, done.json()), (200, {"id": 2, "title": "glue", "done": True}))
    expect_equal([t["id"] for t in client.get("/tasks").json()], [1, 2])
    expect_equal([t["id"] for t in client.get("/tasks?done=true").json()], [2])
    expect_equal([t["id"] for t in client.get("/tasks?done=false").json()], [1])

    gone = client.delete("/tasks/2")
    expect_equal((gone.status_code, gone.text), (204, ""))
    expect_equal([t["id"] for t in client.get("/tasks").json()], [1])
    expect_equal(client.post("/tasks", params={"title": "fly"}).json()["id"], 3)


def test_tasks_that_do_not_exist():
    expect_equal(client.put("/tasks/99/done").status_code, 404)
    expect_equal(client.delete("/tasks/99").status_code, 404)


def test_requests_that_make_no_sense():
    expect_equal(client.post("/tasks").status_code, 422)
    expect_equal(client.delete("/tasks/first").status_code, 422)
`,
      solution: `from itertools import count

from fastapi import FastAPI, HTTPException

app = FastAPI()
tasks = {}
ids = count(1)


def find(task_id):
    if task_id not in tasks:
        raise HTTPException(status_code=404, detail="no such task")
    return tasks[task_id]


@app.get("/tasks")
def list_tasks(done: bool | None = None):
    return [t for t in tasks.values() if done is None or t["done"] == done]


@app.post("/tasks", status_code=201)
def add_task(title: str):
    task = {"id": next(ids), "title": title, "done": False}
    tasks[task["id"]] = task
    return task


@app.put("/tasks/{task_id}/done")
def finish_task(task_id: int):
    task = find(task_id)
    task["done"] = True
    return task


@app.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: int):
    find(task_id)
    del tasks[task_id]
`,
      hints: [
        "The route names the status of a reply that worked: status_code=201 beside the path.",
        "done: bool | None = None is read from the query, and tells no question from the question false.",
        "The number of tasks is no good for an id once one has been deleted. Keep a counter that only goes up.",
      ],
    },
  ),

  term(
    { ...HANDLERS, id: "se-test-client", seconds: 35 },
    'A test calls `TestClient(app).get("/kites")`. How many bytes does it send over the network?',
    "none",
    ["a few hundred", "the size of the reply", "twice the size of the request"],
    {
      accept: ["0", "no bytes", "zero", "nothing"],
      explanation:
        "The test client hands the request to the app inside the same process. No port is opened, so the tests are quick and many can run at once.",
      hints: ["Is there a server running anywhere?", "Client and app are in one program."],
    },
  ),

  // Validation.
  term(
    { ...MODELS, id: "vl-when", seconds: 40 },
    "The body of a request does not fit the handler's model. How much of the handler runs?",
    "none of it",
    ["all of it", "up to the first use of the body", "only its last line"],
    {
      accept: ["none", "nothing", "0", "not a line"],
      explanation:
        "FastAPI checks the body before it calls the function, and answers 422 itself, with a list of what is wrong and where.",
      hints: ["The function needs an object to be called with.", "Who builds that object?"],
    },
  ),
  term(
    { ...MODELS, id: "vl-extra", seconds: 40 },
    '`class NewOrder(BaseModel)` has the one field `item: str`. What becomes of the price in `{"item": "kite", "price": 1}`?',
    "it is dropped",
    ["it is kept", "it raises an error", "it becomes None"],
    {
      accept: ["dropped", "it is ignored", "ignored"],
      explanation:
        'Fields that the model does not name are dropped without a word, unless its config says extra="forbid", which makes them an error.',
      hints: ["The object has only the fields of its class.", "Nothing has been said about forbidding extras."],
    },
  ),
  term(
    { ...BOUNDARY, id: "vl-hash", seconds: 45 },
    "A route returns a user's whole row, password hash and all. Which argument of `@app.get` keeps the hash from being sent?",
    "response_model",
    ["status_code", "extra", "Depends"],
    {
      accept: ["response_model="],
      explanation:
        "`response_model=PublicUser` sends only the fields that the model has. A column added to the table later stays inside as well.",
      hints: ["It is about what goes out, not what comes in.", "It names a model."],
    },
  ),
  term(
    { ...BOUNDARY, id: "vl-page-check", seconds: 45 },
    "The page's own form already refuses a count below 1. Why must the server check it as well?",
    "it can be skipped",
    ["browsers disagree on numbers", "the form checks too late", "TypeScript erases the count"],
    {
      accept: [
        "anyone can skip the page",
        "the page can be skipped",
        "requests need not come from the page",
        "anyone can send a request",
      ],
      explanation:
        "A request need not come from your page: a few lines of Python can send any body at all. The check in the form is there to help the user, and the one on the server to protect the data.",
      hints: ["What else can send an HTTP request?", "Who controls what runs in the browser?"],
    },
  ),
  typedWord(
    { ...MODELS, id: "vl-where", seconds: 90, difficulty: 0.25 },
    "What does this program put in `where`?",
    "price",
    {
      code: lines([
        "from pydantic import BaseModel, Field, ValidationError",
        "",
        "",
        "class Line(BaseModel):",
        "    name: str",
        "    price: float = Field(ge=0)",
        "",
        "",
        "class Bill(BaseModel):",
        "    lines: list[Line]",
        "",
        "",
        "try:",
        '    Bill(lines=[{"name": "kite", "price": "2.5"}, {"name": "reel", "price": -1}])',
        "except ValidationError as error:",
        '    *path, where = error.errors()[0]["loc"]',
      ]),
      run: { value: "where" },
      explanation:
        'A model may hold others, and each is checked. The text "2.5" writes a number, but -1 is below 0. The place reported is lines, 1, price: the price of the second line.',
      hints: ["Each item of the list is checked as a Line.", "Which value of which line does not fit?"],
    },
  ),
  reads(
    { ...MODELS, id: "vl-convert", seconds: 55 },
    lines([
      "from pydantic import BaseModel",
      "",
      "",
      "class Order(BaseModel):",
      "    item: str",
      "    count: int = 1",
      "",
      "",
      'order = Order(item="kite", count="12")',
      'print(order.count + 1, Order(item="reel").count)',
    ]),
    "13 1",
    ["121 1", "TypeError", "13 None"],
    {
      explanation:
        'The text "12" writes a whole number, so Pydantic makes it the int 12, and adding works. The second order leaves its count out and gets the default.',
      hints: ["What type does the model say count has?", "What does a field with a default do when it is left out?"],
    },
  ),
  typedNumber({ ...MODELS, id: "vl-problems", seconds: 90 }, "How many problems does this program find?", 3, {
    code: lines([
      "from pydantic import BaseModel, Field, ValidationError",
      "",
      "",
      "class Kite(BaseModel):",
      "    name: str = Field(min_length=2)",
      "    price: int = Field(gt=0)",
      "    colour: str",
      "    metres: float = 30",
      "",
      "",
      "try:",
      '    Kite(name="K", price=0, metres="12.5")',
      "except ValidationError as error:",
      "    problems = error.error_count()",
    ]),
    run: { value: "problems" },
    explanation:
      "The name is too short, the price is not above 0 and the colour is missing. The metres are text that writes a number, so they are fine. All the problems are found at once, not only the first.",
    hints: [
      "Check each field in turn; it does not stop at the first problem.",
      "Which field is missing with no default?",
    ],
  }),
  writes(
    { ...BOUNDARY, id: "vl-sign-up", difficulty: 0.5 },
    "Write the two models of a sign-up. `NewUser` has a `name` of 3 to 20 characters, an `age` that is a whole number of at least 13, and `tags`, a list of texts that may be left out and is then empty; any other field is refused. `PublicUser` has an `id`, the `name` and the `tags`, and nothing else. Then write `POST /users` on `app`: it answers 201 with the public user, saves the whole user in `users` under its id, counting from 1, and answers 409 if the name is taken.",
    {
      fileName: "signup.py",
      starterCode: `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI()
users = {}


@app.post("/users")
def sign_up(user: dict):
    users[len(users) + 1] = user
    return user
`,
      tests: `from fastapi.testclient import TestClient

client = TestClient(app)


def test_signing_up():
    made = client.post("/users", json={"name": "asha", "age": 21, "tags": ["kites"]})
    expect_equal((made.status_code, made.json()), (201, {"id": 1, "name": "asha", "tags": ["kites"]}))
    made = client.post("/users", json={"name": "ravi", "age": "13"})
    expect_equal((made.status_code, made.json()), (201, {"id": 2, "name": "ravi", "tags": []}))
    expect_equal(sorted(users), [1, 2])


def test_a_name_that_is_taken():
    client.post("/users", json={"name": "mina", "age": 30})
    before = len(users)
    expect_equal(client.post("/users", json={"name": "mina", "age": 40}).status_code, 409)
    expect_equal(len(users), before)


def test_what_does_not_fit():
    for body in [
        {"name": "al", "age": 20},
        {"name": "a" * 21, "age": 20},
        {"name": "lata", "age": 12},
        {"name": "lata", "age": 20.5},
        {"name": "lata"},
        {"name": "lata", "age": 20, "tags": "kites"},
        {"name": "lata", "age": 20, "is_admin": True},
    ]:
        expect_equal(client.post("/users", json=body).status_code, 422, str(body))


def test_the_edges_that_do_fit():
    for name, age in [("dev", 13), ("o" * 20, 99)]:
        expect_equal(client.post("/users", json={"name": name, "age": age}).status_code, 201, name)
`,
      solution: `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI()
users = {}


class NewUser(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=3, max_length=20)
    age: int = Field(ge=13)
    tags: list[str] = []


class PublicUser(BaseModel):
    id: int
    name: str
    tags: list[str]


@app.post("/users", status_code=201, response_model=PublicUser)
def sign_up(user: NewUser):
    if any(user.name == other["name"] for other in users.values()):
        raise HTTPException(status_code=409, detail="that name is taken")
    row = {"id": len(users) + 1, **user.model_dump()}
    users[row["id"]] = row
    return row
`,
      hints: [
        "Field takes min_length and max_length for text, and ge and le for numbers.",
        'ConfigDict(extra="forbid"), as model_config in the class, refuses fields it does not name.',
        "Name the public model as the route's response_model, and the age stays inside.",
      ],
    },
  ),
];

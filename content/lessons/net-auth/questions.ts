import "server-only";
import { lines, reads, term, typedNumber, typedOutput, typedWord, writes } from "@/content/networking";

const PASSWORDS = { concept: "net.sessions", slot: "pa-passwords" };
const SESSIONS = { concept: "net.sessions", slot: "pa-sessions" };
const SIGNED = { concept: "net.tokens", slot: "tk-signed" };
const KEYS = { concept: "net.tokens", slot: "tk-keys" };
const ORIGINS = { concept: "net.cors", slot: "or-origins" };
const FORGED = { concept: "net.cors", slot: "or-forged" };
const FLOW = { concept: "net.oauth", slot: "oa-flow" };

/** The questions written for authentication, each served as written. */
export const questions = [
  // Passwords and sessions.
  term(
    { ...PASSWORDS, id: "pa-same", seconds: 35 },
    "Two users have the same password, and their stored hashes differ. What makes them differ?",
    "the salt",
    ["the user's name", "the time of sign-up", "a secret key"],
    {
      accept: ["salt", "a salt", "a random salt", "their salts"],
      explanation:
        "Each password is hashed with a random salt of its own, kept beside the hash. So equal passwords do not show, and no table worked out beforehand fits.",
      hints: ["Something random is mixed in.", "It is stored next to the hash, in the open."],
    },
  ),
  term(
    { ...PASSWORDS, id: "pa-slow", seconds: 35 },
    "Why is Argon2id a better hash for passwords than SHA-256?",
    "it is slow",
    ["it is shorter", "it can be reversed", "it needs no salt"],
    {
      accept: ["it is slower", "it's slow", "slower", "slow", "it is slow on purpose"],
      explanation:
        "A sign-in needs one hash and a thief needs billions. A tenth of a second is nothing to the first and centuries to the second. SHA-256 is built to be fast.",
      hints: [
        "Compare the number of hashes a sign-in needs with the number a thief needs.",
        "It costs time and memory.",
      ],
    },
  ),
  term(
    { ...SESSIONS, id: "pa-httponly", seconds: 35 },
    "Which word on a cookie keeps an injected script from reading it?",
    "HttpOnly",
    ["Secure", "SameSite", "Max-Age"],
    {
      explanation:
        "HttpOnly leaves it out of `document.cookie`: the browser still sends it, and no script sees it. Secure is about TLS, and SameSite about requests from other sites.",
      hints: ["Scripts are not HTTP.", "Secure is about how it travels."],
    },
  ),
  term(
    { ...SESSIONS, id: "pa-sign-out", seconds: 40 },
    "A person signs out, but someone has copied their session cookie. What has to be deleted for the copy to stop working?",
    "the server's row",
    ["the browser's cookie", "the password's hash", "the browser's history"],
    {
      accept: ["the session", "the session on the server", "the row on the server", "the session's row"],
      explanation:
        "The id is only a key to a row on the server. Clearing the browser's cookie leaves the copy as good as before; with the row gone, no copy is worth anything.",
      hints: ["Where does the cookie's meaning live?", "The thief's copy is not in the person's browser."],
    },
  ),
  typedNumber(
    { ...PASSWORDS, id: "pa-guesses", seconds: 100 },
    "A thief has a stolen table of 500 users, each with a salt of its own, and a list of 1,000 common passwords. One hash takes 0.1 seconds. How many hours does it take to try the whole list on every user?",
    13.9,
    {
      check: "round(500 * 1000 * 0.1 / 3600, 1)",
      explanation:
        "The salts force a new hash for every user and every password: 500 × 1000 × 0.1 = 50,000 seconds, which is 13.9 hours. Without salts the 1,000 hashes would be worked out once, in 100 seconds, for everyone.",
      hints: [
        "Can one hash be used for two users?",
        "Find the seconds first, then divide by 3600. One decimal place is enough.",
      ],
    },
  ),
  typedOutput(
    { ...SESSIONS, id: "pa-status-order", seconds: 110 },
    lines([
      "from fastapi import Cookie, Depends, FastAPI, HTTPException",
      "from fastapi.testclient import TestClient",
      "",
      "app = FastAPI()",
      'sessions = {"s1": "asha", "s2": "ravi"}',
      'owners = {1: "asha", 2: "ravi"}',
      "",
      "",
      "def user(session: str | None = Cookie(default=None)):",
      "    if session not in sessions:",
      "        raise HTTPException(status_code=401)",
      "    return sessions[session]",
      "",
      "",
      '@app.delete("/notes/{note}", status_code=204)',
      "def delete(note: int, who: str = Depends(user)):",
      "    if owners.get(note) != who:",
      "        raise HTTPException(status_code=403)",
      "",
      "",
      'for session, note in [("s1", 1), ("s1", 2), ("s3", 1)]:',
      '    client = TestClient(app, cookies={"session": session})',
      '    print(client.delete(f"/notes/{note}").status_code)',
    ]),
    "204\n403\n401",
    {
      explanation:
        "Asha may delete note 1. Note 2 is Ravi's, so the server knows who is asking and refuses: 403. Nobody has a session s3, so the dependency raises 401 before the handler runs.",
      hints: ["Who does each session belong to, if anyone?", "The dependency runs first."],
    },
  ),
  writes(
    { ...SESSIONS, id: "pa-sessions-store", difficulty: 0.5 },
    "Write the class `Sessions`. `Sessions(clock, lifetime)` is given a function that returns the time in seconds, and how long a session lasts after it was last used. `start(user)` makes a session and returns its id, a new random text of at least 32 characters each time. `user(id)` returns the user of a session, which counts as using it, or `None` if there is none or `lifetime` seconds or more have passed since it was last used. `end(id)` ends one session, if it is there, and `end_all(user)` every session of a user.",
    {
      fileName: "sessions.py",
      starterCode: `import secrets


class Sessions:
    def __init__(self, clock, lifetime):
        self.clock = clock
        self.lifetime = lifetime
        self.rows = {}

    def start(self, user):
        session = str(len(self.rows) + 1)
        self.rows[session] = user
        return session

    def user(self, session):
        return self.rows.get(session)
`,
      tests: `now = 0


def store(lifetime=100):
    global now
    now = 0
    return Sessions(lambda: now, lifetime)


def test_ids_are_long_and_never_the_same():
    s = store()
    ids = [s.start("asha") for _ in range(20)]
    expect_equal(len(set(ids)), 20)
    expect_equal(min(len(i) for i in ids) >= 32, True)


def test_each_id_has_its_user():
    s = store()
    a, r = s.start("asha"), s.start("ravi")
    expect_equal([s.user(a), s.user(r), s.user("guess"), s.user(None)], ["asha", "ravi", None, None])


def test_an_unused_session_runs_out():
    global now
    s = store()
    a, r = s.start("asha"), s.start("ravi")
    now = 99
    expect_equal(s.user(a), "asha")
    now = 100
    expect_equal([s.user(a), s.user(r)], ["asha", None])
    now = 199
    expect_equal(s.user(a), "asha")
    now = 299
    expect_equal(s.user(a), None)
    now = 299
    expect_equal(s.user(r), None)


def test_ending_one():
    s = store()
    a, b = s.start("asha"), s.start("asha")
    s.end(a)
    s.end("no such session")
    expect_equal([s.user(a), s.user(b)], [None, "asha"])


def test_ending_all_of_a_user():
    s = store()
    a, r, b = s.start("asha"), s.start("ravi"), s.start("asha")
    s.end_all("asha")
    expect_equal([s.user(a), s.user(r), s.user(b)], [None, "ravi", None])
`,
      solution: `import secrets


class Sessions:
    def __init__(self, clock, lifetime):
        self.clock = clock
        self.lifetime = lifetime
        self.rows = {}

    def start(self, user):
        session = secrets.token_hex(24)
        self.rows[session] = (user, self.clock())
        return session

    def user(self, session):
        if session not in self.rows:
            return None
        user, used = self.rows[session]
        if self.clock() - used >= self.lifetime:
            del self.rows[session]
            return None
        self.rows[session] = (user, self.clock())
        return user

    def end(self, session):
        self.rows.pop(session, None)

    def end_all(self, user):
        self.rows = {s: row for s, row in self.rows.items() if row[0] != user}
`,
      hints: [
        "secrets, not random, makes ids nobody can guess: token_hex(n) gives twice n characters.",
        "Keep the time of the last use beside the user, and set it again each time the session is used.",
        "Do not take rows out of a dict while you loop over it. Build a new one.",
      ],
    },
  ),

  // Tokens.
  term(
    { ...SIGNED, id: "tk-hidden", seconds: 35 },
    "Who can read the claims inside a signed JWT?",
    "anyone who has it",
    ["only who holds the key", "only the server", "nobody until it expires"],
    {
      accept: ["anyone", "anybody", "everyone who has it", "anyone who holds it"],
      explanation:
        "The claims are only written in base64url, which hides nothing. The key is needed to make or check the signature, not to read what is signed.",
      hints: ["Signed is not the same as encrypted.", "base64 is a way of writing bytes, not a lock."],
    },
  ),
  term(
    { ...SIGNED, id: "tk-revoke", seconds: 40 },
    "A signed token is good for an hour, and servers check only its signature and its time. Ten minutes in, the user's account is closed. For how many more minutes does the token work?",
    "50",
    ["0", "60", "10"],
    {
      explanation:
        "Nothing the servers look at has changed: the signature fits and the hour is not over. That is the price of not asking a database, and why such tokens are given short lives.",
      hints: ["What do the servers check?", "Does closing the account change either of those?"],
    },
  ),
  term(
    { ...SIGNED, id: "tk-alg", seconds: 45 },
    "A token's own header says which algorithm it was signed with. Whose choice should the server go by when it checks the signature?",
    "its own",
    ["the token's", "the client's", "the newest one"],
    {
      accept: ["the server's own", "the server's", "its own choice", "the server's choice"],
      explanation:
        "The header was written by whoever made the token. Servers that believed it accepted tokens that said none and had no signature. Fix the algorithm in the server's own settings.",
      hints: [
        "Who wrote the header, if the token is forged?",
        "Nothing in the token can be believed before it is checked.",
      ],
    },
  ),
  term(
    { ...KEYS, id: "tk-header", seconds: 30 },
    "In which header does a program usually send an API key or a token?",
    "Authorization",
    ["Cookie", "Accept", "Origin"],
    {
      accept: ["the Authorization header", "Authorization: Bearer"],
      explanation:
        "`Authorization: Bearer <key>`. In the address it would end up in logs and histories, and a cookie is something browsers add by themselves.",
      hints: ["Its value begins with Bearer.", "It is named after the question of who may do what."],
    },
  ),
  term(
    { ...KEYS, id: "tk-leak", seconds: 40 },
    "An API key was committed to a public repository, and removed in the next commit an hour later. What has to be done?",
    "replace the key",
    ["nothing more", "make the repository private", "rename the file"],
    {
      accept: ["revoke it", "revoke the key", "rotate the key", "replace it", "make a new key"],
      explanation:
        "The old commit is still in the history, and programs that look for keys find them within minutes. Only a new key, with the old one switched off, ends the matter.",
      hints: ["Is the key gone from the repository's history?", "Assume that someone has it."],
    },
  ),
  typedOutput(
    { ...SIGNED, id: "tk-tamper", seconds: 100 },
    lines([
      "import hashlib",
      "import hmac",
      "",
      "",
      "def sign(text, key):",
      "    return hmac.new(key, text.encode(), hashlib.sha256).hexdigest()",
      "",
      "",
      'KEY = b"secret"',
      'token = ("asha:read", sign("asha:read", KEY))',
      "tries = [",
      "    token,",
      '    ("asha:write", token[1]),',
      '    ("asha:write", sign("asha:write", b"guess")),',
      "]",
      "print([hmac.compare_digest(sign(text, KEY), mark) for text, mark in tries])",
    ]),
    "[True, False, False]",
    {
      explanation:
        "The first is as it was signed. In the second the text was changed and the old signature no longer fits, and in the third the signature was made with another key.",
      hints: ["A signature belongs to one text and one key.", "Which of the three has both right?"],
    },
  ),
  writes(
    { ...SIGNED, id: "tk-check", difficulty: 0.75 },
    'Write `read_token(token, key, now)`, which checks a signed token and returns its claims, a dict. The token is `<claims>.<signature>`: the claims are JSON in base64url without its `=` signs, and the signature is the HMAC with SHA-256 of that first part, as text, under `key`, in hexadecimal. Raise `ValueError("bad token")` if the token does not have the two parts, or the signature does not fit, and `ValueError("expired")` if the signature fits but `now` is at or past the claim `exp`. Believe nothing before the signature has been checked.',
    {
      fileName: "tokens.py",
      starterCode: `import base64
import hashlib
import hmac
import json


def read_token(token, key, now):
    """Return the claims of a signed token, or raise ValueError."""
    claims, signature = token.split(".")
    return json.loads(base64.urlsafe_b64decode(claims + "=="))
`,
      tests: `import base64
import hashlib
import hmac
import json

KEY = b"only for tests"


def make(claims, key=KEY):
    body = base64.urlsafe_b64encode(json.dumps(claims).encode()).rstrip(b"=").decode()
    return f"{body}.{hmac.new(key, body.encode(), hashlib.sha256).hexdigest()}"


def test_a_good_token():
    for name in ["a", "ab", "abc", "asha?>"]:
        claims = {"sub": name, "exp": 100}
        expect_equal(read_token(make(claims), KEY, 99), claims)


def test_expired():
    for now in [100, 101]:
        with expect_raises(ValueError, "expired"):
            read_token(make({"sub": "asha", "exp": 100}), KEY, now)


def test_changed_claims():
    _, signature = make({"sub": "asha", "exp": 100}).split(".")
    body, _ = make({"sub": "admin", "exp": 100}).split(".")
    with expect_raises(ValueError, "bad token"):
        read_token(f"{body}.{signature}", KEY, 1)


def test_another_key():
    with expect_raises(ValueError, "bad token"):
        read_token(make({"sub": "asha", "exp": 100}, b"guess"), KEY, 1)


def test_an_expired_forgery_is_a_bad_token():
    with expect_raises(ValueError, "bad token"):
        read_token(make({"sub": "asha", "exp": 1}, b"guess"), KEY, 100)


def test_not_a_token_at_all():
    for text in ["", "abc", "a.b", "a.b.c", "!!.??"]:
        with expect_raises(ValueError, "bad token"):
            read_token(text, KEY, 1)
`,
      solution: `import base64
import hashlib
import hmac
import json


def read_token(token, key, now):
    """Return the claims of a signed token, or raise ValueError."""
    body, dot, signature = token.partition(".")
    right = hmac.new(key, body.encode(), hashlib.sha256).hexdigest()
    if not dot or not hmac.compare_digest(right.encode(), signature.encode()):
        raise ValueError("bad token")
    claims = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
    if now >= claims["exp"]:
        raise ValueError("expired")
    return claims
`,
      hints: [
        "Work the signature out again from the first part and the key, and compare. Decode the claims only after that.",
        "hmac.compare_digest takes the same time wherever the first difference is.",
        "partition splits at the first dot and never fails, however many there are.",
      ],
    },
  ),

  // Origins.
  term(
    { ...ORIGINS, id: "or-parts", seconds: 30 },
    "Two pages have the same origin when three parts of their addresses are equal: the scheme, the host and which third?",
    "the port",
    ["the path", "the query", "the fragment"],
    {
      accept: ["port"],
      explanation:
        "Scheme, host and port. `https://shop.example/a` and `https://shop.example/b` share an origin; `http://` in place of `https://`, or another port, makes another.",
      hints: ["The path does not count.", "It comes after a colon, and is often left out."],
    },
  ),
  term(
    { ...ORIGINS, id: "or-who", seconds: 40 },
    "An API's reply has no `Access-Control-Allow-Origin`. Which of these can still read it: a page of another origin, a Python script, or neither?",
    "a Python script",
    ["a page of another origin", "neither", "both"],
    {
      accept: ["the Python script", "Python script", "a script", "the script"],
      explanation:
        "The rule is kept by browsers, to protect the people who use them. Any other program sends its request and reads the reply, so an API needs its own check of who is asking.",
      hints: ["Who enforces the rule?", "Does Python have an origin?"],
    },
  ),
  term(
    { ...ORIGINS, id: "or-preflight", seconds: 40 },
    "A page is about to send a POST with `Content-Type: application/json` to another origin. Which request does the browser send first, by itself?",
    "OPTIONS",
    ["GET", "HEAD", "CONNECT"],
    {
      accept: ["an OPTIONS request", "a preflight", "a preflight OPTIONS"],
      explanation:
        "A preflight: an OPTIONS that names the origin, the method and the header. If the reply does not allow them, the POST is never sent.",
      hints: ["It asks what is allowed.", "It is called a preflight."],
    },
  ),
  term(
    { ...FORGED, id: "or-why-cookie", seconds: 45 },
    "Why can another site forge a request that is signed in by a cookie, but not one that needs a token in `Authorization`?",
    "browsers add cookies themselves",
    ["cookies are not encrypted", "tokens are longer", "cookies never expire"],
    {
      accept: [
        "the browser adds cookies by itself",
        "the browser sends cookies itself",
        "cookies are sent automatically",
      ],
      explanation:
        "A form on any page can make the browser send a request, and the browser puts in the cookies of the site it goes to. A header is added only by a script of the site that knows the token.",
      hints: ["Who puts each of the two into the request?", "The attacker's page never sees either of them."],
    },
  ),
  term(
    { ...FORGED, id: "or-lax", seconds: 45 },
    "A session cookie is `SameSite=Lax`. A form on another site posts to your site by itself. What reaches your server: a request with the cookie, one without it, or nothing?",
    "one without it",
    ["one with it", "nothing", "only a preflight"],
    {
      accept: ["a request without it", "a request without the cookie", "without it", "without the cookie"],
      explanation:
        "A form may always post anywhere, so the request comes, but the browser leaves the cookie out, and your server sees a stranger: 401.",
      hints: ["Is a form allowed to post to another site?", "What does the word on the cookie tell the browser to do?"],
    },
  ),
  typedNumber(
    { ...ORIGINS, id: "or-count", seconds: 90 },
    "How many of these have the same origin as `https://shop.example/cart`: `https://shop.example/`, `http://shop.example/cart`, `https://api.shop.example/cart`, `https://shop.example:443/pay?x=1`, `https://shop.example:8443/cart`?",
    2,
    {
      check:
        "sum((lambda u: (u.scheme, u.hostname, u.port or {'https': 443, 'http': 80}[u.scheme]))(__import__('urllib.parse').parse.urlsplit(a)) == ('https', 'shop.example', 443) for a in ['https://shop.example/', 'http://shop.example/cart', 'https://api.shop.example/cart', 'https://shop.example:443/pay?x=1', 'https://shop.example:8443/cart'])",
      explanation:
        "The first, and the fourth, since 443 is the port of https when none is written. The others differ in scheme, host and port, in that order.",
      hints: ["Which port does https use when none is written?", "Paths and queries do not count."],
    },
  ),
  writes(
    { ...ORIGINS, id: "or-headers", difficulty: 0.5 },
    'Write `cors_headers(origin, allowed, method, asks)`, which returns the headers an API adds to a reply, as a dict. `origin` is the request\'s `Origin` header or `None`, and `allowed` a set of origins. For an origin in the set return `Access-Control-Allow-Origin` with that origin, never `*`, and `Access-Control-Allow-Credentials` with `"true"`. If the request is a preflight, that is, `method` is `"OPTIONS"` and `asks`, the header `Access-Control-Request-Method`, is not `None`, add `Access-Control-Allow-Methods` with `"GET, POST, DELETE"` and `Access-Control-Allow-Headers` with `"Content-Type"`. Return `{"Vary": "Origin"}` as well whatever the origin is, since the reply depends on it, and nothing else for an origin that is not in the set.',
    {
      fileName: "cors.py",
      starterCode: `def cors_headers(origin, allowed, method, asks):
    """Return the CORS headers of a reply."""
    return {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Credentials": "true",
    }
`,
      tests: `ALLOWED = {"https://shop.example", "http://localhost:3000"}


def test_an_allowed_origin():
    for origin in sorted(ALLOWED):
        expect_equal(
            cors_headers(origin, ALLOWED, "GET", None),
            {
                "Vary": "Origin",
                "Access-Control-Allow-Origin": origin,
                "Access-Control-Allow-Credentials": "true",
            },
        )


def test_a_stranger_and_a_program_with_no_origin():
    for origin in ["https://evil.example", "https://shop.example.evil.example", "http://shop.example", "null", None]:
        expect_equal(cors_headers(origin, ALLOWED, "GET", None), {"Vary": "Origin"}, str(origin))
        expect_equal(cors_headers(origin, ALLOWED, "OPTIONS", "POST"), {"Vary": "Origin"}, str(origin))


def test_a_preflight():
    headers = cors_headers("https://shop.example", ALLOWED, "OPTIONS", "DELETE")
    expect_equal(headers["Access-Control-Allow-Methods"], "GET, POST, DELETE")
    expect_equal(headers["Access-Control-Allow-Headers"], "Content-Type")
    expect_equal(headers["Access-Control-Allow-Origin"], "https://shop.example")
    expect_equal(len(headers), 5)


def test_an_options_that_is_no_preflight():
    expect_equal(len(cors_headers("https://shop.example", ALLOWED, "OPTIONS", None)), 3)
    expect_equal(len(cors_headers("https://shop.example", ALLOWED, "POST", "POST")), 3)
`,
      solution: `def cors_headers(origin, allowed, method, asks):
    """Return the CORS headers of a reply."""
    headers = {"Vary": "Origin"}
    if origin not in allowed:
        return headers
    headers["Access-Control-Allow-Origin"] = origin
    headers["Access-Control-Allow-Credentials"] = "true"
    if method == "OPTIONS" and asks is not None:
        headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE"
        headers["Access-Control-Allow-Headers"] = "Content-Type"
    return headers
`,
      hints: [
        "Echoing whatever origin asks, with cookies allowed, lets every page on the web read a signed-in person's data.",
        "Compare the whole origin with the set. The beginning or the end of it is not enough.",
        "Begin with what every reply has, and add to it.",
      ],
    },
  ),

  // OAuth.
  term(
    { ...FLOW, id: "oa-password", seconds: 35 },
    "You sign in to a new site with an account you have elsewhere, by OAuth. Which of the two ever sees your password?",
    "the provider",
    ["the new site", "both", "neither"],
    {
      accept: ["only the provider", "provider", "the provider alone"],
      explanation:
        "You type it on the provider's own page. The new site gets a code and then tokens, which can do only what you agreed to and can be withdrawn one site at a time.",
      hints: ["On whose page do you type it?", "It is the point of the whole exchange."],
    },
  ),
  term(
    { ...FLOW, id: "oa-state", seconds: 45 },
    "At the callback, the site compares the `state` it is given with the one in the browser's session. What does this stop?",
    "a sign-in begun elsewhere",
    ["a wrong password", "a stolen database", "a slow provider"],
    {
      accept: ["a forged callback", "a forged sign-in", "CSRF", "a callback begun elsewhere", "forged requests"],
      explanation:
        "Without it, an attacker's page could send your browser to the callback with the attacker's code, and you would be working in the attacker's account. The state ties the reply to a sign-in that this browser began.",
      hints: ["Who could send your browser to the callback?", "It is a forged request, as in the last section."],
    },
  ),
  term(
    { ...FLOW, id: "oa-code", seconds: 45 },
    "The provider gives the browser a code and not the token itself. Who then exchanges the code for the token?",
    "the site's server",
    ["the browser", "the provider's page", "the person"],
    {
      accept: ["the server", "your server", "the site's own server"],
      explanation:
        "The server does, directly with the provider, adding its own secret. So the tokens never pass through the browser, its history or its extensions.",
      hints: ["Which party can keep a secret?", "The exchange does not go through the browser."],
    },
  ),
  term(
    { ...FLOW, id: "oa-who", seconds: 40 },
    "Which token should a site use to learn who has signed in?",
    "the id token",
    ["the access token", "the refresh token", "the state"],
    {
      accept: ["id token", "ID token", "an id token"],
      explanation:
        "The id token says who, and for which site, and is signed. An access token opens an API for whoever holds it: one that was given to another site would open yours too, if you took it for a name.",
      hints: ["One of them is a key, and the other is a name badge.", "It comes from OpenID Connect."],
    },
  ),
  reads(
    { ...FLOW, id: "oa-audience", seconds: 70 },
    lines([
      "def signed_in(claims, site, now):",
      '    if claims["aud"] != site:',
      '        return "not for us"',
      '    if now >= claims["exp"]:',
      '        return "too late"',
      '    return claims["sub"]',
      "",
      "",
      'claims = {"sub": "asha", "aud": "game", "exp": 500}',
      'print(signed_in(claims, "shop", 100), "|", signed_in(claims, "game", 500))',
    ]),
    "not for us | too late",
    ["asha | too late", "not for us | asha", "asha | asha"],
    {
      explanation:
        "The token was made for the game, so the shop refuses it, though it is genuine: otherwise the game's owner could use it to be Asha at the shop. At 500 it has expired, since 500 is not less than itself.",
      hints: ["For which site was the token made?", "Is the moment it expires still in time?"],
    },
  ),
  typedWord(
    { ...FLOW, id: "oa-pkce", seconds: 75, difficulty: 0.25 },
    "With PKCE the site shows the provider a value at the start and sends another at the exchange. The provider works the first out of the second to compare them. What function does it use?",
    "SHA-256",
    {
      accept: ["sha256", "a hash", "hash", "SHA256", "a hash function", "SHA-256 hash"],
      explanation:
        "SHA-256, written S256 in the address. The hash can be shown to the whole world, since nobody can work the verifier out of it, and only who holds the verifier can finish the exchange.",
      hints: ["It must be easy one way and impossible the other.", "The address says S256."],
    },
  ),
  writes(
    { ...FLOW, id: "oa-begin", difficulty: 1 },
    'Write the two ends of a sign-in for a site. `begin(session)` makes a random state and a random verifier, each a text of at least 43 characters, saves them in the dict `session` as `"state"` and `"verifier"`, and returns the address to send the browser to: `https://provider.example/authorize?` followed by a query with `client_id` `shop`, `redirect_uri` `https://shop.example/callback`, `response_type` `code`, `scope` `openid email`, the `state`, `code_challenge_method` `S256` and `code_challenge`, the SHA-256 of the verifier in base64url without `=`. `finish(session, state, code)` returns what to send to the provider, `{"code": code, "verifier": verifier}`, or raises `ValueError` if the state is not the one saved, or none is saved. A state is good once: whether it was right or wrong, `finish` removes both values.',
    {
      fileName: "oauth.py",
      starterCode: `import base64
import hashlib
import hmac
import secrets
from urllib.parse import urlencode


def begin(session):
    """Save a state and a verifier, and return the address to send the browser to."""
    session["state"] = "1234"
    return "https://provider.example/authorize?" + urlencode({"client_id": "shop", "state": session["state"]})


def finish(session, state, code):
    """Return what to exchange with the provider, if the state is ours."""
    return {"code": code, "verifier": session.get("verifier")}
`,
      tests: `import base64
import hashlib
from urllib.parse import parse_qs, urlsplit


def test_the_address():
    session = {}
    url = urlsplit(begin(session))
    expect_equal((url.scheme, url.netloc, url.path), ("https", "provider.example", "/authorize"))
    query = {k: v[0] for k, v in parse_qs(url.query, strict_parsing=True).items()}
    digest = hashlib.sha256(session["verifier"].encode()).digest()
    expect_equal(
        query,
        {
            "client_id": "shop",
            "redirect_uri": "https://shop.example/callback",
            "response_type": "code",
            "scope": "openid email",
            "state": session["state"],
            "code_challenge": base64.urlsafe_b64encode(digest).decode().rstrip("="),
            "code_challenge_method": "S256",
        },
    )


def test_nothing_can_be_guessed():
    made = []
    for _ in range(10):
        session = {}
        address = begin(session)
        expect_equal(session["verifier"] in address, False)
        made += [session["state"], session["verifier"]]
    expect_equal(len(set(made)), 20)
    expect_equal(min(len(m) for m in made) >= 43, True)


def test_finishing():
    session = {"cart": 3}
    begin(session)
    verifier = session["verifier"]
    expect_equal(finish(session, session["state"], "c4e9"), {"code": "c4e9", "verifier": verifier})
    expect_equal(session, {"cart": 3})


def test_a_forged_callback():
    session = {}
    begin(session)
    right = session["state"]
    with expect_raises(ValueError):
        finish(session, "guess", "evil")
    with expect_raises(ValueError):
        finish(session, right, "late")
    with expect_raises(ValueError):
        finish({}, None, "evil")
    with expect_raises(ValueError):
        finish({}, "", "evil")
`,
      solution: `import base64
import hashlib
import hmac
import secrets
from urllib.parse import urlencode


def begin(session):
    """Save a state and a verifier, and return the address to send the browser to."""
    session["state"] = secrets.token_urlsafe(32)
    session["verifier"] = secrets.token_urlsafe(32)
    digest = hashlib.sha256(session["verifier"].encode()).digest()
    query = {
        "client_id": "shop",
        "redirect_uri": "https://shop.example/callback",
        "response_type": "code",
        "scope": "openid email",
        "state": session["state"],
        "code_challenge": base64.urlsafe_b64encode(digest).decode().rstrip("="),
        "code_challenge_method": "S256",
    }
    return "https://provider.example/authorize?" + urlencode(query)


def finish(session, state, code):
    """Return what to exchange with the provider, if the state is ours."""
    saved = session.pop("state", None)
    verifier = session.pop("verifier", None)
    if saved is None or state is None or not hmac.compare_digest(saved, state):
        raise ValueError("this sign-in did not begin here")
    return {"code": code, "verifier": verifier}
`,
      hints: [
        "secrets.token_urlsafe(32) gives 43 characters that nobody can guess.",
        "Take both values out of the session before comparing, so that they are gone whatever happens next.",
        "No state saved and no state sent would be equal, so check for a missing one by itself.",
      ],
    },
  ),
];

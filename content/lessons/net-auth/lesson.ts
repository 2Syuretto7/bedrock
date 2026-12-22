import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "net-auth",
  title: "Authentication",
  dek: "HTTP forgets you after every reply, so each request has to prove who sent it. Learn how passwords are kept so that a stolen database does not give them away, what a cookie and a signed token each promise, why a browser keeps one site's replies from another, and what happens between the button that says Sign in with and the page that knows your name.",
  minutes: 60,
  teaches: [
    {
      id: "net.sessions",
      title:
        "Passwords and sessions: a password is never stored, only a slow hash of it with a random salt of its own, from Argon2id or bcrypt, so that a stolen table can be attacked only one password and one costly guess at a time; signing in checks the hash, in a time that does not tell how much matched, and makes a session, a long random id kept on the server with the user it belongs to; the browser gets the id in a cookie and sends it back with every request, HttpOnly so that scripts cannot read it, Secure so that it travels only over TLS and SameSite so that other sites' requests go without it; and signing out deletes the session, which ends it at once",
    },
    {
      id: "net.tokens",
      title:
        "Tokens: a signed token, such as a JWT, carries the claims themselves, who and until when, with a signature that only the holder of the key can make, so any server with the key can check it without a look-up; it is signed and not hidden, so anyone can read what is in it; the signature is checked before anything in it is believed, and with the algorithm the server chose, not one the token names; it is valid until it expires, whatever happens, so its life is short; and an API key is a long random secret for a program, sent in Authorization: Bearer, stored only as a hash, limited to what it needs, replaced now and then and never put in a page, an address or a repository",
    },
    {
      id: "net.cors",
      title:
        "Origins: a scheme, a host and a port; a page may send requests anywhere but read replies only from its own origin, unless the other names it in Access-Control-Allow-Origin, and a request that no form could make is first asked about in an OPTIONS preflight; this protects the people who use a browser and not the server, since other programs ignore it; because a browser adds a site's cookies to requests that other sites cause, a page elsewhere can make a signed-in person's browser send a forged one, which SameSite cookies, a secret value in each form or a check of Origin stops; and a server never answers with whatever origin it was asked from while it also allows cookies",
    },
    {
      id: "net.oauth",
      title:
        "OAuth: a site sends the browser to a provider, where the person signs in and agrees to a list of scopes; the provider sends the browser back with a code that works once, and the site's server exchanges it, with its own secret, for tokens that never pass through the browser; the state, random and kept in the session, shows that the reply belongs to a sign-in this browser began, and PKCE, a secret shown first only as its hash, makes a stolen code useless; an access token is a key to an API and says nothing about who holds it, while an id token, from OpenID Connect, says who signed in, to which site, and is signed",
    },
  ],
  requires: ["net.http", "net.tls", "net.server", "py.hashing"],
  revisits: ["net.rest", "net.validation", "ts.fetch", "ds.hash-tables", "sys.bytes", "net.idempotency"],
  links: [
    {
      type: "applies",
      from: "net.server",
      to: "net.sessions",
      note: "A dependency that turns a cookie into a user, or raises a 401, is written once and named by every handler that needs to know who is asking.",
    },
    {
      type: "contrasts",
      from: "py.hashing",
      to: "net.sessions",
      note: "A hash table wants a hash that is as fast as can be; a password wants one that is slow on purpose and cannot be run backwards.",
    },
    {
      type: "applies",
      from: "net.tls",
      to: "net.oauth",
      note: "The id token is signed with the provider's private key, and anyone can check it with the public one, as a browser checks a certificate.",
    },
  ],
  tries: [
    {
      id: "nu-try-password",
      fileName: "passwords.py",
      code: 'import hashlib\nimport hmac\nimport os\nfrom time import perf_counter\n\n\ndef slow_hash(password, salt, rounds=100_000):\n    digest = salt + password.encode()\n    for _ in range(rounds):\n        digest = hashlib.sha256(digest).digest()\n    return digest\n\n\nrows = {}\nfor name in ["asha", "ravi"]:\n    salt = os.urandom(16)\n    rows[name] = (salt, slow_hash("kites!", salt))\n    print(name, rows[name][1].hex()[:24])\n\nsalt, stored = rows["asha"]\nfor guess in ["Kites!", "kites!"]:\n    start = perf_counter()\n    right = hmac.compare_digest(slow_hash(guess, salt), stored)\n    print(guess, right, round((perf_counter() - start) * 1000), "ms")\n',
    },
    {
      id: "nu-try-session",
      fileName: "sessions.py",
      code: 'import secrets\n\nfrom fastapi import Cookie, Depends, FastAPI, HTTPException, Response\nfrom fastapi.testclient import TestClient\n\napp = FastAPI()\nsessions = {}\n\n\ndef current_user(session: str | None = Cookie(default=None)):\n    if session not in sessions:\n        raise HTTPException(status_code=401, detail="sign in first")\n    return sessions[session]\n\n\n@app.post("/login")\ndef login(name: str, response: Response):\n    session = secrets.token_urlsafe(32)\n    sessions[session] = name\n    response.set_cookie("session", session, httponly=True, secure=True, samesite="lax")\n\n\n@app.get("/me")\ndef me(user: str = Depends(current_user)):\n    return {"you": user}\n\n\nclient = TestClient(app, base_url="https://shop.example")\nprint(client.get("/me").status_code)\nprint(client.post("/login?name=asha").headers["set-cookie"][:20], "...")\nprint(client.get("/me").json())\nsessions.clear()\nprint(client.get("/me").status_code)\n',
    },
    {
      id: "nu-try-token",
      fileName: "signed.py",
      code: 'import base64\nimport hashlib\nimport hmac\nimport json\n\nKEY = b"only the server knows this"\n\n\ndef b64(data):\n    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()\n\n\ndef sign(text):\n    return b64(hmac.new(KEY, text.encode(), hashlib.sha256).digest())\n\n\nhead = b64(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())\nbody = b64(json.dumps({"sub": "asha", "exp": 1800000000}).encode())\ntoken = f"{head}.{body}.{sign(head + \'.\' + body)}"\nprint(token)\n\n# Anyone can read it, with no key at all.\nprint(base64.urlsafe_b64decode(body + "=="))\n\n# Nobody can change it.\nforged = b64(json.dumps({"sub": "admin", "exp": 1800000000}).encode())\nprint(hmac.compare_digest(sign(f"{head}.{forged}"), token.split(".")[2]))\n',
    },
  ],
});

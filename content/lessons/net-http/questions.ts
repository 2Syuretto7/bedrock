import "server-only";
import { amount, lines, reads, term, typedNumber, typedOutput, typedWord, writes } from "@/content/networking";

const DNS = { concept: "net.dns", slot: "dn-lookup" };
const MESSAGES = { concept: "net.http", slot: "ht-messages" };
const URLS = { concept: "net.http", slot: "ht-urls" };
const KEY = { concept: "net.tls", slot: "tl-key" };
const TRUST = { concept: "net.tls", slot: "tl-trust" };
const VERSIONS = { concept: "net.http-versions", slot: "hv-versions" };

/** The questions written for DNS, HTTP and TLS, each served as written. */
export const questions = [
  // DNS.
  term(
    { ...DNS, id: "dn-first" },
    "A resolver with an empty cache looks up `shop.example.org`. Whom does it ask first?",
    "a root server",
    ["the servers for org", "the servers for example.org", "the shop's web server"],
    {
      accept: ["root server", "the root servers", "a root name server", "the root", "root servers"],
      explanation:
        "A root server, which answers with the servers for org. Those know the servers for example.org, and those give the address. A name is read from its right.",
      hints: ["A name is looked up from its right.", "Who knows which servers run org?"],
    },
  ),
  term(
    { ...DNS, id: "dn-alias", seconds: 25 },
    "Which kind of DNS record says that a name is another name for some other host, to be looked up instead?",
    "CNAME",
    ["A", "MX", "TXT"],
    {
      accept: ["a CNAME", "a CNAME record", "CNAME record"],
      explanation:
        "A CNAME record holds a name, and the resolver looks that name up next. An A record holds an IPv4 address, MX a mail server and TXT plain text.",
      hints: ["Its C stands for canonical.", "Not the record that holds an address."],
    },
  ),
  term(
    { ...DNS, id: "dn-v6", seconds: 20 },
    "Which kind of DNS record holds a name's IPv6 address?",
    "AAAA",
    ["A", "CNAME", "NS"],
    {
      accept: ["an AAAA record", "AAAA record", "quad A"],
      explanation:
        "AAAA, since an IPv6 address has 128 bits, four times the 32 of the IPv4 address that an A record holds.",
      hints: ["An A record holds 32 bits.", "Four times as many bits."],
    },
  ),
  term(
    { ...DNS, id: "dn-udp", seconds: 30 },
    "A DNS question and its answer usually fit in one packet each. Which transport protocol carries them, to save a handshake?",
    "UDP",
    ["TCP", "TLS", "HTTP"],
    {
      explanation:
        "UDP, to port 53: one datagram out and one back. If no answer comes, the client simply asks again. Over TCP, the handshake alone would take as long as the whole exchange.",
      hints: ["Which one needs no connection?", "The one whose messages are datagrams."],
    },
  ),
  amount(
    { ...DNS, id: "dn-stale", seconds: 45 },
    "A record's time to live is 3600 seconds. A resolver cached it 10 minutes before its owner changed the address. For how many more minutes can that resolver give out the old address?",
    50,
    [60, 10, 70],
    {
      check: "3600 / 60 - 10",
      explanation:
        "3600 seconds is 60 minutes, and 10 of them had passed, so the old answer may be given for 50 more. Nothing tells the resolver that the record has changed.",
      hints: ["How many minutes was the answer good for when it was cached?", "Some of them have passed."],
    },
  ),
  typedWord(
    { ...DNS, id: "dn-chain", seconds: 75 },
    "A zone holds these records: `www` is a CNAME for `app`; `app` is a CNAME for `lb`; `lb` has an A record for `203.0.113.9`; `api` has an A record for `203.0.113.5`. Which address does looking up `www` end at?",
    "203.0.113.9",
    {
      explanation: "www leads to app, app leads to lb, and lb has the address 203.0.113.9.",
      hints: ["A CNAME is another name to look up.", "Follow the names until one has an A record."],
    },
  ),
  typedNumber(
    { ...DNS, id: "dn-second", seconds: 75, difficulty: 0.25 },
    "A resolver with an empty cache looks up `api.example.com`, asking a root server, a server for `com` and a server for `example.com`. A moment later it is asked for `www.example.com`, which it has not seen. How many servers does it ask in all, for the two names?",
    4,
    {
      check: "3 + 1",
      explanation:
        "Three for the first name. For the second it still knows which servers run example.com, since it keeps every answer on the way, so it goes straight to one of them: four in all.",
      hints: ["What did it learn on the way to the first answer?", "It keeps who runs example.com as well."],
    },
  ),
  writes(
    { ...DNS, id: "dn-cache", difficulty: 0.5 },
    "Write the class `Cache`, a resolver's memory. `put(name, address, ttl, now)` keeps an answer that is good for `ttl` seconds from the time `now`. `get(name, now)` returns the address, or `None` if there is none or it has expired: an answer kept at 100 for 60 seconds is good at 159 and gone at 160. Names are the same whatever the case of their letters.",
    {
      fileName: "dns_cache.py",
      starterCode: `class Cache:
    def __init__(self):
        self.answers = {}

    def put(self, name, address, ttl, now):
        self.answers[name] = address

    def get(self, name, now):
        return self.answers.get(name)
`,
      tests: `def test_a_fresh_answer():
    cache = Cache()
    cache.put("example.com", "192.0.2.1", 60, 100)
    expect_equal(cache.get("example.com", 100), "192.0.2.1")
    expect_equal(cache.get("example.com", 159), "192.0.2.1")


def test_an_expired_answer():
    cache = Cache()
    cache.put("example.com", "192.0.2.1", 60, 100)
    expect_equal(cache.get("example.com", 160), None)
    expect_equal(cache.get("example.com", 1000), None)


def test_a_name_never_seen():
    expect_equal(Cache().get("example.com", 0), None)


def test_a_new_answer_takes_the_old_ones_place():
    cache = Cache()
    cache.put("a.example", "192.0.2.1", 300, 0)
    cache.put("a.example", "192.0.2.2", 10, 50)
    expect_equal(cache.get("a.example", 59), "192.0.2.2")
    expect_equal(cache.get("a.example", 60), None)


def test_case_does_not_matter():
    cache = Cache()
    cache.put("Example.COM", "192.0.2.7", 60, 0)
    expect_equal(cache.get("example.com", 1), "192.0.2.7")


def test_each_name_has_its_own_time():
    cache = Cache()
    cache.put("a.example", "192.0.2.1", 10, 0)
    cache.put("b.example", "192.0.2.2", 100, 0)
    expect_equal([cache.get("a.example", 50), cache.get("b.example", 50)], [None, "192.0.2.2"])
`,
      solution: `class Cache:
    def __init__(self):
        self.answers = {}

    def put(self, name, address, ttl, now):
        self.answers[name.lower()] = (address, now + ttl)

    def get(self, name, now):
        address, expires = self.answers.get(name.lower(), (None, 0))
        return address if now < expires else None
`,
      hints: [
        "Keep the moment each answer expires beside it.",
        "The moment is when it was kept plus its time to live.",
        "Lower the case of the name both when you keep it and when you look it up.",
      ],
    },
  ),

  // HTTP.
  term(
    { ...MESSAGES, id: "ht-host", seconds: 35 },
    "One server at one address runs a hundred websites. Which request header says which of them is wanted?",
    "Host",
    ["Accept", "Content-Type", "User-Agent"],
    {
      accept: ["the Host header", "Host header", "the host"],
      explanation:
        "Host carries the name from the URL. The connection was made to an address, which the hundred sites share, so without it the server could not tell them apart.",
      hints: ["The connection knows only an address.", "It carries the name in the URL."],
    },
  ),
  term(
    { ...MESSAGES, id: "ht-type", seconds: 25 },
    "Which header says that a body is JSON rather than, say, HTML?",
    "Content-Type",
    ["Content-Length", "Accept", "Host"],
    {
      accept: ["the Content-Type header", "Content-Type header", "content type"],
      explanation:
        "Content-Type, as in Content-Type: application/json. Accept is the client's side of it: what it would like to be sent.",
      hints: ["It says what the content is.", "Accept is what a client asks for, not what a body is."],
    },
  ),
  term(
    { ...MESSAGES, id: "ht-fault" },
    "A client gets the status 503. By its first digit, whose fault does it say the failure is?",
    "the server's",
    ["the client's", "the network's", "the resolver's"],
    {
      accept: ["server", "the server"],
      explanation:
        "Codes beginning 5 say that the server failed on a request that may have been fine, so the same request may work later. Those beginning 4 say that the request is wrong, and sending it again will not help.",
      hints: ["4 and 5 blame the two ends of the connection.", "404 is the client's: it asked for what is not there."],
    },
  ),
  term(
    { ...MESSAGES, id: "ht-end", seconds: 35 },
    "A response's headers have no `Content-Length`, and its body arrives in chunks, each with its size before it. How does the client know that the body is over?",
    "an empty chunk",
    ["the connection falls silent", "an empty line", "the status code"],
    {
      accept: ["a chunk of length 0", "a chunk of size 0", "a zero-length chunk", "chunk of length 0", "a chunk of 0"],
      explanation:
        "A chunk of length 0 ends the body. The server can start sending before it knows how long the body will be, and the connection stays open for the next request.",
      hints: ["Each chunk starts with its size.", "Which size would mean that nothing follows?"],
    },
  ),
  term(
    { ...URLS, id: "ht-fragment", seconds: 30 },
    "A browser opens `https://example.com/guide?lang=en#setup`. Which part of the URL is never sent to the server?",
    "#setup",
    ["lang=en", "/guide", "example.com"],
    {
      accept: ["setup", "the fragment", "the part after #"],
      explanation:
        "The part after #, the fragment, stays in the browser, which uses it to scroll to a place in the page. The server sees the host, the path and the query.",
      hints: ["The browser keeps one part for itself.", "It is used to scroll to a place on the page."],
    },
  ),
  reads(
    { ...URLS, id: "ht-quote", seconds: 40 },
    lines(["from urllib.parse import quote", "", 'print(quote("a&b c"))']),
    "a%26b%20c",
    ["a&b%20c", "a%26b c", "a%20b%26c"],
    {
      explanation:
        "The & would start a new parameter and the space would end the URL, so each is written as % and its byte in hexadecimal: 26 and 20.",
      hints: ["Which two characters cannot stand as they are?", "A space is byte 20 in hexadecimal."],
    },
  ),
  typedOutput(
    { ...URLS, id: "ht-split", seconds: 75 },
    lines([
      "from urllib.parse import parse_qs, urlsplit",
      "",
      'parts = urlsplit("http://shop.example/find?size=9&colour=red&colour=blue")',
      "query = parse_qs(parts.query)",
      'print(parts.path, len(query), query["colour"])',
    ]),
    "/find 2 ['red', 'blue']",
    {
      explanation:
        "The path is /find. The query names two parameters, size and colour, and parse_qs gives a list for each, since a name may come more than once.",
      hints: ["How many different names does the query have?", "What does parse_qs give for a name that comes twice?"],
    },
  ),
  writes(
    { ...MESSAGES, id: "ht-parse", difficulty: 1 },
    "Write `parse_response(data)`, which takes the bytes of a whole HTTP/1.1 response and returns a tuple of its status code as an int, its headers as a dict with their names in lower case, and its body as bytes. The body is as long as `Content-Length` says, or empty if there is no such header; whatever follows it belongs to the next response.",
    {
      fileName: "response.py",
      starterCode: `def parse_response(data):
    """Return (status, headers, body) of an HTTP/1.1 response."""
    text = data.decode()
    return 200, {}, text
`,
      tests: `def response(*lines, body=b""):
    return "\\r\\n".join([*lines, "", ""]).encode() + body


def test_a_page():
    data = response("HTTP/1.1 200 OK", "Content-Type: text/html", "Content-Length: 5", body=b"hello")
    expect_equal(
        parse_response(data), (200, {"content-type": "text/html", "content-length": "5"}, b"hello")
    )


def test_a_phrase_of_two_words():
    status, headers, body = parse_response(response("HTTP/1.1 404 Not Found", "Content-Length: 0"))
    expect_equal((status, headers, body), (404, {"content-length": "0"}, b""))


def test_no_body():
    expect_equal(parse_response(response("HTTP/1.1 204 No Content")), (204, {}, b""))


def test_what_follows_is_the_next_response():
    data = response("HTTP/1.1 200 OK", "Content-Length: 2", body=b"okHTTP/1.1 500 Oops")
    expect_equal(parse_response(data)[2], b"ok")


def test_a_header_with_a_colon_in_its_value():
    data = response("HTTP/1.1 302 Found", "Location: https://example.com:8443/new", "content-length: 0")
    expect_equal(parse_response(data)[1]["location"], "https://example.com:8443/new")


def test_an_empty_line_and_other_bytes_inside_the_body():
    body = b"one\\r\\n\\r\\n\\xff\\x00two"
    data = response("HTTP/1.1 200 OK", f"Content-Length: {len(body)}", body=body)
    expect_equal(parse_response(data)[2], body)
`,
      solution: `def parse_response(data):
    """Return (status, headers, body) of an HTTP/1.1 response."""
    head, rest = data.split(b"\\r\\n\\r\\n", 1)
    first, *others = head.decode().split("\\r\\n")
    status = int(first.split()[1])
    headers = {}
    for line in others:
        name, value = line.split(":", 1)
        headers[name.lower()] = value.strip()
    length = int(headers.get("content-length", 0))
    return status, headers, rest[:length]
`,
      hints: [
        "The first empty line ends the headers: split there once, while the data is still bytes.",
        "A header's value may hold a colon, so split each line at its first one only.",
        "Cut the body to the length its header gives.",
      ],
    },
  ),

  writes(
    { ...URLS, id: "ht-build", difficulty: 0.5 },
    "Write `with_query(url, params)`, which adds a dict of parameters to a URL that may already have some. Names and values are percent-encoded, with a space as `%20`; a value of `None` leaves that parameter out; and a list gives the name once for each item. If the URL has a fragment, it stays at the end.",
    {
      fileName: "query.py",
      starterCode: `def with_query(url, params):
    """Return the URL with these parameters added."""
    return url + "?" + "&".join(f"{name}={value}" for name, value in params.items())
`,
      tests: `def test_plain():
    expect_equal(with_query("https://example.com/find", {"q": "kite", "page": 2}), "https://example.com/find?q=kite&page=2")


def test_awkward_characters():
    expect_equal(with_query("https://example.com/find", {"q": "cats & dogs"}), "https://example.com/find?q=cats%20%26%20dogs")
    expect_equal(with_query("https://example.com/", {"a=b": "é/1"}), "https://example.com/?a%3Db=%C3%A9%2F1")


def test_a_url_with_a_query_already():
    expect_equal(with_query("https://example.com/find?lang=en", {"q": "kite"}), "https://example.com/find?lang=en&q=kite")


def test_none_is_left_out():
    expect_equal(with_query("https://example.com/find", {"q": "kite", "page": None}), "https://example.com/find?q=kite")
    expect_equal(with_query("https://example.com/find", {"page": None}), "https://example.com/find")
    expect_equal(with_query("https://example.com/find?a=1", {}), "https://example.com/find?a=1")


def test_a_list():
    expect_equal(with_query("https://example.com/find", {"tag": ["red", "blue"]}), "https://example.com/find?tag=red&tag=blue")


def test_a_fragment_stays_last():
    expect_equal(with_query("https://example.com/guide#top", {"v": 3}), "https://example.com/guide?v=3#top")
`,
      solution: `from urllib.parse import quote, urlencode, urlsplit


def with_query(url, params):
    """Return the URL with these parameters added."""
    given = {name: value for name, value in params.items() if value is not None}
    added = urlencode(given, doseq=True, quote_via=quote, safe="")
    pieces = urlsplit(url)
    query = "&".join(q for q in [pieces.query, added] if q)
    return pieces._replace(query=query).geturl()
`,
      hints: [
        "urllib.parse has urlsplit for taking a URL apart, and urlencode for writing parameters.",
        "urlencode writes a space as + unless it is told quote_via=quote, and takes lists with doseq=True.",
        "Join the old query and the new with &, leaving out whichever is empty.",
      ],
    },
  ),

  // TLS.
  term(
    { ...KEY, id: "tl-signs", seconds: 35 },
    "Who signs the certificate that a website presents, so that a browser that has never met the site can trust it?",
    "a certificate authority",
    ["the browser", "the DNS resolver", "the nearest router"],
    {
      accept: ["certificate authority", "a CA", "CA", "an authority", "a trusted authority"],
      explanation:
        "A certificate authority, one of those on a list that came with the browser or the system. It checked that the site's owner controls the name, and signed the name together with the site's public key.",
      hints: ["A browser trusts a short list of them.", "Often written CA."],
    },
  ),
  term(
    { ...KEY, id: "tl-listener", seconds: 40 },
    "In a key exchange, the client sends `g` to the power `a`, modulo `p`, and the server sends `g` to the power `b`. Which of these does a listener never see?",
    "the shared secret",
    ["the prime p", "the client's power of g", "the server's power of g"],
    {
      accept: ["shared secret", "g to the power ab", "the secret", "the key", "the shared key"],
      explanation:
        "The secret is g to the power ab, which each side works out from its own secret and the other's power. The listener has both powers, but would need a or b to go on.",
      hints: ["Which of them is never sent?", "Each side works it out by itself."],
    },
  ),
  amount(
    { ...KEY, id: "tl-trips", seconds: 40 },
    "A client opens a TCP connection and then TLS 1.3 on it. How many round trips pass before it can send its first encrypted request?",
    2,
    [1, 3, 4],
    {
      explanation:
        "One for the TCP handshake and one for TLS 1.3, which sends half of the key with its first message. TLS 1.2 needed two of its own, making three.",
      hints: ["The TCP handshake comes first.", "TLS 1.3 needs one."],
    },
  ),
  term(
    { ...TRUST, id: "tl-in-view", seconds: 40 },
    "Someone on the same Wi-Fi watches a phone load `https://clinic.example/results?id=7`. Which part of that URL can they usually still see?",
    "clinic.example",
    ["/results", "id=7", "none of it"],
    {
      accept: ["the host", "the host name", "the server's name", "the name", "the domain"],
      explanation:
        "The server's name usually goes unencrypted, in the DNS question and in TLS's first message, since the server must know which certificate to present. The path and the query travel encrypted.",
      hints: ["The server needs to know one thing before the key is agreed.", "Which certificate should it present?"],
    },
  ),
  term(
    { ...TRUST, id: "tl-unverified", seconds: 40 },
    "A program turns off the check of the server's certificate. The connection is still encrypted. What does the program no longer know?",
    "who the server is",
    ["what the server sent", "which port it used", "how long the reply is"],
    {
      accept: ["who is at the other end", "whom it is talking to", "the server's identity", "who answered"],
      explanation:
        "It no longer knows whom it is talking to. A machine in the middle can answer with a certificate of its own making, agree a key, and read everything before passing it on.",
      hints: ["What does a certificate prove?", "Encrypted, but to whom?"],
    },
  ),
  typedOutput(
    { ...KEY, id: "tl-small", seconds: 100, difficulty: 0.25 },
    lines([
      "p, g = 23, 5",
      "a, b = 3, 4",
      "from_client = pow(g, a, p)",
      "from_server = pow(g, b, p)",
      "print(from_client, from_server, pow(from_server, a, p) == pow(from_client, b, p))",
    ]),
    "10 4 True",
    {
      explanation:
        "5 cubed is 125, which is 10 more than 5 times 23, and 5 to the fourth is 625, which is 4 more than 27 times 23. Both sides then reach 5 to the 12th, so the comparison is True.",
      hints: ["pow(g, a, p) is the remainder of g to the a on division by p.", "Both sides reach g to the power ab."],
    },
  ),
  typedWord(
    { ...TRUST, id: "tl-refuse", seconds: 60, difficulty: 0.25 },
    "A browser opens `https://shop.example`. The certificate it is given is signed by an authority it trusts and is in date, but it is for `store.example`. What does the browser do with the connection: accept it or refuse it?",
    "refuse it",
    {
      accept: ["refuse", "it refuses", "refuses it", "reject", "reject it"],
      explanation:
        "It refuses. The certificate proves only that the server is store.example, and anyone can own some name and have a genuine certificate for it. The name must be the one that was asked for.",
      hints: [
        "What does the certificate prove?",
        "Could an attacker have a genuine certificate for a name of their own?",
      ],
    },
  ),
  writes(
    { ...KEY, id: "tl-exchange", difficulty: 0.5 },
    "Write two functions for a key exchange modulo the prime `p`. `public(g, secret, p)` returns the number a side sends. `shared(received, secret, p)` returns the secret both sides reach, from the number received. Raise `ValueError` if the number received is not from 2 to `p - 2`: 0, 1 and `p - 1` would give away the secret, whatever the other side chose. The numbers may have hundreds of digits.",
    {
      fileName: "exchange.py",
      starterCode: `def public(g, secret, p):
    return g ** secret


def shared(received, secret, p):
    return received ** secret
`,
      tests: `BIG = 2**521 - 1


def test_small_numbers():
    expect_equal(public(5, 3, 23), 10)
    expect_equal(public(5, 4, 23), 4)
    expect_equal(shared(4, 3, 23), 18)


def test_both_sides_agree():
    for a, b in [(6, 15), (2, 20), (12, 9)]:
        expect_equal(shared(public(5, b, 23), a, 23), shared(public(5, a, 23), b, 23))


def test_large_numbers():
    a, b = 3**200, 7**150
    expect_equal(shared(public(3, b, BIG), a, BIG), shared(public(3, a, BIG), b, BIG))


def test_numbers_that_give_the_secret_away():
    for received in [0, 1, 22, 23, -4]:
        with expect_raises(ValueError):
            shared(received, 5, 23)


def test_the_least_and_the_greatest_allowed():
    expect_equal(shared(2, 5, 23), 9)
    expect_equal(shared(21, 5, 23), 14)
`,
      solution: `def public(g, secret, p):
    return pow(g, secret, p)


def shared(received, secret, p):
    if not 2 <= received <= p - 2:
        raise ValueError("this would give the secret away")
    return pow(received, secret, p)
`,
      hints: [
        "pow takes a third argument, and keeps every step small by taking remainders as it goes.",
        "Raising to a power first would make a number too large to hold.",
        "Check the number received before using it.",
      ],
    },
  ),

  // The versions of HTTP.
  term(
    { ...VERSIONS, id: "hv-unit", seconds: 30 },
    "HTTP/2 mixes many requests and responses on one connection. What does it call one request with its response?",
    "a stream",
    ["a frame", "a packet", "a socket"],
    {
      accept: ["stream", "one stream"],
      explanation:
        "A stream. Everything is cut into frames, and each frame carries its stream's number, so that the two sides can sort them out.",
      hints: ["Frames are the pieces. What do they belong to?", "Each has a number of its own."],
    },
  ),
  term(
    { ...VERSIONS, id: "hv-under", seconds: 30 },
    "HTTP/3 runs on QUIC instead of TCP. Which transport protocol carries QUIC's packets?",
    "UDP",
    ["TCP", "HTTP/2", "ICMP"],
    {
      explanation:
        "UDP, which adds only ports and leaves everything else to QUIC: opening the connection, encryption, sending again what is lost, and an order for each stream.",
      hints: ["There are two transport protocols in common use, and it is not the first.", "The bare one."],
    },
  ),
  amount(
    { ...VERSIONS, id: "hv-browser", seconds: 40 },
    "A page needs 12 files from one server over HTTP/1.1, and the browser opens 6 connections. If each connection carries one file at a time, how many rounds of requests does it take?",
    2,
    [1, 6, 12],
    {
      check: "-(-12 // 6)",
      explanation:
        "Six files come in the first round and the other six in the second. HTTP/2 would ask for all 12 at once on one connection.",
      hints: ["How many files can be under way at once?", "12 files, 6 at a time."],
    },
  ),
  term(
    { ...VERSIONS, id: "hv-stall", seconds: 45 },
    "Over HTTP/2, one packet carrying part of an image is lost. The other files on the connection stall too, though all their packets arrive. Which protocol underneath holds them back?",
    "TCP",
    ["TLS", "UDP", "DNS"],
    {
      explanation:
        "TCP, which hands over bytes only in order and knows nothing of HTTP/2's streams, so everything after the gap waits. QUIC keeps an order for each stream, so the others carry on.",
      hints: ["Which layer promises bytes in order?", "It sees one stream of bytes, not many."],
    },
  ),
  term(
    { ...VERSIONS, id: "hv-same", seconds: 35 },
    "A site moves from HTTP/1.1 to HTTP/2. How many of its methods, status codes and header names must its programs change?",
    "none of them",
    ["all of them", "only the methods", "only the status codes"],
    {
      accept: ["none", "zero", "0"],
      explanation:
        "None. The versions differ in how messages are cut up and carried, not in what they mean, so a server's code runs unchanged behind any of them.",
      hints: ["What do the versions change: what is said, or how it is carried?", "Application code runs unchanged."],
    },
  ),
  typedNumber(
    { ...VERSIONS, id: "hv-new-link", seconds: 75, difficulty: 0.25 },
    "A server is 80 ms away and back. How many milliseconds sooner does the first byte of a page arrive over HTTP/3 than over HTTP/2 with TLS 1.3, on a new connection to each?",
    80,
    {
      check: "(1 + 1 + 1) * 80 - (1 + 1) * 80",
      explanation:
        "HTTP/2 needs a round trip for TCP, one for TLS and one for the request: 240 ms. QUIC opens the connection and agrees the key in one, so HTTP/3 needs 160 ms, one round trip less.",
      hints: ["Count the round trips for each.", "QUIC does the work of two handshakes in one."],
    },
  ),
  typedOutput(
    { ...VERSIONS, id: "hv-frames", seconds: 80 },
    lines([
      'frames = [(1, "He"), (3, "Go"), (1, "llo"), (5, "ok"), (3, "od")]',
      "streams = {}",
      "for stream, data in frames:",
      '    streams[stream] = streams.get(stream, "") + data',
      "print(streams)",
    ]),
    "{1: 'Hello', 3: 'Good', 5: 'ok'}",
    {
      explanation:
        "Each frame names its stream, and frames of one stream arrive in order, so adding each to its own stream's text puts all three replies back together.",
      hints: [
        "Collect the pieces for each stream separately.",
        "A dict keeps its keys in the order they were first added.",
      ],
    },
  ),
  writes(
    { ...VERSIONS, id: "hv-sorter", difficulty: 1 },
    "Write the class `Streams`, which sorts frames into replies as an HTTP/2 client does. `frame(stream, data, end)` takes the next frame: the number of its stream, its bytes, and whether it is the last of that stream. It returns `None` while the stream goes on, and the whole reply as bytes when it ends. The attribute `open` is the sorted list of the streams begun and not yet ended. A frame for a stream that has ended raises `ValueError`.",
    {
      fileName: "streams.py",
      starterCode: `class Streams:
    def __init__(self):
        self.data = b""
        self.open = []

    def frame(self, stream, data, end):
        self.data += data
        return self.data if end else None
`,
      tests: `def test_one_stream():
    s = Streams()
    expect_equal(s.frame(1, b"Hel", False), None)
    expect_equal(s.open, [1])
    expect_equal(s.frame(1, b"lo", True), b"Hello")
    expect_equal(s.open, [])


def test_streams_that_mix():
    s = Streams()
    s.frame(5, b"a", False)
    s.frame(1, b"x", False)
    s.frame(3, b"p", False)
    expect_equal(s.open, [1, 3, 5])
    s.frame(1, b"y", False)
    expect_equal(s.frame(5, b"b", True), b"ab")
    expect_equal(s.frame(1, b"z", True), b"xyz")
    expect_equal(s.open, [3])


def test_a_reply_in_one_frame():
    expect_equal(Streams().frame(7, b"all", True), b"all")


def test_an_empty_last_frame():
    s = Streams()
    s.frame(1, b"done", False)
    expect_equal(s.frame(1, b"", True), b"done")


def test_a_frame_after_the_end():
    s = Streams()
    s.frame(1, b"done", True)
    with expect_raises(ValueError):
        s.frame(1, b"more", False)
`,
      solution: `class Streams:
    def __init__(self):
        self.parts = {}
        self.ended = set()

    @property
    def open(self):
        return sorted(self.parts)

    def frame(self, stream, data, end):
        if stream in self.ended:
            raise ValueError(f"stream {stream} has ended")
        self.parts[stream] = self.parts.get(stream, b"") + data
        if not end:
            return None
        self.ended.add(stream)
        return self.parts.pop(stream)
`,
      hints: [
        "Keep the bytes so far for each stream apart, in a dict.",
        "When a stream ends, take it out of the dict and remember that it has ended.",
        "The open streams are the dict's keys, sorted.",
      ],
    },
  ),
];

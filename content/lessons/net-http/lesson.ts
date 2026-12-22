import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "net-http",
  title: "DNS, HTTP and TLS",
  dek: "Press Enter on an address, and a page appears. Learn what happens in between: DNS turns the name into an address, TCP opens a connection, TLS proves who the server is and agrees a key no one else has, and HTTP asks for the page and gets its reply, many at a time in its later versions.",
  minutes: 60,
  teaches: [
    {
      id: "net.dns",
      title:
        "DNS: a name such as api.example.com is looked up from its right, as the root servers know who runs com, com's servers know who runs example.com, and those give the answer; a program asks a resolver, which walks that path once and keeps each answer for its time to live, in seconds, so most lookups end in a cache and a change is seen everywhere only once old answers expire; an A record holds an IPv4 address, AAAA an IPv6 one, CNAME another name to look up instead, and TXT and MX text and mail servers; questions go in single UDP datagrams to port 53; and a name that does not resolve fails before any connection is tried",
    },
    {
      id: "net.http",
      title:
        "HTTP: a client sends a request, a line with a method, a path and a version, then headers, an empty line and perhaps a body, and the server sends a response, a line with a status code, then headers and a body, each line ended by a carriage return and a newline; Content-Length or chunks say where the body ends, Content-Type what it is, and Host which site is meant; a URL holds a scheme, a host, a port, a path and a query, with awkward characters percent-encoded; status codes beginning 2 mean success, 3 look elsewhere, 4 the request is wrong and 5 the server failed; and the server remembers nothing between requests, so each carries all it needs",
    },
    {
      id: "net.tls",
      title:
        "TLS: before a byte of HTTP is sent, the server presents a certificate, its name and public key signed by an authority the client already trusts, and proves it holds the matching private key; the two then agree a secret, by an exchange in which each sends half and nobody listening can work out the whole, and encrypt everything after with it, so that no machine between can read or change it unseen; TLS 1.3 does this in one round trip and TLS 1.2 in two; what stays visible is the address, the server's name and how much is sent; and a client that skips the check of the certificate has encryption but no idea to whom it is talking",
    },
    {
      id: "net.http-versions",
      title:
        "HTTP/2 and HTTP/3: HTTP/1.1 keeps a connection open for many requests but answers them one at a time, so browsers open up to six; HTTP/2 cuts requests and responses into frames, each marked with its stream, so that many share one connection at once, with their headers compressed, but on one TCP connection a lost packet holds up every stream behind it; HTTP/3 runs over QUIC, which carries each stream over UDP with its own order, so that a loss delays only its own stream, and opens the connection and its encryption together in one round trip; the methods, headers and status codes are the same in all of them",
    },
  ],
  requires: ["net.transport", "net.sockets", "py.string-methods"],
  revisits: ["net.layers", "dm.congruences", "py.dicts", "ds.hash-tables", "py.split-join"],
  links: [
    {
      type: "applies",
      from: "net.transport",
      to: "net.http",
      note: "HTTP/1.1 is text over a TCP stream, and since the stream has no boundaries, a header says how long the body is.",
    },
    {
      type: "applies",
      from: "dm.congruences",
      to: "net.tls",
      note: "Two sides can each send a power of a number modulo a prime and reach the same secret, which nobody who saw both powers can work out in any reasonable time.",
    },
    {
      type: "contrasts",
      from: "net.transport",
      to: "net.http-versions",
      note: "TCP hands over bytes only in order, so one lost packet stalls everything on the connection; QUIC keeps an order for each stream, and the others carry on.",
    },
  ],
  tries: [
    {
      id: "nh-try-url",
      fileName: "urls.py",
      code: 'from urllib.parse import parse_qs, quote, urlsplit\n\nurl = "https://api.example.com:8443/search?q=red%20kite&page=2#results"\nparts = urlsplit(url)\nprint(parts.scheme, parts.hostname, parts.port, parts.path)\nprint(parse_qs(parts.query))\nprint(quote("50% off & more"))\n',
    },
    {
      id: "nh-try-key",
      fileName: "key_exchange.py",
      code: 'import secrets\n\n# Everyone may know these two.\np = 2**127 - 1\ng = 3\n\n# Each side picks a secret, and sends only a power of g.\na = secrets.randbelow(p)\nb = secrets.randbelow(p)\nfrom_client = pow(g, a, p)\nfrom_server = pow(g, b, p)\nprint("seen by everyone:", from_client, from_server)\n\n# Each raises what it was sent to its own secret.\nprint(pow(from_server, a, p))\nprint(pow(from_client, b, p))\n',
    },
  ],
});

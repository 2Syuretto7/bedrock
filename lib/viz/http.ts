/**
 * What the lesson on DNS, HTTP and TLS shows: every message before the
 * first byte of a page, with the clock, and how the versions of HTTP share
 * a connection between requests.
 */
import type { Message } from "./sequence";

export const HANDSHAKES = ["TCP and TLS 1.3", "TCP and TLS 1.2", "QUIC"] as const;
export type Handshake = (typeof HANDSHAKES)[number];

export type Timed = Message & {
  /** The clock, in ms, once the message has arrived. */
  at: number;
};

/** A name server's answer, near the browser, and the server itself, `trip` ms there and back. */
export const RESOLVER_TRIP = 10;

const YOU = 0;
const RESOLVER = 1;
const SERVER = 2;

/** Each message from pressing Enter to the page's first byte, for one way of opening a connection. */
export function firstRequest(kind: Handshake, trip: number, cached: boolean): Timed[] {
  let clock = 0;
  const out: Timed[] = [];
  const send = (from: number, to: number, text: string, note: string, takes: number) => {
    clock += takes;
    out.push({ from, to, text, note, at: clock });
  };
  const half = trip / 2;
  if (cached)
    send(
      YOU,
      YOU,
      "address in cache",
      "The browser looked the name up a moment ago, and its answer has not expired.",
      0,
    );
  else {
    send(
      YOU,
      RESOLVER,
      "example.com?",
      "The browser asks its resolver for the name's address, in one UDP datagram.",
      RESOLVER_TRIP / 2,
    );
    send(
      RESOLVER,
      YOU,
      "93.184.216.34",
      "The resolver knows the answer, since someone near asked before.",
      RESOLVER_TRIP / 2,
    );
  }
  if (kind === "QUIC") {
    send(
      YOU,
      SERVER,
      "QUIC: hello, key",
      "QUIC opens its connection and agrees a key with the same messages, over UDP.",
      half,
    );
    send(
      SERVER,
      YOU,
      "key, certificate",
      "The server proves its name. One round trip has opened the connection and secured it.",
      half,
    );
  } else {
    send(YOU, SERVER, "SYN", "TCP opens a connection first.", half);
    send(SERVER, YOU, "SYN, ACK", "The connection is open: one round trip gone, and nothing asked yet.", half);
    if (kind === "TCP and TLS 1.2") {
      send(YOU, SERVER, "TLS hello", "TLS 1.2 begins by agreeing which ciphers to use.", half);
      send(SERVER, YOU, "certificate", "The server proves its name.", half);
      send(YOU, SERVER, "key", "Only now does the browser send its half of the key.", half);
      send(SERVER, YOU, "finished", "TLS 1.2 took two round trips.", half);
    } else {
      send(YOU, SERVER, "TLS hello, key", "TLS 1.3 sends its half of the key with its first message.", half);
      send(
        SERVER,
        YOU,
        "key, certificate",
        "The server sends its half and proves its name: one round trip, and both have the key.",
        half,
      );
    }
  }
  send(YOU, SERVER, "GET /", "The request itself, encrypted. Nobody on the way can read its path.", half);
  send(SERVER, YOU, "200 OK, <html>", "The first byte of the page.", half);
  return out;
}

export const VERSIONS = ["HTTP/1.1, one connection", "HTTP/1.1, six connections", "HTTP/2", "HTTP/3"] as const;
export type Version = (typeof VERSIONS)[number];

/** A round trip, and how long the link takes to carry one file, in ms. */
export const TRIP = 50;
export const CARRY = 10;

export type Fetched = { file: number; asked: number; from: number; to: number };

/**
 * When each of `files` small files is asked for, begins to arrive and has
 * arrived. The link carries one file's bytes in CARRY ms, shared by all
 * that arrive together. With `lost`, one packet of the first file is lost
 * and comes a round trip later.
 */
export function waterfall(version: Version, files: number, lost: boolean): { setup: number; fetched: Fetched[] } {
  const setup = version === "HTTP/3" ? TRIP : 2 * TRIP;
  const lanes = version === VERSIONS[0] ? 1 : version === VERSIONS[1] ? Math.min(6, files) : files;
  const free = Array.from({ length: lanes }, () => setup);
  const fetched: Fetched[] = [];
  for (let start = 0; start < files; start += lanes) {
    const wave = Math.min(lanes, files - start);
    for (let lane = 0; lane < wave; lane++) {
      const asked = free[lane];
      const from = asked + TRIP;
      const late = lost && (start === 0 && lane === 0 ? true : start === 0 && version === "HTTP/2");
      const to = from + wave * CARRY + (late ? TRIP : 0);
      free[lane] = to;
      fetched.push({ file: start + lane + 1, asked, from, to });
    }
  }
  return { setup, fetched };
}

export const finished = (fetched: Fetched[]) => Math.max(...fetched.map((f) => f.to));

/**
 * Three pieces of a message sent by TCP or by UDP, with one of them lost or
 * not: what crosses the network, message by message, and what the program
 * on the other side has been given so far. Worked out from the protocols'
 * own rules: a TCP receiver acknowledges the next byte it needs and hands
 * bytes over in order, and a UDP receiver hands over what arrives.
 */
import type { Message } from "./sequence";

export const PROTOCOLS = ["TCP", "UDP"] as const;
export type Protocol = (typeof PROTOCOLS)[number];

export const PIECES = ["Hel", "lo, ", "you"] as const;
export const LOSSES = ["none", "the first", "the second", "the third"] as const;
export type Loss = (typeof LOSSES)[number];

export type Sent = Message & {
  /** What the receiving program has been given once this message has done its work. */
  given: string[];
  /** Pieces the receiver holds back until those before them arrive. */
  held: string[];
};

/** Where each piece starts in the stream, counting its first byte as 1 as the diagram does. */
const STARTS = PIECES.map((_, i) => 1 + PIECES.slice(0, i).join("").length);

export function exchange(protocol: Protocol, loss: Loss): Sent[] {
  const missing = LOSSES.indexOf(loss) - 1;
  const sent: Sent[] = [];
  const arrived = new Set<number>();
  const say = (message: Message, given: string[], held: string[]) => sent.push({ ...message, given, held });

  if (protocol === "UDP") {
    const given: string[] = [];
    PIECES.forEach((piece, i) => {
      const lost = i === missing;
      if (!lost) given.push(piece);
      say(
        {
          from: 0,
          to: 1,
          text: `"${piece}"`,
          lost,
          note: lost
            ? "The datagram is dropped on the way. Nobody notices, and nobody sends it again."
            : "The datagram arrives, and the program is given it whole, at once.",
        },
        [...given],
        [],
      );
    });
    return sent;
  }

  /** The pieces handed over so far, in order, and those waiting behind a gap. */
  const state = (): [string[], string[]] => {
    let next = 0;
    while (arrived.has(next)) next++;
    return [PIECES.slice(0, next).map(String), PIECES.filter((_, i) => i > next && arrived.has(i)).map(String)];
  };
  const wanted = () => {
    const next = state()[0].length;
    return next < PIECES.length ? STARTS[next] : 1 + PIECES.join("").length;
  };

  say({ from: 0, to: 1, text: "SYN", note: "The client asks to open a connection." }, [], []);
  say({ from: 1, to: 0, text: "SYN, ACK", note: "The server agrees, and asks the same back." }, [], []);
  say(
    {
      from: 0,
      to: 1,
      text: "ACK",
      note: "The connection is open, one round trip after the client asked. Data can follow at once.",
    },
    [],
    [],
  );
  const data = (i: number, again: boolean) => {
    const lost = i === missing && !again;
    const before = state()[0].length;
    if (!lost) arrived.add(i);
    const [given, held] = state();
    say(
      {
        from: 0,
        to: 1,
        text: `from byte ${STARTS[i]}: "${PIECES[i]}"`,
        lost,
        note: lost
          ? "The segment is dropped on the way. The client does not know yet."
          : again
            ? `Sent again. The gap is filled, so everything the server held back is handed over with it.`
            : given.length > before
              ? "It is the next byte the server needs, so its program is given it at once."
              : "It arrives after a gap, so the server holds it back: the program is given bytes only in order.",
      },
      given,
      held,
    );
  };
  PIECES.forEach((_, i) => data(i, false));
  const answer = (note: string) => {
    const [given, held] = state();
    say({ from: 1, to: 0, text: `ACK ${wanted()}`, note }, given, held);
  };
  if (missing >= 0) {
    answer(
      `The server names the next byte it needs, ${wanted()}, so the client can tell that a segment is missing there.`,
    );
    say(
      {
        from: 0,
        to: 0,
        text: "timer runs out",
        note: "No reply covers the lost segment, so the client sends it again.",
      },
      ...state(),
    );
    data(missing, true);
  }
  answer(`Every byte up to ${wanted() - 1} has arrived. The client can forget them.`);
  return sent;
}

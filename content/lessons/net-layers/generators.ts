import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, quick, retry, short, word } from "@/content/make";
import { lines, others } from "@/content/networking";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const dotted = (address: number) => [24, 16, 8, 0].map((k) => Math.floor(address / 2 ** k) % 256).join(".");
/** The first address of the prefix of this length that holds an address. */
const network = (address: number, length: number) => address - (address % 2 ** (32 - length));
const inside = (address: number, prefix: number, length: number) => network(address, length) === prefix;
const anAddress = (rng: Rng) => rng.pick([10, 172, 192, 203, 64, 151]) * 2 ** 24 + rng.int(0, 2 ** 24 - 1);

const WORDS = ["cat", "horse", "ox", "tiger", "bee", "otter", "yak", "heron", "lynx", "newt", "gecko", "emu"];
const NEIGHBOURS = ["A", "B", "C", "D"];

const templates: Generator[] = [
  // Layers and packets.
  quick({
    id: "net.layers.prefix-size",
    concept: "net.layers",
    slot: "ly-packets",
    seconds: 40,
    make(rng) {
      const length = rng.int(16, 30);
      const free = 32 - length;
      const prefix = `${dotted(network(anAddress(rng), length))}/${length}`;
      const answer = 2 ** free;
      return {
        ...number(`How many addresses does the prefix \`${prefix}\` hold?`, answer, {
          check: `__import__("ipaddress").ip_network("${prefix}").num_addresses`,
          explanation: `The prefix fixes the first ${length} of an address's 32 bits and leaves ${free} free, so it holds 2 to the power ${free}, or ${answer}, addresses.`,
          hints: [
            "An IPv4 address has 32 bits. How many does the prefix leave free?",
            "Each free bit doubles the count.",
          ],
        }),
        wrong: others(answer, [answer / 2, answer * 2, free, length * free]),
      };
    },
  }),
  quick({
    id: "net.layers.member",
    concept: "net.layers",
    slot: "ly-packets",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const length = rng.pick([12, 13, 14, 15, 18, 19, 20, 21, 22, 23]);
        const prefix = network(anAddress(rng), length);
        const size = 2 ** (32 - length);
        const answer = prefix + rng.int(1, size - 2);
        const outside = [
          prefix - 1 - rng.int(0, size - 1),
          prefix + size + rng.int(0, size - 1),
          prefix + 2 * size + 1,
        ];
        const all = [answer, ...outside];
        if (all.some((a) => a < 0 || a >= 2 ** 32) || new Set(all).size < 4) return null;
        if (all.filter((a) => inside(a, prefix, length)).length !== 1) return null;
        const text = `${dotted(prefix)}/${length}`;
        const whole = Math.floor(length / 8) * 8;
        const byte = whole / 8;
        const step = 2 ** (8 - (length % 8));
        const from = Math.floor(prefix / 2 ** (24 - whole)) % 256;
        const listed = rng.shuffle(all).map(dotted);
        return {
          ...word(
            `Which of these addresses is in \`${text}\`: ${listed.map((a) => `\`${a}\``).join(", ")}?`,
            dotted(answer),
            {
              check: `[a for a in ${JSON.stringify(listed)} if __import__("ipaddress").ip_address(a) in __import__("ipaddress").ip_network("${text}")][0]`,
              explanation: `The first ${counted(byte, "byte is", "bytes are")} fixed, and ${length % 8} bits of the next, so that byte runs from ${from} to ${from + step - 1}. Only ${dotted(answer)} fits.`,
              hints: [
                `/${length} fixes ${counted(byte, "whole byte")} and ${length % 8} bits of the next.`,
                `Which values can the byte after those take?`,
              ],
            },
          ),
          wrong: outside.map(dotted),
        };
      });
    },
  }),
  quick({
    id: "net.layers.segments",
    concept: "net.layers",
    slot: "ly-layers",
    seconds: 45,
    make(rng) {
      const kb = rng.int(3, 40) * 1000 + rng.pick([0, 200, 500, 700]);
      const most = 1460;
      const answer = Math.ceil(kb / most);
      return {
        ...number(
          `A program sends ${kb} bytes over TCP. If each packet can carry at most ${most} of them after its headers, how many packets does it take?`,
          answer,
          {
            check: `-(-${kb} // ${most})`,
            explanation: `${kb} divided by ${most} is ${(kb / most).toFixed(2)}, and the part left over still needs a packet of its own: ${answer}.`,
            hints: ["Divide, and think about what is left over.", "A packet that is not full still counts."],
          },
        ),
        wrong: others(answer, [answer - 1, answer + 1, Math.ceil(kb / 1000), Math.ceil(kb / 1024)]),
      };
    },
  }),
  short({
    id: "net.layers.route",
    concept: "net.layers",
    slot: "ly-packets",
    seconds: 90,
    difficulty: 0.75,
    make(rng) {
      return retry(() => {
        const target = 10 * 2 ** 24 + rng.int(0, 2 ** 24 - 1);
        const right = rng.pick([12, 14, 16, 18, 20]);
        const wider = right - rng.pick([4, 6]);
        const near = right + rng.pick([2, 4]);
        // A longer prefix right beside the target, which does not hold it.
        const beside =
          network(target, near) + (network(target, near) % 2 ** (33 - near) === 0 ? 1 : -1) * 2 ** (32 - near);
        const routes: [number, number][] = [
          [0, 0],
          [network(target, Math.max(8, wider)), Math.max(8, wider)],
          [network(target, right), right],
          [beside, near],
        ];
        if (inside(target, beside, near) || new Set(routes.map((r) => r.join("/"))).size < 4) return null;
        const names = rng.shuffle([...NEIGHBOURS]);
        const table = rng.shuffle(routes.map(([p, l], i) => ({ text: `${dotted(p)}/${l}`, name: names[i] })));
        const answer = names[2];
        const python = `max((__import__("ipaddress").ip_network(p).prefixlen, n) for p, n in ${JSON.stringify(
          table.map((r) => [r.text, r.name]),
        )} if __import__("ipaddress").ip_address("${dotted(target)}") in __import__("ipaddress").ip_network(p))[1]`;
        return word(
          `A router's table sends ${table.map((r) => `\`${r.text}\` to ${r.name}`).join(", ")}. Which neighbour gets a packet for \`${dotted(target)}\`? Answer with its letter.`,
          answer,
          {
            check: python,
            explanation: `Three prefixes hold the address: 0.0.0.0/0, which holds every one, ${routes
              .slice(1, 3)
              .map(([p, l]) => `${dotted(p)}/${l}`)
              .join(
                " and ",
              )}. The longest of them, /${right}, wins, so ${answer} gets it. ${dotted(beside)}/${near} is longer, but the address is not in it.`,
            hints: [
              "First cross out the prefixes that do not hold the address.",
              "Of those left, the longest prefix wins.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "net.layers.on-the-wire",
    concept: "net.layers",
    slot: "ly-layers",
    seconds: 75,
    make(rng) {
      const packets = rng.int(2, 9);
      const last = rng.int(1, 14) * 100;
      const data = (packets - 1) * 1460 + last;
      const udp = rng.int(0, 1) === 1;
      const header = udp ? 28 : 40;
      const most = 1460;
      const answer = data + packets * header;
      return number(
        `A message of ${data} bytes is cut into pieces of at most ${most} bytes. Each goes in a packet with a 20-byte IP header and ${udp ? "an 8-byte UDP" : "a 20-byte TCP"} header. How many bytes does IP carry in all, headers included?`,
        answer,
        {
          check: `${data} + ${header} * -(-${data} // ${most})`,
          explanation: `${data} bytes in pieces of ${most} makes ${packets} packets. Each adds ${header} bytes of headers, ${packets * header} in all, so IP carries ${data} + ${packets * header} = ${answer}.`,
          hints: ["How many packets does it take?", "Every packet carries both headers, even one that is not full."],
        },
      );
    },
  }),

  // TCP and UDP.
  quick({
    id: "net.transport.first-reply",
    concept: "net.transport",
    slot: "tr-tcp",
    seconds: 45,
    make(rng) {
      const trip = rng.int(2, 40) * 5;
      const work = rng.int(1, 12) * 5;
      const kind = rng.int(0, 2);
      const trips = [2, 1, 1][kind];
      const answer = trips * trip + work;
      const start = [
        "A client opens a new TCP connection, sends its request at once, and waits for the reply",
        "A client sends a request on a TCP connection it already has open, and waits for the reply",
        "A client sends its request in one UDP datagram, and waits for the reply in another",
      ][kind];
      return {
        ...number(
          `${start}. A round trip takes ${trip} ms and the server works for ${work} ms. How many milliseconds is it from the start to the reply?`,
          answer,
          {
            check: `${trips} * ${trip} + ${work}`,
            explanation:
              kind === 0
                ? `The handshake takes one round trip before the request can leave, and the request and its reply another: 2 times ${trip}, plus ${work} of work, is ${answer}.`
                : `${kind === 1 ? "The connection is open, so there is" : "UDP opens no connection, so there is"} no handshake to wait for: one round trip of ${trip}, plus ${work} of work, is ${answer}.`,
            hints: [
              "Is there a handshake to wait for first?",
              "The request and its reply take one round trip between them.",
            ],
          },
        ),
        wrong: others(answer, [
          (trips === 2 ? 1 : 2) * trip + work,
          3 * trip + work,
          trips * trip,
          trip / 2 + work,
          answer + trip,
        ]),
      };
    },
  }),
  quick({
    id: "net.transport.readable",
    concept: "net.transport",
    slot: "tr-tcp",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const size = rng.pick([100, 200, 500, 1000]);
        const count = rng.int(5, 8);
        const lost = rng.int(2, count - 1);
        const alsoLost = rng.int(0, 1) === 1 ? rng.int(lost + 1, count) : null;
        const arrived = Array.from({ length: count }, (_, i) => i + 1).filter((i) => i !== lost && i !== alsoLost);
        if (arrived.length <= lost - 1) return null;
        const answer = (lost - 1) * size;
        const wrong = others(answer, [arrived.length * size, lost * size, count * size, (count - lost) * size]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A client sends ${count} TCP segments of ${size} bytes, numbered 1 to ${count}. So far, segments ${arrived.join(", ")} have arrived. How many bytes can the program at the other end read now?`,
            answer,
            {
              check: `${size} * next(i for i in range(${count + 1}) if i + 1 not in ${JSON.stringify(arrived)})`,
              explanation: `TCP hands bytes over in order, and segment ${lost} is missing, so only the ${counted(lost - 1, "segment")} before it can be read: ${answer} bytes. What came after it is held back until it arrives.`,
              hints: ["TCP hands over bytes only in order.", "Which is the first segment missing?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "net.transport.window",
    concept: "net.transport",
    slot: "tr-stream",
    seconds: 75,
    difficulty: 0.75,
    make(rng) {
      const trip = rng.pick([10, 20, 25, 40, 50, 80, 100, 125, 200, 250]);
      const window = rng.pick([50, 64, 80, 100, 128, 200, 250, 256, 400, 500]);
      const answer = (window * 1000) / trip;
      return number(
        `A TCP receiver's window is ${window} KB, and a round trip takes ${trip} ms. However fast the link, how many KB a second can the connection carry at most?`,
        answer,
        {
          check: `${window} / (${trip} / 1000)`,
          explanation: `At most one window can be on its way in each round trip, and a second has ${1000 / trip} round trips of ${trip} ms: ${window} times ${1000 / trip} is ${answer} KB a second.`,
          hints: [
            "How much may be on its way before an acknowledgement comes back?",
            "How many round trips fit in a second?",
          ],
        },
      );
    },
  }),
  short({
    id: "net.transport.acknowledged",
    concept: "net.transport",
    slot: "tr-tcp",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const start = rng.int(1, 90) * 100 + 1;
        const sizes = Array.from({ length: rng.int(3, 5) }, () => rng.int(1, 12) * 50);
        const lost = rng.int(1, sizes.length - 1);
        const starts = sizes.map((_, i) => start + sizes.slice(0, i).reduce((a, b) => a + b, 0));
        const answer = starts[lost];
        const after = sizes.length - 1 - lost;
        if (after === 0) return null;
        return number(
          `A client sends TCP segments carrying ${sizes.join(", ")} bytes, in that order. The first byte of the first has sequence number ${start}. All of them arrive except the ${["", "second", "third", "fourth"][lost]}. Which byte's number does the receiver's acknowledgement ask for next?`,
          answer,
          {
            check: `${start} + sum(${JSON.stringify(sizes.slice(0, lost))})`,
            explanation: `The receiver acknowledges the next byte it needs, which is the first of the missing segment: ${start} + ${sizes.slice(0, lost).join(" + ")} = ${answer}. What arrived after the gap does not move it.`,
            hints: ["It asks for the first byte that is missing.", "Add up the bytes that arrived before the gap."],
          },
        );
      });
    },
  }),

  // Sockets.
  quick({
    id: "net.sockets.framed",
    concept: "net.sockets",
    slot: "so-framing",
    seconds: 50,
    make(rng) {
      const count = rng.int(2, 4);
      const words = rng.shuffle([...WORDS]).slice(0, count);
      const [code, bytes] = rng.pick([
        ["B", 1],
        [">H", 2],
        [">I", 4],
      ] as const);
      const letters = words.join("").length;
      const answer = letters + count * bytes;
      return {
        ...number("What does this program print?", answer, {
          code: lines([
            "import struct",
            "",
            'wire = b""',
            `for text in [${words.map((w) => `"${w}"`).join(", ")}]:`,
            "    data = text.encode()",
            `    wire += struct.pack("${code}", len(data)) + data`,
            "print(len(wire))",
          ]),
          run: { value: "len(wire)" },
          explanation: `Each message goes with its length in ${counted(bytes, "byte")}, so ${count} messages add ${count * bytes} to their ${letters} letters: ${answer}.`,
          hints: [`How many bytes does ${code} take?`, "Add the lengths of the words to the lengths in front of them."],
        }),
        wrong: others(answer, [
          letters,
          letters + bytes,
          letters + count * (bytes === 4 ? 2 : 4),
          answer + count,
          letters + count,
        ]),
      };
    },
  }),
  quick({
    id: "net.sockets.open",
    concept: "net.sockets",
    slot: "so-calls",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const came = rng.int(4, 30);
        const gone = rng.int(1, came - 2);
        const answer = came - gone + 1;
        const wrong = others(answer, [came - gone, came + 1, came, answer + 1]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A server listens on one port. It has accepted ${counted(came, "client")} so far, and has closed its sockets to ${gone} of them. How many sockets does its process hold open now?`,
            answer,
            {
              check: `${came} - ${gone} + 1`,
              explanation: `accept gives a new socket for each client, so ${came} - ${gone} = ${came - gone} are still open, and the listening socket, which accepts the next client, makes ${answer}.`,
              hints: ["accept gives a new socket for each client.", "Is the socket that listens still open?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "net.sockets.nth-message",
    concept: "net.sockets",
    slot: "so-framing",
    seconds: 90,
    make(rng) {
      const count = rng.int(3, 4);
      const words = rng.shuffle([...WORDS]).slice(0, count);
      const at = rng.int(2, count);
      const hex = (n: number) => n.toString(16).padStart(2, "0");
      const wire = words.map((w) => `${hex(w.length)} ${[...w].map((c) => hex(c.charCodeAt(0))).join(" ")}`).join(" ");
      const total = words.reduce((n, w) => n + w.length + 1, 0);
      const skipped = words.slice(0, at - 1).reduce((n, w) => n + w.length + 1, 0);
      return number(
        `Each message in this stream has its length before it, in one byte. The stream's bytes, in hexadecimal, are \`${wire}\`. Counting the first byte as byte 0, at which byte does message ${at} begin, with its length?`,
        skipped,
        {
          check: `(lambda b: __import__("functools").reduce(lambda i, _: i + b[i] + 1, range(${at - 1}), 0))(bytes.fromhex("${wire}"))`,
          explanation: `Byte 0 says that the first message has ${words[0].length} bytes, so the next length is at byte ${words[0].length + 1}. Going on like this through the ${total} bytes, message ${at} begins at byte ${skipped}.`,
          hints: ["Byte 0 is the first message's length.", "Skip that many bytes to reach the next length."],
        },
      );
    },
  }),
];

export const generators = generated(templates);

import "server-only";
import { amount, lines, reads, term, typedNumber, typedOutput, writes } from "@/content/networking";

const LAYERS = { concept: "net.layers", slot: "ly-layers" };
const PACKETS = { concept: "net.layers", slot: "ly-packets" };
const TCP = { concept: "net.transport", slot: "tr-tcp" };
const STREAM = { concept: "net.transport", slot: "tr-stream" };
const CALLS = { concept: "net.sockets", slot: "so-calls" };
const FRAMING = { concept: "net.sockets", slot: "so-framing" };

/** A stand-in for a socket, whose recv gives what arrives in the pieces it is told, as a network does. */
const FAKE_SOCKET = `class Pieces:
    """A socket whose bytes arrive in these pieces, and whose other end then closes."""

    def __init__(self, *pieces):
        self.pieces = list(pieces)
        self.asked = []

    def recv(self, n):
        self.asked.append(n)
        if not self.pieces:
            return b""
        piece = self.pieces.pop(0)
        if len(piece) > n:
            self.pieces.insert(0, piece[n:])
        return piece[:n]
`;

/** The questions written for The network stack, each served as written. */
export const questions = [
  // Layers and packets.
  term(
    { ...LAYERS, id: "ly-right-program" },
    "Several programs on one machine talk to the network at once. Which layer sees that each packet's bytes reach the right one?",
    "the transport layer",
    ["the link layer", "the internet layer", "the application layer"],
    {
      accept: ["transport", "transport layer"],
      explanation:
        "The transport layer, TCP or UDP, whose header carries a port for the program. IP brings the packet as far as the machine and knows nothing of what runs on it.",
      hints: ["IP finds the machine. Something else finds the program.", "It is the layer of TCP and UDP."],
    },
  ),
  term(
    { ...LAYERS, id: "ly-outermost", seconds: 35 },
    "A browser sends an HTTP request over Ethernet. Reading the frame's bytes from the first, whose header comes first?",
    "Ethernet's",
    ["HTTP's", "TCP's", "IP's"],
    {
      accept: ["Ethernet", "the Ethernet header", "the link layer's"],
      explanation:
        "Each layer puts its header in front of what the layer above hands it, so the lowest layer's is outermost: Ethernet, then IP, then TCP, then the HTTP request itself.",
      hints: ["Which layer wraps last on the way out?", "The lowest layer's header goes in front of all the rest."],
    },
  ),
  term(
    { ...PACKETS, id: "ly-full-queue" },
    "A packet reaches a router whose queue is full. What does the router do with it?",
    "drops it",
    ["sends it back", "tells the sender to wait", "splits it in two"],
    {
      accept: ["drop it", "it drops it", "drops the packet", "it is dropped", "discards it"],
      explanation:
        "It drops the packet and says nothing. IP promises only its best effort; noticing the loss and sending again is left to TCP, or to the program.",
      hints: ["What does best effort promise when there is no room?", "Nobody is told."],
    },
  ),
  term(
    { ...PACKETS, id: "ly-ttl", seconds: 25 },
    "Every router lowers one number in a packet's header by 1, and drops the packet when it reaches 0. What is the number called?",
    "its time to live",
    ["its sequence number", "its port", "its checksum"],
    {
      accept: ["time to live", "TTL", "its TTL", "hop limit"],
      explanation:
        "The time to live. Without it, two routers that each think the other is on the way would pass a packet between them for ever.",
      hints: ["It keeps a packet from circling for ever.", "Three words, often written TTL."],
    },
  ),
  term(
    { ...PACKETS, id: "ly-itself", seconds: 25 },
    "A program connects to `127.0.0.1`. Which machine does it reach?",
    "the machine itself",
    ["the nearest router", "the DNS server", "every machine nearby"],
    {
      accept: ["itself", "its own machine", "the same machine", "localhost", "this machine", "its own"],
      explanation:
        "127.0.0.1, or localhost, always means the machine the program runs on. The packets never leave it, which is why a server listening only there cannot be reached from anywhere else.",
      hints: ["Another name for it is localhost.", "The packets never leave."],
    },
  ),
  typedNumber(
    { ...PACKETS, id: "ly-headers", seconds: 75 },
    "A program sends one byte at a time over TCP, each in a packet of its own. IP's header takes 20 bytes and TCP's another 20. Of the bytes IP carries, how many in every 100 are headers? Round to a whole number.",
    98,
    {
      check: "round(100 * 40 / 41)",
      explanation:
        "Each packet carries 40 bytes of headers for 1 byte of data, so 40 of its 41 bytes are headers: 97.6 in every 100. Programs gather small writes and send them together for this reason.",
      hints: ["How many bytes is one whole packet?", "Headers over the whole, times 100."],
    },
  ),
  writes(
    { ...PACKETS, id: "ly-route" },
    'Write `next_hop(table, address)`, which chooses where a router sends a packet. `table` is a dict from prefixes, such as `"10.4.0.0/16"`, to the names of neighbours. Return the neighbour of the longest prefix that contains `address`, or `None` if no prefix does.',
    {
      fileName: "router.py",
      starterCode: `import ipaddress


def next_hop(table, address):
    """Return the neighbour that packets for address go to, or None."""
    for prefix, neighbour in table.items():
        if ipaddress.ip_address(address) in ipaddress.ip_network(prefix):
            return neighbour
`,
      tests: `TABLE = {
    "0.0.0.0/0": "internet",
    "10.0.0.0/8": "office",
    "10.4.0.0/16": "lab",
    "10.4.7.0/24": "gpus",
}


def test_the_longest_prefix_wins():
    expect_equal(next_hop(TABLE, "10.4.7.20"), "gpus")
    expect_equal(next_hop(TABLE, "10.4.8.20"), "lab")
    expect_equal(next_hop(TABLE, "10.200.0.1"), "office")


def test_the_default_route_takes_the_rest():
    expect_equal(next_hop(TABLE, "93.184.216.34"), "internet")


def test_the_order_of_the_table_does_not_matter():
    turned = dict(reversed(TABLE.items()))
    expect_equal(next_hop(turned, "10.4.7.20"), "gpus")
    expect_equal(next_hop(turned, "8.8.8.8"), "internet")


def test_no_route():
    expect_equal(next_hop({"10.0.0.0/8": "office"}, "192.168.1.1"), None)
    expect_equal(next_hop({}, "10.0.0.1"), None)


def test_a_route_to_one_address():
    expect_equal(next_hop({"10.0.0.0/8": "office", "10.0.0.5/32": "printer"}, "10.0.0.5"), "printer")
`,
      solution: `import ipaddress


def next_hop(table, address):
    """Return the neighbour that packets for address go to, or None."""
    target = ipaddress.ip_address(address)
    best = None
    for prefix, neighbour in table.items():
        network = ipaddress.ip_network(prefix)
        if target in network and (best is None or network.prefixlen > best[0]):
            best = (network.prefixlen, neighbour)
    return best[1] if best else None
`,
      hints: [
        "The first match in the table is not always the best: look at every entry.",
        "A network's prefixlen says how many bits it fixes.",
        "Keep the longest match so far, and return its neighbour at the end.",
      ],
    },
  ),
  writes(
    { ...LAYERS, id: "ly-parse", difficulty: 1 },
    'An IPv4 header is 20 bytes. Write `parse_ipv4(header)`, which returns a dict with four of its fields: `"ttl"`, the byte at offset 8; `"protocol"`, the byte at offset 9, as `"TCP"` for 6, `"UDP"` for 17 and the number itself for anything else; and `"source"` and `"destination"`, the four bytes at offsets 12 and 16, as dotted text such as `"10.4.0.9"`. Raise `ValueError` if there are fewer than 20 bytes.',
    {
      fileName: "header.py",
      starterCode: `def parse_ipv4(header):
    """Return the ttl, protocol, source and destination of an IPv4 header."""
    return {"ttl": 0, "protocol": "TCP", "source": "0.0.0.0", "destination": "0.0.0.0"}
`,
      tests: `import struct


def header(ttl, protocol, source, destination):
    start = struct.pack(">BBHHHBBH", 0x45, 0, 40, 7, 0, ttl, protocol, 0)
    return start + bytes(source) + bytes(destination)


def test_a_tcp_packet():
    found = parse_ipv4(header(64, 6, [10, 4, 0, 9], [93, 184, 216, 34]))
    expect_equal(found, {"ttl": 64, "protocol": "TCP", "source": "10.4.0.9", "destination": "93.184.216.34"})


def test_a_udp_packet_near_its_end():
    found = parse_ipv4(header(1, 17, [192, 168, 1, 255], [8, 8, 8, 8]))
    expect_equal(found, {"ttl": 1, "protocol": "UDP", "source": "192.168.1.255", "destination": "8.8.8.8"})


def test_another_protocol_keeps_its_number():
    expect_equal(parse_ipv4(header(255, 1, [127, 0, 0, 1], [127, 0, 0, 1]))["protocol"], 1)


def test_what_follows_the_header_is_left_alone():
    found = parse_ipv4(header(9, 6, [1, 2, 3, 4], [5, 6, 7, 8]) + b"GET / HTTP/1.1")
    expect_equal((found["source"], found["destination"]), ("1.2.3.4", "5.6.7.8"))


def test_too_short():
    with expect_raises(ValueError):
        parse_ipv4(bytes(19))
`,
      solution: `NAMES = {6: "TCP", 17: "UDP"}


def parse_ipv4(header):
    """Return the ttl, protocol, source and destination of an IPv4 header."""
    if len(header) < 20:
        raise ValueError(f"an IPv4 header is 20 bytes, not {len(header)}")
    return {
        "ttl": header[8],
        "protocol": NAMES.get(header[9], header[9]),
        "source": ".".join(str(b) for b in header[12:16]),
        "destination": ".".join(str(b) for b in header[16:20]),
    }
`,
      hints: [
        "Indexing bytes gives a whole number from 0 to 255.",
        "Four bytes joined with dots: slice them, turn each into text, and join.",
        "A dict with .get and a default turns 6 and 17 into names and leaves the rest.",
      ],
    },
  ),

  // TCP and UDP.
  amount(
    { ...TCP, id: "tr-handshake", seconds: 25 },
    "How many messages cross the network to open a TCP connection, before the client's first data?",
    3,
    [1, 2, 4],
    {
      explanation:
        "Three: SYN from the client, SYN and ACK together from the server, and ACK from the client, which its first data can follow at once.",
      hints: ["The name of the handshake says it.", "SYN, then SYN and ACK, then ACK."],
    },
  ),
  amount({ ...TCP, id: "tr-https", seconds: 20 }, "On which port do servers wait for HTTPS?", 443, [80, 22, 53], {
    explanation: "443. Port 80 is HTTP without encryption, 22 is SSH and 53 is DNS.",
    hints: ["It is not 80, which is plain HTTP.", "Three digits."],
  }),
  term(
    { ...TCP, id: "tr-whole" },
    "Which transport protocol gives the program each message exactly as one send made it, or not at all?",
    "UDP",
    ["TCP", "IP", "HTTP"],
    {
      accept: ["User Datagram Protocol"],
      explanation:
        "UDP: one send is one datagram, which arrives whole or is lost. TCP carries a stream of bytes and keeps no trace of where one send ended.",
      hints: [
        "One of the two transport protocols joins and splits what it is given.",
        "Its messages are called datagrams.",
      ],
    },
  ),
  term(
    { ...TCP, id: "tr-in-order", seconds: 35 },
    "Segments of a TCP connection arrive out of order. What does the receiver use to put their bytes in the right place?",
    "their sequence numbers",
    ["their arrival times", "their checksums", "their ports"],
    {
      accept: ["sequence numbers", "the sequence number", "the sequence numbers", "sequence number"],
      explanation:
        "Every byte of the stream has a sequence number, and a segment carries that of its first byte. The receiver puts bytes in that order and holds back what follows a gap.",
      hints: ["Each byte in the stream is numbered.", "What does a segment's header say about its first byte?"],
    },
  ),
  term(
    { ...TCP, id: "tr-same-server", seconds: 40 },
    "Two tabs on one laptop each open a TCP connection to port 443 of the same server. What differs between the two connections?",
    "the client's port",
    ["the server's port", "the client's address", "the server's address"],
    {
      accept: ["client port", "the client port", "the laptop's port", "the source port", "source port"],
      explanation:
        "Both addresses and the server's port are the same, so the client's port, which its operating system picks afresh for each connection, tells them apart.",
      hints: ["A connection is known by two addresses and two ports.", "Three of the four are the same here."],
    },
  ),
  term(
    { ...STREAM, id: "tr-window", seconds: 35 },
    "A receiver is slow to read, and its buffer fills. What does it send that makes the sender slow down?",
    "a smaller receive window",
    ["a larger sequence number", "a lower time to live", "a new port number"],
    {
      accept: ["a smaller window", "smaller window", "its receive window", "the receive window", "receive window"],
      explanation:
        "Each acknowledgement says how much room is left, the receive window. A sender never has more than that on its way, so a window of 0 stops it until the program reads.",
      hints: [
        "The receiver says how many more bytes it has room for.",
        "It is a number of bytes in every acknowledgement.",
      ],
    },
  ),
  typedNumber(
    { ...STREAM, id: "tr-few-reads", seconds: 60 },
    "A client calls `sendall` four times over TCP, with 50 bytes each time. What is the fewest calls of `recv(4096)` that could give the server all 200 bytes?",
    1,
    {
      explanation:
        "One. TCP keeps no trace of the four sends, so all 200 bytes may be waiting together when the server first reads. They could also take many calls, in pieces of any size.",
      hints: [
        "Does recv know how many times sendall was called?",
        "What if everything has arrived before the server reads?",
      ],
    },
  ),
  writes(
    { ...TCP, id: "tr-reassemble", difficulty: 1 },
    'Write the class `Reassembler`, a TCP receiver\'s side of the stream. `Reassembler(start)` expects the byte numbered `start` first. `receive(seq, data)` takes a segment whose first byte is numbered `seq`, and returns the bytes that can now be handed to the program, in order: `b""` while there is a gap before them. A segment may come twice, and bytes already handed over are never given again. The attribute `next` is the number of the next byte it needs, which a real receiver would acknowledge.',
    {
      fileName: "reassembler.py",
      starterCode: `class Reassembler:
    def __init__(self, start):
        self.next = start

    def receive(self, seq, data):
        self.next += len(data)
        return data
`,
      tests: `def test_in_order():
    r = Reassembler(1)
    expect_equal(r.receive(1, b"Hel"), b"Hel")
    expect_equal(r.receive(4, b"lo"), b"lo")
    expect_equal(r.next, 6)


def test_a_gap_is_held_back():
    r = Reassembler(1)
    expect_equal(r.receive(4, b"lo, "), b"")
    expect_equal(r.next, 1)
    expect_equal(r.receive(8, b"you"), b"")
    expect_equal(r.receive(1, b"Hel"), b"Hello, you")
    expect_equal(r.next, 11)


def test_a_segment_twice():
    r = Reassembler(100)
    expect_equal(r.receive(100, b"abc"), b"abc")
    expect_equal(r.receive(100, b"abc"), b"")
    expect_equal(r.next, 103)
    expect_equal(r.receive(106, b"xy"), b"")
    expect_equal(r.receive(106, b"xy"), b"")
    expect_equal(r.receive(103, b"def"), b"defxy")
    expect_equal(r.next, 108)


def test_only_some_of_the_gaps_fill():
    r = Reassembler(0)
    expect_equal(r.receive(4, b"cc"), b"")
    expect_equal(r.receive(8, b"ee"), b"")
    expect_equal(r.receive(0, b"aabb"), b"aabbcc")
    expect_equal(r.next, 6)
    expect_equal(r.receive(6, b"dd"), b"ddee")
`,
      solution: `class Reassembler:
    def __init__(self, start):
        self.next = start
        self.held = {}

    def receive(self, seq, data):
        if seq >= self.next:
            self.held[seq] = data
        ready = b""
        while self.next in self.held:
            piece = self.held.pop(self.next)
            ready += piece
            self.next += len(piece)
        return ready
`,
      hints: [
        "Keep the segments that came early, by the number of their first byte.",
        "After each arrival, hand over held segments for as long as one starts at self.next.",
        "A segment that starts before self.next has been handed over already.",
      ],
    },
  ),

  // Sockets.
  term(
    { ...CALLS, id: "so-accept" },
    "A server's socket is bound and listening. Which method waits for the next client and gives a new socket for it?",
    "accept",
    ["connect", "listen", "recv"],
    {
      accept: ["accept()", "server.accept()", ".accept()"],
      explanation:
        "accept waits for a client and returns a new socket for that one connection, with the client's address. The listening socket stays as it is, to accept the next.",
      hints: ["The client's half is connect.", "The server takes the connection it is offered."],
    },
  ),
  term(
    { ...CALLS, id: "so-closed", seconds: 35 },
    "A TCP client has sent all it had and closed its socket. The server has read everything. What does its next `recv(1024)` give?",
    "an empty bytes object",
    ["None", "a TimeoutError", "1024 zero bytes"],
    {
      accept: ["empty bytes", 'b""', "b''", "empty bytes object", "no bytes", "an empty bytes"],
      explanation:
        "An empty bytes object, which means the other end has closed and nothing more will come. A loop that forgets to check for it spins for ever, reading nothing.",
      hints: [
        "It is how a stream says it has ended, as reading a file past its end does.",
        "It is of the same type as any other result of recv.",
      ],
    },
  ),
  term(
    { ...CALLS, id: "so-sendall", seconds: 25 },
    "`send` may take only some of the bytes it is given, and returns how many. Which method keeps going until every byte has been taken?",
    "sendall",
    ["sendto", "recv", "connect"],
    {
      accept: ["sendall()", "sock.sendall", ".sendall()"],
      explanation:
        "sendall calls send again with what is left until the operating system has every byte. A program that uses send alone must look at the count it returns.",
      hints: ["Its name says that nothing is left out.", "send, and one more word."],
    },
  ),
  term(
    { ...CALLS, id: "so-descriptor", seconds: 30 },
    "On Linux, what does the operating system give a process to stand for a socket, just as it does for an open file or a pipe?",
    "a file descriptor",
    ["a process id", "a port number", "a memory address"],
    {
      accept: ["file descriptor", "a descriptor", "an fd", "fd"],
      explanation:
        "A file descriptor, a small whole number. So read, write and close work on a connection, and an event loop can watch files, pipes and sockets alike.",
      hints: ["Opening a file gives the same thing.", "A small whole number, such as 3."],
    },
  ),
  term(
    { ...FRAMING, id: "so-refused", seconds: 35 },
    "A client connects to a machine that is up, on a port where no program is listening. Which error does Python raise, almost at once?",
    "ConnectionRefusedError",
    ["TimeoutError", "ConnectionResetError", "FileNotFoundError"],
    {
      explanation:
        "The machine answers that nobody is there, and Python raises ConnectionRefusedError. A TimeoutError means that nothing answered at all: the machine is down, or a firewall drops the packets.",
      hints: ["The machine does answer, and says no.", "Connection, then what the machine did to it, then Error."],
    },
  ),
  reads(
    { ...FRAMING, id: "so-wire", seconds: 50 },
    lines(["import struct", "", 'data = "hi".encode()', 'print(struct.pack(">I", len(data)) + data)']),
    "b'\\x00\\x00\\x00\\x02hi'",
    ["b'\\x02\\x00\\x00\\x00hi'", "b'\\x02hi'", "b'2hi'"],
    {
      explanation:
        "The length, 2, goes first as four bytes, most significant first, so its 2 is the last of the four. Then come the message's own two bytes.",
      hints: ["How many bytes does I take?", "> puts the most significant byte first."],
    },
  ),
  typedOutput(
    { ...FRAMING, id: "so-sizes", seconds: 90 },
    lines([
      "import io",
      "",
      'stream = io.BytesIO(b"\\x03cat\\x05horse\\x02ox")',
      "sizes = []",
      "while head := stream.read(1):",
      "    sizes.append(len(stream.read(head[0])))",
      "print(sizes)",
    ]),
    "[3, 5, 2]",
    {
      explanation:
        "Each message has its length before it in one byte. The loop reads that byte, then as many bytes as it says, until reading gives nothing: 3, 5 and 2.",
      hints: ["What is head[0] for the first message?", "Each read starts where the last one ended."],
    },
  ),
  writes(
    { ...FRAMING, id: "so-exactly" },
    "`recv` gives whatever has arrived, so a program that needs exactly `n` bytes must keep asking. Write `recv_exactly(sock, n)`, which calls `sock.recv` until it has `n` bytes and returns them, never asking for more than it still needs, since what follows belongs to the next message. If the other end closes first, raise `ConnectionError`.",
    {
      fileName: "exactly.py",
      starterCode: `def recv_exactly(sock, n):
    """Return exactly n bytes from the socket."""
    return sock.recv(n)
`,
      tests: `${FAKE_SOCKET}

def test_all_at_once():
    expect_equal(recv_exactly(Pieces(b"hello"), 5), b"hello")


def test_in_many_pieces():
    expect_equal(recv_exactly(Pieces(b"h", b"el", b"lo"), 5), b"hello")
    expect_equal(recv_exactly(Pieces(b"ab", b"cd", b"ef"), 6), b"abcdef")


def test_what_follows_is_left_for_the_next_message():
    sock = Pieces(b"hel", b"lo, you")
    expect_equal(recv_exactly(sock, 5), b"hello")
    expect_equal(recv_exactly(sock, 5), b", you")


def test_it_never_asks_for_more_than_it_needs():
    sock = Pieces(b"abc", b"de")
    recv_exactly(sock, 5)
    expect_equal(sock.asked, [5, 2])


def test_closed_too_soon():
    with expect_raises(ConnectionError):
        recv_exactly(Pieces(b"hel"), 5)


def test_no_bytes_at_all():
    expect_equal(recv_exactly(Pieces(), 0), b"")
`,
      solution: `def recv_exactly(sock, n):
    """Return exactly n bytes from the socket."""
    data = b""
    while len(data) < n:
        piece = sock.recv(n - len(data))
        if not piece:
            raise ConnectionError(f"closed after {len(data)} of {n} bytes")
        data += piece
    return data
`,
      hints: [
        "Loop until there are n bytes, adding each piece to what you have.",
        "Ask for only what is still missing.",
        "An empty piece means that nothing more will ever come.",
      ],
    },
  ),
  writes(
    { ...FRAMING, id: "so-lines", difficulty: 1 },
    "Many protocols end each message with a newline. Write the class `LineBuffer`, whose `feed(data)` takes the next bytes to arrive, in pieces of any size, and returns a list of the lines completed by them, as text without their newlines. Keep an unfinished line until the rest of it comes. A letter's bytes may themselves be split between two pieces.",
    {
      fileName: "line_buffer.py",
      starterCode: `class LineBuffer:
    def feed(self, data):
        return data.decode().split("\\n")
`,
      tests: `def test_one_whole_line():
    expect_equal(LineBuffer().feed(b"hello\\n"), ["hello"])


def test_a_line_in_pieces():
    buffer = LineBuffer()
    expect_equal(buffer.feed(b"he"), [])
    expect_equal(buffer.feed(b"llo"), [])
    expect_equal(buffer.feed(b"\\nyou"), ["hello"])
    expect_equal(buffer.feed(b"\\n"), ["you"])


def test_several_lines_at_once():
    buffer = LineBuffer()
    expect_equal(buffer.feed(b"a\\nb\\n\\nc"), ["a", "b", ""])
    expect_equal(buffer.feed(b"d\\n"), ["cd"])


def test_a_letter_split_between_pieces():
    buffer = LineBuffer()
    data = "naïve\\n".encode()
    expect_equal(buffer.feed(data[:3]), [])
    expect_equal(buffer.feed(data[3:]), ["naïve"])


def test_two_buffers_keep_apart():
    a, b = LineBuffer(), LineBuffer()
    a.feed(b"one ")
    expect_equal(b.feed(b"two\\n"), ["two"])
    expect_equal(a.feed(b"line\\n"), ["one line"])
`,
      solution: `class LineBuffer:
    def __init__(self):
        self.rest = b""

    def feed(self, data):
        *whole, self.rest = (self.rest + data).split(b"\\n")
        return [line.decode() for line in whole]
`,
      hints: [
        "Keep the bytes after the last newline until the next call.",
        "Splitting on the newline leaves the unfinished line last, or nothing when the data ends with a newline.",
        "Decode only whole lines: half a letter's bytes cannot be decoded.",
      ],
    },
  ),
];

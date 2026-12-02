import "server-only";
import { two, WORDS } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const py = (b: boolean) => (b ? "True" : "False");
const title = (s: string) => s.replace(/[a-z]+/g, (w) => w[0].toUpperCase() + w.slice(1));
const NAMES = ["ada lovelace", "alan turing", "grace hopper", "claude shannon", "katherine johnson", "emmy noether", "john von neumann", "srinivasa ramanujan"];
const DOMAINS = ["example.com", "lab.org", "data.net", "mail.in"];

/** Questions on Methods, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.methods.chain",
    concept: "py.methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "me-chain",
    version: "1",
    make(rng) {
      const name = rng.pick(NAMES);
      const pad = " ".repeat(rng.int(1, 3));
      const joiner = rng.pick(["_", "-", "."]);
      const lines = rng.shuffle([
        { code: "print(name.strip().title())", out: title(name) },
        { code: "print(name.strip().upper())", out: name.toUpperCase() },
        { code: `print(name.strip().replace(" ", "${joiner}"))`, out: name.split(" ").join(joiner) },
      ]).slice(0, 2);
      const unchanged = rng.next() < 0.5;
      const code = `name = "${pad}${name}${pad}"\n${unchanged ? "name.upper()\n" : ""}${lines.map((l) => l.code).join("\n")}\n`;
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation: `A method is called on a value with a dot and brackets, and each string method gives back a new string, so methods chain from left to right.${unchanged ? " The line name.upper() builds a capitalised copy and throws it away: strings never change, so name is untouched." : ""}`,
        hints: ["Apply the methods from left to right.", "A method never changes the string it is called on; only an assignment keeps its result."],
      };
    },
  },
  {
    id: "py.string-methods.toolbox",
    concept: "py.string-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "me-strip",
    version: "1",
    make(rng) {
      const [word, other] = two(rng, WORDS);
      const letters = [...new Set(word)];
      const c = rng.pick(letters);
      const missing = rng.pick([..."qxzjw"].filter((l) => !word.includes(l)));
      const piece = word.slice(1, 3);
      const prefix = word.slice(0, rng.int(1, 3));
      const count = word.split(c).length - 1;
      const lines = rng.shuffle([
        { code: `print(s.count("${c}"), s.find("${c}"))`, out: `${count} ${word.indexOf(c)}` },
        { code: `print(s.find("${piece}"), s.find("${missing}"))`, out: `${word.indexOf(piece)} -1` },
        { code: `print(s.replace("${c}", "${c.toUpperCase()}"))`, out: word.split(c).join(c.toUpperCase()) },
        { code: `print(s.startswith("${prefix}"), s.endswith("${other.slice(-2)}"))`, out: `True ${py(word.endsWith(other.slice(-2)))}` },
        { code: `print(s.isdigit(), "${rng.int(10, 999)}".isdigit())`, out: "False True" },
      ]).slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `s = "${word}"\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "count gives how many times a piece appears; find gives the index where it first starts, counting from 0, or −1 when it is missing; replace swaps every match; startswith, endswith and isdigit answer with True or False.",
        hints: ["Indexes count from 0.", "find gives −1 when the piece is not there."],
      };
    },
  },
  {
    id: "py.membership.in",
    concept: "py.membership",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "me-digits",
    version: "1",
    make(rng) {
      const user = rng.pick(WORDS);
      const domain = rng.pick(DOMAINS);
      const email = `${user}@${domain}`;
      const inside = user.slice(1, 4);
      const capital = user[0].toUpperCase();
      const absent = rng.pick(["@@", ".co.uk", "_", "zz"]);
      const lines = rng.shuffle([
        { code: `print("@" in email, "${inside}" in email)`, out: "True True" },
        { code: `print("${capital}" in email, "${capital}" in email.upper())`, out: "False True" },
        { code: `print("${absent}" not in email, "${domain}" not in email)`, out: "True False" },
      ]);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `email = "${email}"\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "piece in text is True when the piece appears anywhere in the text, and not in is its opposite. It is exact about case, so a capital letter is not found in small letters.",
        hints: ["Look for each piece in the address, character by character.", "Is in exact about capitals?"],
      };
    },
  },
];

export const generators = generated(templates);

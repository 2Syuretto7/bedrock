import "server-only";
import { choice, number, output, program, pyText, quick, short, slow, withTries, word } from "@/content/make";
import { prints, stops, two, WORDS } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const py = (b: boolean) => (b ? "True" : "False");
const title = (s: string) => s.replace(/[a-z]+/g, (w) => w[0].toUpperCase() + w.slice(1));
const NAMES = [
  "ada lovelace",
  "alan turing",
  "grace hopper",
  "claude shannon",
  "katherine johnson",
  "emmy noether",
  "john von neumann",
  "srinivasa ramanujan",
];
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
      const lines = rng
        .shuffle([
          { code: "print(name.strip().title())", out: title(name) },
          { code: "print(name.strip().upper())", out: name.toUpperCase() },
          { code: `print(name.strip().replace(" ", "${joiner}"))`, out: name.split(" ").join(joiner) },
        ])
        .slice(0, 2);
      const unchanged = rng.next() < 0.5;
      const code = `name = "${pad}${name}${pad}"\n${unchanged ? "name.upper()\n" : ""}${lines.map((l) => l.code).join("\n")}\n`;
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation: `A method is called on a value with a dot and brackets, and each string method gives back a new string, so methods chain from left to right.${unchanged ? " The line name.upper() builds a capitalised copy and throws it away: strings never change, so name is untouched." : ""}`,
        hints: [
          "Apply the methods from left to right.",
          "A method never changes the string it is called on; only an assignment keeps its result.",
        ],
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
      const lines = rng
        .shuffle([
          { code: `print(s.count("${c}"), s.find("${c}"))`, out: `${count} ${word.indexOf(c)}` },
          { code: `print(s.find("${piece}"), s.find("${missing}"))`, out: `${word.indexOf(piece)} -1` },
          { code: `print(s.replace("${c}", "${c.toUpperCase()}"))`, out: word.split(c).join(c.toUpperCase()) },
          {
            code: `print(s.startswith("${prefix}"), s.endswith("${other.slice(-2)}"))`,
            out: `True ${py(word.endsWith(other.slice(-2)))}`,
          },
          { code: `print(s.isdigit(), "${rng.int(10, 999)}".isdigit())`, out: "False True" },
        ])
        .slice(0, 3);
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

const lines = (xs: string[]) => xs.join("\n") + "\n";
type Row = { code: string; out: string };
const run = (rows: Row[]) => ({
  code: lines(rows.map((r) => `print(${r.code})`)),
  out: rows.map((r) => r.out).join("\n"),
});
const EXTENSIONS = ["csv", "txt", "png", "json", "py"];
const count = (text: string, piece: string) => text.split(piece).length - 1;
/** A word with one letter made a capital, so case matters. */
const capitalised = (word: string) => word[0].toUpperCase() + word.slice(1);

const more: Generator[] = [
  // Methods.
  quick({
    id: "py.methods.call-or-keep",
    concept: "py.methods",
    slot: "me-unchanged",
    difficulty: -0.5,
    make(rng) {
      const word = rng.pick(WORDS);
      const form = rng.pick([
        { code: `word.upper\nprint(word)`, right: prints(word) },
        { code: `word.upper()\nprint(word)`, right: prints(word) },
        { code: `word = word.upper()\nprint(word)`, right: prints(word.toUpperCase()) },
        { code: `print(word.upper())`, right: prints(word.toUpperCase()) },
      ]);
      return choice(
        rng,
        "What happens when this runs?",
        form.right,
        [prints(word), prints(word.toUpperCase()), stops("SyntaxError"), stops("TypeError")],
        {
          code: `word = "${word}"\n${form.code}\n`,
          run: "stdout",
          explanation:
            "Without brackets a method is not called at all. With them, upper builds a new string in capitals, but the string word names never changes: only an assignment, or printing the result straight away, keeps the new string.",
          hints: ["Is the method called? Look for the brackets.", "Does anything give word a new value?"],
        },
      );
    },
  }),
  quick({
    id: "py.methods.chain-two",
    concept: "py.methods",
    slot: "me-chain",
    make(rng) {
      const name = rng.pick(NAMES);
      const pad = " ".repeat(rng.int(1, 3));
      const joiner = rng.pick(["_", "-", "+"]);
      const letter = rng.pick([...new Set(name.replace(/ /g, ""))]);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `s.strip().upper()`, out: name.toUpperCase() },
            { code: `s.strip().replace(" ", "${joiner}")`, out: name.split(" ").join(joiner) },
            {
              code: `s.upper().count("${letter.toUpperCase()}")`,
              out: String(count(name.toUpperCase(), letter.toUpperCase())),
            },
            { code: `s.strip().title()`, out: title(name) },
          ])
          .slice(0, 3),
      );
      return output(`s = "${pad}${name}${pad}"\n${code}`, out, {
        explanation:
          "A chain runs left to right: each method is called on the string the one before it gave back. strip takes off the spaces at the ends, and the next method works on what is left.",
        hints: [
          "Do the first method, then call the next on its result.",
          "Spaces in the middle are not touched by strip.",
        ],
      });
    },
  }),
  quick({
    id: "py.methods.unchanged",
    concept: "py.methods",
    slot: "me-unchanged",
    make(rng) {
      const base = rng.pick(NAMES);
      const name = rng.pick([base, title(base), base.toUpperCase()]);
      const t = rng.pick(["upper", "lower", "title"] as const);
      const shown = t === "upper" ? name.toUpperCase() : t === "lower" ? name.toLowerCase() : title(name.toLowerCase());
      return output(`s = "${name}"\ns.${t}()\nt = s.${t}()\nprint(s)\nprint(t)\n`, `${name}\n${shown}`, {
        explanation: `s.${t}() builds a new string. On the second line nothing keeps it, so it is lost; on the third, t keeps it. s itself never changes.`,
        hints: ["Does the second line change s?", "Which name keeps the new string?"],
      });
    },
  }),
  quick({
    id: "py.methods.order",
    concept: "py.methods",
    slot: "me-chain",
    make(rng) {
      const word = capitalised(rng.pick(WORDS));
      const c = word[0].toLowerCase();
      const { code, out } = run(
        rng
          .shuffle([
            { code: `s.count("${c}")`, out: String(count(word, c)) },
            { code: `s.lower().count("${c}")`, out: String(count(word.toLowerCase(), c)) },
            { code: `s.upper().find("${c}")`, out: "-1" },
            { code: `s.lower().find("${c}")`, out: String(word.toLowerCase().indexOf(c)) },
          ])
          .slice(0, 3),
      );
      return output(`s = "${word}"\n${code}`, out, {
        explanation: `${word} starts with a capital ${word[0]}, and count and find are exact about case. Calling lower first makes every letter small, so the capital is found too; calling upper first leaves no small ${c} at all.`,
        hints: ["Work out the string each chain starts from.", "Is a capital the same character as its small letter?"],
      });
    },
  }),
  quick({
    id: "py.methods.length",
    concept: "py.methods",
    slot: "me-chain",
    make(rng) {
      const word = rng.pick(WORDS) + (rng.next() < 0.5 ? ` ${rng.pick(WORDS)}` : String(rng.int(1, 99)));
      const [left, right] = [rng.int(0, 4), rng.int(1, 4)];
      const s = `${" ".repeat(left)}${word}${" ".repeat(right)}`;
      return number(`\`s = "${s}"\`. What is \`len(s.strip())\`?`, word.length, {
        explanation: `strip takes off the ${left + right} spaces at the ends, leaving "${word}", which has ${word.length} characters.`,
        hints: ["What is left after strip?", "Count the characters in what is left."],
        check: `len("${s}".strip())`,
      });
    },
  }),
  short({
    id: "py.methods.trace",
    seconds: 150,
    concept: "py.methods",
    slot: "me-chain",
    make(rng) {
      const name = rng.pick(NAMES);
      const joiner = rng.pick(["_", "-", "."]);
      const second = rng.pick(name.split(" "));
      return output(
        `s = "  ${name} "\ns = s.strip()\nt = s.title()\ns = s.replace(" ", "${joiner}")\nprint(s)\nprint(t)\nprint(t.find("${capitalised(second)}"))\n`,
        `${name.split(" ").join(joiner)}\n${title(name)}\n${title(name).indexOf(capitalised(second))}`,
        {
          explanation: `s becomes the stripped name, and t keeps its title-case copy. Replacing the spaces in s makes a new string for s, but t still holds what it was given. In t, ${capitalised(second)} starts at index ${title(name).indexOf(capitalised(second))}.`,
          hints: ["Follow s and t line by line.", "Does changing s later change t?"],
        },
      );
    },
  }),
  slow({
    id: "py.methods.fix-lost",
    concept: "py.methods",
    slot: "me-write-greet",
    make(rng) {
      const word = rng.pick(WORDS) + (rng.next() < 0.5 ? String(rng.int(2, 99)) : "");
      const pad = " ".repeat(rng.int(1, 3));
      return program(
        `This program should print \`[${word}]\` with no spaces inside the brackets, but the spaces are still there. Fix it so \`name\` itself ends up without them.`,
        {
          fileName: "tidy.py",
          starterCode: `name = "${pad}${word}${pad}"\nname.strip()\nprint(f"[{name}]")\n`,
          tests: `def test_name():\n    expect_equal(name, "${word}")\n\n\ndef test_line():\n    expect_equal(output(), "[${word}]\\n")\n`,
        },
        `name = "${pad}${word}${pad}"\nname = name.strip()\nprint(f"[{name}]")\n`,
        ["Does name.strip() change name?", "Keep the new string by giving the name to it."],
      );
    },
  }),
  slow({
    id: "py.methods.write-slug",
    concept: "py.methods",
    slot: "me-write-greet",
    make(rng) {
      const [w1, w2] = two(rng, WORDS);
      const w3 = rng.pick(["notes", "results", "draft", "summary", "plan"]);
      const raw = `  ${capitalised(w1)} ${w2.toUpperCase()} ${w3} `;
      const slug = `${w1}-${w2}-${w3}`;
      return program(
        "Set `slug` to the title with the spaces at its ends removed, in small letters, and with each space in the middle replaced by a dash, then print it.",
        {
          fileName: "slug.py",
          starterCode: `title = "${raw}"\n`,
          tests: withTries(
            `def test_title_unchanged():\n    expect_equal(title, "${raw}")\n\n\ndef test_slug():\n    expect_equal(slug, "${slug}")\n\n\ndef test_line():\n    expect_equal(output(), "${slug}\\n")\n`,
            [" One ", "Deep Learning Course Notes   ", `${w2} ${w1}`].map((t) => {
              const made = t.trim().toLowerCase().split(" ").join("-");
              return { set: { title: pyText(t) }, names: { slug: pyText(made) }, prints: `${made}\n` };
            }),
          ),
        },
        `title = "${raw}"\nslug = title.strip().lower().replace(" ", "-")\nprint(slug)\n`,
        [
          "Three methods do it: one for the ends, one for the case, one for the spaces.",
          "Chain them, so each works on the result of the one before.",
        ],
      );
    },
  }),

  // Everyday string methods.
  quick({
    id: "py.string-methods.case",
    concept: "py.string-methods",
    slot: "me-case",
    difficulty: -0.5,
    make(rng) {
      const name = rng.pick(NAMES);
      const mixed = name
        .split(" ")
        .map((w, i) => (i === 0 ? w.toUpperCase() : w))
        .join(" ");
      const { code, out } = run(
        rng.shuffle([
          { code: "s.upper()", out: mixed.toUpperCase() },
          { code: "s.lower()", out: mixed.toLowerCase() },
          { code: "s.title()", out: title(mixed.toLowerCase()) },
        ]),
      );
      return output(`s = "${mixed}"\n${code}`, out, {
        explanation:
          "upper makes every letter a capital and lower makes every letter small. title gives each word a capital first letter and makes the rest small, whatever they were.",
        hints: ["Which letters does each method change?", "title makes the rest of each word small."],
      });
    },
  }),
  quick({
    id: "py.string-methods.find-count",
    concept: "py.string-methods",
    slot: "me-strip",
    make(rng) {
      const [w1, w2] = two(rng, WORDS);
      const s = `${w1} ${w2} ${w1}`;
      const { code, out } = run(
        rng
          .shuffle([
            { code: `s.count("${w1}")`, out: String(count(s, w1)) },
            { code: `s.find("${w2}")`, out: String(s.indexOf(w2)) },
            { code: `s.find("${w1}")`, out: String(s.indexOf(w1)) },
            { code: `s.count(" ")`, out: "2" },
          ])
          .slice(0, 3),
      );
      return output(`s = "${s}"\n${code}`, out, {
        explanation: `count gives how many times the piece appears. find gives the index where it first starts, counting from 0: ${w2} starts just after "${w1} ", at index ${w1.length + 1}.`,
        hints: ["find gives only the first place a piece starts.", "Count the characters before it, spaces included."],
      });
    },
  }),
  quick({
    id: "py.string-methods.ends",
    concept: "py.string-methods",
    slot: "me-strip",
    make(rng) {
      const [word, ext] = [rng.pick(WORDS), rng.pick(EXTENSIONS)];
      const other = rng.pick(EXTENSIONS.filter((e) => e !== ext));
      const name = `${word}.${ext}`;
      const { code, out } = run(
        rng
          .shuffle([
            { code: `name.endswith(".${ext}")`, out: "True" },
            { code: `name.endswith(".${other}")`, out: "False" },
            { code: `name.endswith(".${ext.toUpperCase()}")`, out: "False" },
            { code: `name.startswith("${word.slice(0, 3)}")`, out: "True" },
            { code: `name.upper().endswith(".${ext.toUpperCase()}")`, out: "True" },
          ])
          .slice(0, 3),
      );
      return output(`name = "${name}"\n${code}`, out, {
        explanation:
          "startswith and endswith answer True or False, and like ==, they are exact about case: a capital is a different character.",
        hints: ["Compare the start or the end, character by character.", "Is .CSV the same as .csv?"],
      });
    },
  }),
  short({
    id: "py.string-methods.parse",
    seconds: 135,
    concept: "py.string-methods",
    slot: "me-strip",
    make(rng) {
      const key = rng.pick(["steps", "epochs", "batch", "layers", "heads"]);
      const value = rng.int(2, 512);
      const sep = rng.pick(["=", ":"]);
      const s = `${key}${sep}${value}`;
      return output(
        `s = "${s}"\ni = s.find("${sep}")\nprint(i)\nprint(s[:i])\nprint(int(s[i + 1:]) * 2)\n`,
        `${key.length}\n${key}\n${value * 2}`,
        {
          explanation: `find gives the index of the ${sep}, ${key.length}. Everything before it is the name, and everything after it is the number as text, which int turns into ${value}.`,
          hints: [`At which index is the ${sep}?`, "s[:i] stops before index i, and s[i + 1:] starts just after it."],
        },
      );
    },
  }),
  slow({
    id: "py.string-methods.write-replace",
    concept: "py.string-methods",
    slot: "me-write-greet",
    make(rng) {
      const [w1, w2] = two(rng, WORDS);
      const [old, fresh] = rng.pick([
        ["color", "colour"],
        ["meter", "metre"],
        ["center", "centre"],
        ["organize", "organise"],
      ]);
      const text = `the ${w1} ${old} and the ${w2} ${old}`;
      const fixed = text.split(old).join(fresh);
      return program(
        `A report must use Indian spelling. Set \`fixed\` to the text with every \`${old}\` replaced by \`${fresh}\`, then print it.`,
        {
          fileName: "spelling.py",
          starterCode: `text = "${text}"\n`,
          tests: withTries(
            `def test_text_unchanged():\n    expect_equal(text, "${text}")\n\n\ndef test_fixed():\n    expect_equal(fixed, "${fixed}")\n\n\ndef test_line():\n    expect_equal(output(), "${fixed}\\n")\n`,
            [`${old}`, `no ${fresh} here`, `${old}${old} ${w2}`].map((t) => {
              const made = t.split(old).join(fresh);
              return { set: { text: pyText(t) }, names: { fixed: pyText(made) }, prints: `${made}\n` };
            }),
          ),
        },
        `text = "${text}"\nfixed = text.replace("${old}", "${fresh}")\nprint(fixed)\n`,
        ["One method swaps every match at once.", "replace takes the old piece and the new piece."],
      );
    },
  }),
  slow({
    id: "py.string-methods.write-is-csv",
    concept: "py.string-methods",
    slot: "me-write-greet",
    make(rng) {
      const word = rng.pick(WORDS);
      const ext = rng.pick(["csv", "CSV", "Csv", "txt", "TXT"]);
      const name = `${word}.${ext}`;
      const answer = ext.toLowerCase() === "csv" ? "True" : "False";
      return program(
        "Set `is_csv` to whether `filename` ends in `.csv`, whatever the capitals, then print `CSV: " +
          answer +
          "` from it.",
        {
          fileName: "csv.py",
          starterCode: `filename = "${name}"\n`,
          tests: withTries(
            `def test_filename_unchanged():\n    expect_equal(filename, "${name}")\n\n\ndef test_is_csv_is_a_bool():\n    expect_equal(type(is_csv), bool)\n\n\ndef test_is_csv():\n    expect_equal(is_csv, ${answer})\n\n\ndef test_line():\n    expect_equal(output(), "CSV: ${answer}\\n")\n`,
            ["data.csv", "DATA.CSV", "data.txt", "csv.json", "notes.csv.bak"].map((f) => {
              const verdict = f.toLowerCase().endsWith(".csv") ? "True" : "False";
              return { set: { filename: pyText(f) }, names: { is_csv: verdict }, prints: `CSV: ${verdict}\n` };
            }),
          ),
        },
        `filename = "${name}"\nis_csv = filename.lower().endswith(".csv")\nprint(f"CSV: {is_csv}")\n`,
        ["endswith is exact about capitals, so make the case the same first.", "Chain lower and endswith."],
      );
    },
  }),

  // Is it in there?
  quick({
    id: "py.membership.in-word",
    concept: "py.membership",
    slot: "me-in",
    difficulty: -0.5,
    make(rng) {
      const word = rng.pick(WORDS);
      const i = rng.int(0, word.length - 3);
      const piece = word.slice(i, i + rng.int(2, 3));
      const missing = rng.pick([..."qxzjw"].filter((l) => !word.includes(l)));
      const { code, out } = run(
        rng
          .shuffle([
            { code: `"${piece}" in word`, out: "True" },
            { code: `"${missing}" in word`, out: "False" },
            { code: `"${piece.toUpperCase()}" in word`, out: "False" },
            {
              code: `"${word[0]}${word.at(-1)}" in word`,
              out: word.includes(word[0] + word.at(-1)!) ? "True" : "False",
            },
          ])
          .slice(0, 3),
      );
      return output(`word = "${word}"\n${code}`, out, {
        explanation:
          "piece in text is True when the piece appears somewhere in the text, as a run of characters side by side. It is exact about case, so capitals are not found among small letters.",
        hints: ["Look for each piece as a run of characters side by side.", "Is in exact about capitals?"],
      });
    },
  }),
  quick({
    id: "py.membership.not-in",
    concept: "py.membership",
    slot: "me-in",
    make(rng) {
      const [w1, w2] = two(rng, WORDS);
      const s = `${w1} and ${w2}`;
      const { code, out } = run(
        rng
          .shuffle([
            { code: `"${w1}" not in s`, out: "False" },
            { code: `"${w2.toUpperCase()}" not in s`, out: "True" },
            { code: `"and" in s and "or" not in s`, out: s.includes("or") ? "False" : "True" },
            { code: `" " not in s`, out: "False" },
          ])
          .slice(0, 3),
      );
      return output(`s = "${s}"\n${code}`, out, {
        explanation:
          "not in is the opposite of in: True when the piece does not appear anywhere. A space is a character like any other, and capitals never match small letters.",
        hints: ["Work out the in first, then flip it.", `Does "or" appear inside any word of the text?`],
      });
    },
  }),
  quick({
    id: "py.membership.isdigit",
    concept: "py.membership",
    slot: "me-digits",
    make(rng) {
      const n = rng.int(1, 999);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `"${n}".isdigit()`, out: "True" },
            { code: `"-${n}".isdigit()`, out: "False" },
            { code: `"${n}.5".isdigit()`, out: "False" },
            { code: `" ${n}".isdigit()`, out: "False" },
            { code: `" ${n} ".strip().isdigit()`, out: "True" },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation:
          "isdigit is True only when every character is a digit. A minus sign, a point or a space is not a digit, so any of them makes it False. strip first removes the spaces at the ends.",
        hints: ["Check every character, not just most of them.", "Is a minus sign a digit? A space?"],
      });
    },
  }),
  quick({
    id: "py.membership.count-words",
    concept: "py.membership",
    slot: "me-in",
    make(rng) {
      const words = rng.shuffle([...WORDS]).slice(0, 5);
      const piece = rng.pick(["e", "o", "at", "en", "er", "on", "ra", "a"]);
      const found = words.filter((w) => w.includes(piece)).length;
      return number(
        `How many of these words contain \`"${piece}"\`? ${words.map((w) => `\`${w}\``).join(", ")}`,
        found,
        {
          explanation: `${words.map((w) => `${w}: ${w.includes(piece) ? "yes" : "no"}`).join(", ")}. So ${found}.`,
          hints: ["Look for the piece in each word in turn.", "The characters must sit side by side, in that order."],
          check: `sum(1 for w in ${JSON.stringify(words)} if "${piece}" in w)`,
        },
      );
    },
  }),
  short({
    id: "py.membership.guard",
    seconds: 75,
    concept: "py.membership",
    slot: "me-digits",
    version: "2",
    make(rng) {
      const n = rng.int(1, 99);
      const text = rng.pick([String(n), `${n}.5`, `-${n}`, `${n}a`]);
      const digits = /^\d+$/.test(text);
      const k = rng.int(1, 99);
      const guarded = rng.next() < 0.6;
      const negative = text.startsWith("-");
      const right = digits ? (n > k ? "True" : "False") : guarded || negative ? "False" : "ValueError";
      const why = digits
        ? `It is all digits, so int gives ${n}, and ${n} > ${k} is ${n > k ? "True" : "False"}.`
        : guarded
          ? "It is not all digits, and the isdigit check comes first, so and stops at that False and int is never called."
          : negative
            ? `int is called first and reads it as −${n}, which is not more than ${k}, so and stops at that False.`
            : "int is called first, before any check, and cannot read it as a whole number, so it stops with ValueError.";
      return word("What happens when this runs? Type what it prints, or the name of the error it stops with.", right, {
        code: `text = "${text}"\n${guarded ? `print(text.isdigit() and int(text) > ${k})` : `print(int(text) > ${k} and text.isdigit())`}\n`,
        run: right === "ValueError" ? "error" : "stdout",
        explanation: `The text is "${text}". ${why}`,
        hints: [
          "Is every character of the text a digit?",
          "and stops at the first False: which side is worked out first?",
        ],
      });
    },
  }),
  short({
    id: "py.membership.in-and-find",
    seconds: 120,
    concept: "py.membership",
    slot: "me-in",
    make(rng) {
      const [w1, w2] = two(rng, WORDS);
      const s = `${w1}_${w2}`;
      const piece = rng.next() < 0.5 ? w2.slice(0, 3) : rng.pick(["zz", "qu", "xy"]);
      const there = s.includes(piece);
      return output(
        `s = "${s}"\nprint("${piece}" in s)\nprint(s.find("${piece}") != -1)\nprint(s.find("${piece}"))\n`,
        `${there ? "True" : "False"}\n${there ? "True" : "False"}\n${s.indexOf(piece)}`,
        {
          explanation: `in only says whether the piece is there. find says where it first starts, or −1 when it is missing, so find(piece) != -1 asks the same question as in. ${there ? `Here ${piece} starts at index ${s.indexOf(piece)}.` : `Here ${piece} is missing.`}`,
          hints: ["Is the piece in the text at all?", "What does find give for a missing piece?"],
        },
      );
    },
  }),
  slow({
    id: "py.membership.write-email",
    concept: "py.membership",
    slot: "me-write-greet",
    make(rng) {
      const user = rng.pick(WORDS);
      const domain = rng.pick(["example.com", "lab.org", "data.in", "mail.com"]);
      const broken = rng.next() < 0.4;
      const email = broken ? `${user}.${domain}` : `${user}@${domain}`;
      const ok = !broken && email.endsWith(".com") ? "True" : "False";
      return program(
        "Set `valid` to whether `email` has an `@` in it and ends in `.com`, then print `Valid: " + ok + "` from it.",
        {
          fileName: "email.py",
          starterCode: `email = "${email}"\n`,
          tests: withTries(
            `def test_email_unchanged():\n    expect_equal(email, "${email}")\n\n\ndef test_valid():\n    expect_equal(valid, ${ok})\n\n\ndef test_line():\n    expect_equal(output(), "Valid: ${ok}\\n")\n`,
            ["ada@lab.com", "ada.lab.com", "ada@lab.org", "@.com"].map((e) => {
              const verdict = e.includes("@") && e.endsWith(".com") ? "True" : "False";
              return { set: { email: pyText(e) }, names: { valid: verdict }, prints: `Valid: ${verdict}\n` };
            }),
          ),
        },
        `email = "${email}"\nvalid = "@" in email and email.endswith(".com")\nprint(f"Valid: {valid}")\n`,
        ["One test uses in, the other a method.", "Both must hold, so join them with and."],
      );
    },
  }),
  slow({
    id: "py.membership.fix-case",
    concept: "py.membership",
    slot: "me-write-greet",
    make(rng) {
      const [w1, w2] = two(rng, WORDS);
      const text = `notes on the ${w1} and the ${w2}`;
      const word = capitalised(w2);
      return program(
        `This program should find \`${word}\` in the text whatever the capitals, but it prints \`Found: False\`. Fix it so it prints \`Found: True\`, without changing \`word\` or \`text\`.`,
        {
          fileName: "find.py",
          starterCode: `word = "${word}"\ntext = "${text}"\nfound = word in text\nprint(f"Found: {found}")\n`,
          tests: withTries(
            `def test_values_unchanged():\n    expect_equal((word, text), ("${word}", "${text}"))\n\n\ndef test_found():\n    expect_equal(found, True)\n\n\ndef test_line():\n    expect_equal(output(), "Found: True\\n")\n`,
            [
              ["GPU", "a fast gpu"],
              ["gpu", "A FAST GPU"],
              [word, `notes on the ${w1}`],
            ].map(([w, t]) => {
              const verdict = t.toLowerCase().includes(w.toLowerCase()) ? "True" : "False";
              return {
                set: { word: pyText(w), text: pyText(t) },
                names: { found: verdict },
                prints: `Found: ${verdict}\n`,
              };
            }),
          ),
        },
        `word = "${word}"\ntext = "${text}"\nfound = word.lower() in text.lower()\nprint(f"Found: {found}")\n`,
        ["in is exact about capitals.", "Make both sides the same case before comparing."],
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);

import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "me-recall": {
    key: { kind: "output", expected: "trans rmer\nrem" },
    explanation:
      "s[:5] is the first five characters, trans, and s[-4:] the last four, rmer. s[::-1] is the whole word backwards, remrofsnart, and its first three characters are rem.",
  },
  "me-case": {
    key: { kind: "output", expected: "HELLO, WORLD\nhello, world\nHello, Python\nHello, World" },
    explanation:
      "upper and lower change the case of every letter and leave the comma and space alone. replace swaps every World for Python. Each makes a new string, so s itself is unchanged on the last line.",
  },
  "me-brackets": {
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "name.upper without brackets is the method itself, not a call to it, so print shows a description such as <built-in method upper of str object at 0x...>. The brackets are what make it run: name.upper().",
  },
  "me-strip": {
    key: { kind: "choice", correct: 0, options: 4 },
    run: "stdout",
    explanation:
      "strip removes spaces, tabs and new lines from both ends, leaving data, which has 4 characters. The string before stripping has 8: two spaces, four letters, a space and a new line.",
  },
  "me-search": {
    key: { kind: "output", expected: "3\n2\n-1\nTrue True" },
    explanation:
      "banana has three a's. find gives the index of the first n, which is 2. When the text is not there at all, find gives −1. It starts with ban and ends with na.",
  },
  "me-unchanged": {
    key: { kind: "output", expected: "draft\nDRAFT" },
    explanation:
      "word.upper() makes a new string, DRAFT, but nothing keeps it, so it is thrown away and word is still draft. Assigning the result to word is what makes the name refer to the new string.",
  },
  "me-chain": {
    key: { kind: "output", expected: "model-v2.pt" },
    explanation:
      "Each method works on the result of the one before, left to right: strip gives Model_V2.PT, lower gives model_v2.pt, and replace gives model-v2.pt.",
  },
  "me-in": {
    key: { kind: "output", expected: "True\nFalse\nTrue\nTrue" },
    explanation:
      "The address contains an @, so the first is True. It does not contain gmail. In capitals it is ADA@EXAMPLE.COM, which contains ADA. And there is no z in it, so not in is True.",
  },
  "me-digits": {
    key: { kind: "output", expected: "True False False" },
    explanation:
      "isdigit is True only if the string has at least one character and every character is a digit. The point in 20.5 is not a digit, and the empty string has no characters at all.",
  },
  "me-write-greet": {
    solution:
      '# Someone typed their name carelessly.\nname = "   aDA lovelace  "\nclean = name.strip().title()\nprint(f"Hello, {clean}!")\n',
  },
  "me-write-extension": {
    solution:
      '# Find the part of a file name after the dot.\nfilename = "weights.safetensors"\nextension = filename[filename.find(".") + 1:]\nprint(f"Extension: {extension}")\n',
  },
  "me-write-vowels": {
    solution:
      '# Count the vowels, capitals included.\ntitle = "Attention Is All You Need"\nlow = title.lower()\nvowels = low.count("a") + low.count("e") + low.count("i") + low.count("o") + low.count("u")\nprint(f"Vowels: {vowels}")\n',
  },
});

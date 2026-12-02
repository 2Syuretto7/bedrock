import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "ty-recall": {
    key: { kind: "output", expected: "learning_rate\nFalse True" },
    explanation:
      "strip removes the spaces at the ends, lower makes Learning Rate small, and replace swaps the middle space for an underscore. in is exact about case: s holds Rate with a capital, so rate is not in it.",
  },
  "ty-types": {
    key: { kind: "output", expected: "<class 'int'> <class 'float'>\n<class 'str'> <class 'bool'>\n<class 'fractions.Fraction'>" },
    explanation:
      "7 is an int and 7.0 a float. Anything in quotes is a str, and a comparison gives a bool. Fraction is a type too, and its full name includes the module it comes from.",
  },
  "ty-names": {
    key: { kind: "output", expected: "<class 'int'>\n<class 'str'>" },
    explanation:
      "Types belong to values, not to names. x first refers to the int 5, then to the str five, and type reports the type of whatever x refers to at that moment.",
  },
  "ty-isinstance": {
    key: { kind: "output", expected: "True False\nTrue\nTrue" },
    explanation:
      "3 is an int, but 3.0 is a float, even though it is a whole number. A bool is a kind of int, so isinstance(True, int) is True. Anything in quotes is a str.",
  },
  "ty-float-check": {
    key: { kind: "output", expected: "<class 'float'> False\nTrue" },
    explanation:
      "0.1 * 3 is the float 0.30000000000000004, so == 0.3 is False. It is within a billionth of 0.3, so isclose is True, and it is a float, so the and is True.",
  },
  "ty-print-none": {
    key: { kind: "output", expected: "hi\nNone" },
    explanation:
      "print shows hi, then gives back None, because it has no result to give. So result is None, and printing it shows None.",
  },
  "ty-none-error": {
    key: { kind: "choice", correct: 1, options: 4 },
    run: "error",
    explanation:
      "print shows ADA, but gives back None, so shout is None. None has no lower method, so Python stops with AttributeError: 'NoneType' object has no attribute 'lower'.",
  },
  "ty-is-none": {
    key: { kind: "choice", correct: 0, options: 4 },
    run: "stdout",
    explanation: "best is None, so best is None is True. None means no value, which is not the same as the number 0, so best == 0 is False.",
  },
  "ty-truthy": {
    key: { kind: "output", expected: "False True True\nFalse True True\nFalse False" },
    explanation:
      "Zero, the empty string and None count as false; every other number and every non-empty string counts as true. A space is a character, so \" \" is not empty, and \"0\" is text holding one character.",
  },
  "ty-or-default": {
    key: { kind: "output", expected: "Anonymous\n10" },
    explanation:
      "or gives back its left side if that counts as true, and otherwise its right side. The empty name counts as false, so Anonymous is used. But 0 counts as false too, so count or 10 gives 10, even though 0 might be a perfectly good count.",
  },
  "ty-fix-print": {
    solution:
      '# Should print the tidy title, then its length.\ntitle = "  Bedrock  "\nclean = title.strip()\nprint(clean)\nprint(len(clean))\n',
  },
  "ty-write-default": {
    solution:
      '# Show the nickname if there is one, and the full name if it is empty.\nnickname = ""\nfull_name = "Ada Lovelace"\nshown = nickname or full_name\nprint(f"Signed in as {shown}")\n',
  },
  "ty-write-convert": {
    solution:
      '# Text that should hold a whole number.\ntext = "2048"\nlooks_whole = text.isdigit()\nvalue = int(text)\nprint(f"{value} is an int: {isinstance(value, int)}")\n',
  },
});

import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "err-recall": {
    key: { kind: "output", expected: "0.67\n2 / 3" },
    explanation:
      "Inside the braces of an f-string, 2 / 3 is worked out and shown with 2 digits after the point: 0.67. The second line is an ordinary string, so it prints exactly the characters between the quotes.",
  },
  "err-traceback-line": {
    key: { kind: "number", value: 7 },
    explanation:
      "The line just above the error names the file and the line: line 7 of train.py. Below it, Python shows that line of code, and the last line says what went wrong there.",
  },
  "err-partial": {
    key: { kind: "output", expected: "start\n14" },
    explanation:
      "Python runs line by line. The first three lines run and print start and 14. Line 4 cannot read \"seven\" as a number and stops the program with ValueError, so the last line never runs.",
  },
  "err-syntax": {
    key: { kind: "choice", correct: 1, options: 4 },
    run: "error",
    explanation:
      "The bracket opened before 3 is never closed. Python checks the whole file before running any of it, so it stops with SyntaxError and prints nothing at all.",
  },
  "err-type": {
    key: { kind: "choice", correct: 2, options: 4 },
    run: "error",
    explanation: "len counts the characters of a string. A number has no length, so Python stops with TypeError: the type of the value does not fit the operation.",
  },
  "err-line": {
    key: { kind: "number", value: 4 },
    run: "line",
    explanation:
      "Lines 1 to 3 are fine: total becomes 1000, an int. Line 4 tries to join a string and an int with +, and stops with TypeError.",
  },
  "err-cause": {
    key: { kind: "number", value: 1 },
    explanation:
      "Python stops on line 3, where it tries to divide text by a number. But the mistake is on line 1: the quotes make distance the text \"42\" rather than the number 42. Remove them and the program works.",
  },
  "err-logic": {
    key: { kind: "output", expected: "160.0" },
    explanation:
      "Division comes before addition, so only c is divided by 3: 60 + 90 + 10.0 = 160.0. There is no error, just a wrong answer. The fix is brackets: (a + b + c) / 3.",
  },
  "err-fix-temperature": {
    solution: '# Should print: 25 C is 77.0 F\ncelsius = 25\nfahrenheit = celsius * 9 / 5 + 32\nprint(f"{celsius} C is {fahrenheit} F")\n',
  },
  "err-fix-average": {
    solution: '# Should print: Average: 81.7\ntotal = 245\ncount = 3\naverage = total / count\nprint(f"Average: {average:.1f}")\n',
  },
  "err-fix-receipt": {
    solution: '# Should print: Total: 50.00\nprice = "12.50"\nquantity = 4\ntotal = float(price) * quantity\nprint(f"Total: {total:.2f}")\n',
  },
  "err-fix-minutes": {
    solution: '# Should print: 3 min 20 s\nseconds = 200\nminutes = seconds // 60\nrest = seconds % 60\nprint(f"{minutes} min {rest} s")\n',
  },
});

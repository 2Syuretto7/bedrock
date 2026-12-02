import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "bo-recall": {
    key: { kind: "number", value: 12 },
    run: { value: "total" },
    explanation:
      'int("101", 2) reads 101 as binary: 4 + 0 + 1 = 5. abs(−7) is 7, so max picks 7 from 3, 7 and 2. The total is 5 + 7 = 12.',
  },
  "bo-compare": {
    key: { kind: "output", expected: "True\nTrue\nFalse\n<class 'bool'>" },
    explanation:
      "3 is less than 5. 7 and 7.0 are the same number, so == is True even though one is an int and one a float. 2 * 5 is 10, so 10 != 10 is False. Every comparison gives a value of type bool.",
  },
  "bo-even": {
    key: { kind: "choice", correct: 0, options: 4 },
    run: "stdout",
    explanation:
      "17 % 2 is the remainder on dividing 17 by 2, which is 1. So n % 2 == 0 is False and n % 2 == 1 is True: 17 is odd. A comparison prints as True or False, never as 1 or 0.",
  },
  "bo-strings": {
    key: { kind: "output", expected: "True\nTrue\nTrue\nFalse" },
    explanation:
      'Strings compare character by character, by code point. a comes before b. Every capital comes before every small letter, so "Zebra" < "apple". As text, "10" starts with 1, which comes before 9. And a capital C is a different character from c.',
  },
  "bo-mixed": {
    key: { kind: "choice", correct: 2, options: 4 },
    run: "error",
    explanation:
      'age holds the text "17", not a number, and Python will not order text against a number: < between a str and an int stops with TypeError. Convert first, with int(age) < 18.',
  },
  "bo-logic": {
    key: { kind: "output", expected: "False\nTrue\nFalse\nTrue" },
    explanation:
      "and is True only when both sides are. or is True when at least one side is. not flips a value. ready and checked is False, so not of it is True.",
  },
  "bo-range": {
    key: { kind: "output", expected: "True\nFalse\nFalse" },
    explanation:
      "10 <= x < 20 means 10 <= x and x < 20, both true for 15. 15 is neither below 10 nor above 20, so the or is False. 15 % 4 is 3, not 0, so the last and is False.",
  },
  "bo-precedence": {
    key: { kind: "choice", correct: 0, options: 2 },
    run: "stdout",
    explanation:
      "and is done before or, as × is done before +. So this is True or (False and False), which is True or False, which is True. Reading left to right would give (True or False) and False, which is False: brackets make your meaning plain.",
  },
  "bo-short-circuit": {
    key: { kind: "choice", correct: 0, options: 4 },
    run: "stdout",
    explanation:
      "count != 0 is False, and False and anything is False, so Python never works out the right-hand side. The division by zero never happens. Putting the guard first is a common, deliberate pattern.",
  },
  "bo-count": {
    key: { kind: "output", expected: "1 0\n2" },
    explanation:
      "A bool is a kind of int: True counts as 1 and False as 0. Adding three comparisons counts how many are true, here 3 > 2 and 5 > 1, so 2.",
  },
  "bo-fix-vote": {
    solution: "# In India, you can vote once you are 18.\nage = 18\ncan_vote = age >= 18\nprint(can_vote)\n",
  },
  "bo-write-leap": {
    solution:
      '# A year is a leap year if it divides by 4,\n# except years that divide by 100 but not by 400.\nyear = 1900\nis_leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)\nprint(f"{year} is a leap year: {is_leap}")\n',
  },
  "bo-write-ready": {
    solution:
      '# A model is ready to ship when its accuracy is at least 0.9,\n# its loss is below 0.5, and it has trained for at least 10,000 steps.\naccuracy = 0.91\nloss = 0.42\nsteps = 12000\nready = accuracy >= 0.9 and loss < 0.5 and steps >= 10000\nprint(f"Ready: {ready}")\n',
  },
});

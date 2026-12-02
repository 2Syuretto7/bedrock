import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "fl-recall": {
    key: { kind: "output", expected: "True\nFalse" },
    explanation:
      "not binds less tightly than >, so the first line is (not (x > 3)) or (x == 7.0): False or True, which is True. In the second, 7 % 2 == 1 is True but 7 < 5 is False, and and needs both.",
  },
  "fl-sum": {
    key: { kind: "choice", correct: 1, options: 2 },
    run: "stdout",
    explanation:
      "0.1 is stored a hair above a tenth, and three of those land on 0.30000000000000004, while 0.3 is stored as the float nearest to 0.3. The two are different floats, so == is False.",
  },
  "fl-which-exact": {
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "0.75 is 3/4, and 4 is a power of 2, so in binary it is 0.11 exactly. 0.1, 0.2 and 0.3 have a 5 in their denominators (1/10, 1/5, 3/10), so their binary digits repeat for ever and must be rounded.",
  },
  "fl-figures": {
    key: { kind: "output", expected: "0.75\n2.0000000000000004\n1e+16" },
    explanation:
      "0.5 and 0.25 are exact in binary, so their sum is exact. √2 is rounded when stored, so its square lands a hair above 2. 10¹⁶ + 1 needs 17 significant figures, one more than a float keeps, so the 1 is lost.",
  },
  "fl-sci": {
    key: { kind: "output", expected: "1e-05\n1.23456789e+18\n0.01" },
    explanation:
      "Python prints very small and very large floats in scientific notation, with e for × 10 to the power: 1e-05 is 1 × 10⁻⁵. 2.5 × 10⁻³ × 4 = 10 × 10⁻³ = 0.01, which is printed plainly.",
  },
  "fl-isclose": {
    key: { kind: "output", expected: "False\nTrue\nTrue" },
    explanation:
      "a is 0.30000000000000004, so == is False. But it is within a billionth of 0.3, relatively and absolutely, so both the isclose test and the hand-written tolerance test say True.",
  },
  "fl-big": {
    key: { kind: "output", expected: "100000000000000000001\n1e+20" },
    explanation:
      "An int is exact at any size, so 10²⁰ + 1 keeps its last 1. The float 1e20 keeps only about 16 significant figures, so adding 1 changes nothing, and the result prints as 1e+20.",
  },
  "fl-fraction": {
    key: { kind: "output", expected: "3/10\nTrue\n2/3" },
    explanation:
      "Fractions are exact, so a tenth plus two tenths is exactly three tenths, printed as 3/10, and it equals Fraction(3, 10). A Fraction is always kept in simplest form, so 84/126 is stored and printed as 2/3.",
  },
  "fl-true-value": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Fraction(0.1) shows the exact value the float holds: 3602879701896397/36028797018963968. The denominator is 2⁵⁵, because a float is always a whole number over a power of 2. That value is very near a tenth, but not a tenth.",
  },
  "fl-fix-balance": {
    solution:
      '# The two sides of an account should balance.\nimport math\n\ndebit = 0.1 + 0.7\ncredit = 0.8\nprint(f"Balanced: {math.isclose(debit, credit)}")\n',
  },
  "fl-write-exact": {
    solution:
      "# Add a third, a sixth and a quarter, exactly.\nfrom fractions import Fraction\n\ntotal = Fraction(1, 3) + Fraction(1, 6) + Fraction(1, 4)\nprint(total)\n",
  },
  "fl-write-agree": {
    solution:
      '# The same model, evaluated on two machines, reports two losses.\nimport math\n\nloss_a = 0.4182736\nloss_b = 0.4182739\nagree = math.isclose(loss_a, loss_b, rel_tol=1e-6)\nprint(f"Agree: {agree}")\n',
  },
});

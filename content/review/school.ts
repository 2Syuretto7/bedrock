import "server-only";
import type { ReviewTemplate } from "@/engine/review/types";
import { commas, texNumber } from "./shared";

/**
 * The first lesson has no earlier lesson to review, so its review draws on
 * the school arithmetic every lesson assumes: adding, multiplying and
 * sharing exactly.
 */
export const SCHOOL_REVIEW: ReviewTemplate[] = [
  {
    id: "school.addition.sum",
    concept: "school.addition",
    version: "1",
    make(rng) {
      const a = rng.int(1200, 9800);
      const b = rng.int(150, 4999);
      const subtract = rng.next() < 0.5;
      const [x, y] = subtract ? [a + b, b] : [a, b];
      const answer = subtract ? x - y : x + y;
      return {
        prompt: `Work out $${texNumber(x)} ${subtract ? "-" : "+"} ${texNumber(y)}$.`,
        question: { kind: "number" },
        key: { kind: "number", value: answer },
        explanation: `Line up the digits by place value and ${subtract ? "subtract" : "add"} column by column from the ones, carrying or borrowing as you go: ${commas(x)} ${subtract ? "−" : "+"} ${commas(y)} = ${commas(answer)}.`,
        hints: ["Line the numbers up by place value.", subtract ? "Borrow from the next column when a digit is too small." : "Carry a ten into the next column when a column passes 9."],
        check: `${x} ${subtract ? "-" : "+"} ${y}`,
      };
    },
  },
  {
    id: "school.multiplication.product",
    concept: "school.multiplication",
    version: "1",
    make(rng) {
      const a = rng.int(13, 98);
      const b = rng.int(12, 49);
      return {
        prompt: `Work out $${a} \\times ${b}$.`,
        question: { kind: "number" },
        key: { kind: "number", value: a * b },
        explanation: `Split one number by place value and multiply each part: ${a} × ${b} = ${a} × ${Math.floor(b / 10) * 10} + ${a} × ${b % 10} = ${a * Math.floor(b / 10) * 10} + ${a * (b % 10)} = ${a * b}.`,
        hints: [`Split ${b} into ${Math.floor(b / 10) * 10} and ${b % 10}.`, "Multiply each part, then add."],
        check: `${a} * ${b}`,
      };
    },
  },
  {
    id: "school.division.share",
    concept: "school.division",
    version: "1",
    make(rng) {
      const b = rng.int(3, 12);
      const q = rng.int(14, 99);
      return {
        prompt: `Work out $${b * q} \\div ${b}$.`,
        question: { kind: "number" },
        key: { kind: "number", value: q },
        explanation: `${b} × ${q} = ${b * q}, so ${b * q} shared into ${b} equal parts is ${q} each.`,
        hints: [`How many ${b}s make ${b * q}?`, `Try ${b} × ${Math.floor(q / 10) * 10} first, then see what is left.`],
        check: `${b * q} // ${b}`,
      };
    },
  },
];

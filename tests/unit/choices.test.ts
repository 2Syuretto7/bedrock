import { describe, expect, it } from "vitest";
import { BANK, BANKS } from "@/content/bank";
import { checkAnswer, type AnswerKey } from "@/engine/assess/answers";
import { asChoice, chooseNotType, isWrong, OPTIONS, optionText, typedText, wrongAnswers } from "@/engine/learn/choices";
import { itemFingerprint } from "@/engine/learn/fingerprint";
import { isCode, isQuick, isWritten, type QuickItem } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { answerMarkdown, choicesOf, plainOption } from "@/lib/learn/view";
import { serve } from "@/lib/learn/store";

/**
 * System 1 is a choice of four or a short answer, as Arnav set: every
 * fluency question in the bank, written and checked as a typed answer, is
 * served as its own answer among three wrong ones. These check every one of
 * them, at several seeds.
 */
const SEEDS = 40;
/** BANK_LESSON=<lesson id> checks one lesson's, while writing it, as for ./bank.test.ts. */
const only = process.env.BANK_LESSON;
const fluency = (only ? BANKS[only] : BANK).filter((t) => t.mode === "fluency");

type TypedKey = Extract<AnswerKey, { kind: "number" | "expression" | "output" | "word" }>;

describe("every fluency question, served as a choice of four", () => {
  for (const template of fluency) {
    it(`${template.id}: has four different options, one right and three wrong`, () => {
      for (const seed of template.fixed ? [1] : Array.from({ length: SEEDS }, (_, s) => s * 7919 + 13)) {
        const made = template.make(seeded(seed));
        expect(isCode(made) || isWritten(made), `${template.id} is quick, so it is not a program or a proof`).toBe(
          false,
        );
        if (!isQuick(made)) continue;
        const item: QuickItem = made;
        const served = asChoice(item, seeded(seed + 5));
        expect(served.question.kind, template.id).toBe("choice");
        if (served.question.kind !== "choice" || served.key.kind !== "choice") continue;
        const options = served.question.options;
        expect(new Set(options).size, `${template.id}: ${JSON.stringify(options)}`).toBe(options.length);
        expect(served.key.options).toBe(options.length);
        if (item.key.kind === "choice") {
          // Written as a choice: served as it is.
          expect(served).toEqual(item);
          continue;
        }
        expect(options.length, template.id).toBe(OPTIONS);
        const typed = isQuick(served) ? served.typed : undefined;
        expect(typed?.key, template.id).toEqual(item.key);
        const key = item.key as TypedKey;
        // The right option is the typed answer, and every other is marked wrong by the typed question's own marker.
        expect(options[served.key.correct], template.id).toBe(optionText(key.kind, typedText(key)));
        const wrong = wrongAnswers(item, seeded(seed + 5));
        expect(wrong, template.id).toHaveLength(OPTIONS - 1);
        const named = new Set(item.wrong ?? []);
        // A question written by hand names its own mistakes, all three; a generated one may lean on near misses.
        if (template.fixed)
          expect(named.size, `${template.id} names three mistakes`).toBeGreaterThanOrEqual(OPTIONS - 1);
        for (const w of wrong)
          expect(isWrong(key, w, named.has(w)), `${template.id}: ${JSON.stringify(w)} is wrong`).toBe(true);
        // Each named mistake is wrong as the question is marked, and they come first.
        for (const w of named) {
          expect(isWrong(key, w, true), `${template.id}: the named mistake ${JSON.stringify(w)} is wrong`).toBe(true);
          // One equal to the answer in value is wrong only where the question asks for its simplest form.
          if (!isWrong(key, w))
            expect(item.prompt, `${template.id}: ${JSON.stringify(w)} equals the answer`).toMatch(
              /simplest form|lowest terms/,
            );
        }
        expect(wrong.slice(0, Math.min(named.size, OPTIONS - 1)), template.id).toEqual(
          [...named].slice(0, OPTIONS - 1).map((w) => (key.kind === "output" ? w : w.trim())),
        );
        // Nothing is left telling the learner to type.
        expect(served.prompt, template.id).not.toMatch(/\bType (it|the|every|each|one|an)\b/);
        for (const hint of served.hints) expect(hint, template.id).not.toMatch(/^\s*Type\b/);
        // Each option typesets, and has a plain name for its radio button, with no markup left in it.
        for (const choice of choicesOf(served) ?? []) {
          expect(choice.html.length, template.id).toBeGreaterThan(0);
          expect(choice.label.trim(), template.id).not.toBe("");
          expect(choice.label, template.id).not.toMatch(/```|\$|\\(frac|times)/);
        }
        expect(answerMarkdown(served), template.id).toBe(answerMarkdown(item));
        // The same question always shows the same options in the same order.
        expect(asChoice(item, seeded(seed + 5)), template.id).toEqual(served);
      }
      // Forty questions, each option marked by the symbolic marker: a few
      // seconds for an algebra template, more while other files run.
    }, 30_000);
  }
});

describe("wrong options", () => {
  const typed = (key: TypedKey, wrong?: string[]): QuickItem => ({
    prompt: "What does this program print?",
    question: { kind: "output", code: "print(1)" },
    key,
    explanation: "It prints what it prints, line by line.",
    hints: ["Read it line by line."],
    ...(wrong ? { wrong } : {}),
  });

  it("puts a question's own named mistakes first", () => {
    const item = typed({ kind: "number", value: 12 }, ["21", "120"]);
    expect(wrongAnswers(item, seeded(1)).slice(0, 2)).toEqual(["21", "120"]);
  });

  it("never offers a named mistake that is in fact right, or the same one twice", () => {
    const item = typed({ kind: "number", value: 12 }, ["12.0", "012", "21", "21"]);
    const wrong = wrongAnswers(item, seeded(1));
    expect(wrong).toHaveLength(OPTIONS - 1);
    expect(wrong[0]).toBe("21");
    expect(wrong.filter((w) => w === "21")).toHaveLength(1);
    for (const w of wrong) expect(checkAnswer(item.key, { kind: "number", text: w }).correct).toBe(false);
  });

  it("never offers a formula equal to the answer in another form", () => {
    const item = typed({ kind: "expression", expected: "\\frac{1}{2}" }, ["\\frac{2}{4}", "0.5", "\\frac{1}{3}"]);
    expect(wrongAnswers(item, seeded(1))[0]).toBe("\\frac{1}{3}");
  });

  it("gives printed output whose lines differ from what the code prints", () => {
    const item = typed({ kind: "output", expected: "3\nhello" });
    const wrong = wrongAnswers(item, seeded(2));
    expect(wrong).toHaveLength(OPTIONS - 1);
    for (const w of wrong) expect(w).not.toBe("3\nhello");
  });

  it("offers other errors for an error's name", () => {
    const item = {
      ...typed({ kind: "word", expected: "ZeroDivisionError" }),
      question: { kind: "word" as const, code: "print(1 / 0)" },
    };
    const served = asChoice(item, seeded(3));
    expect(served.question.kind === "choice" && served.question.options).toContain("`ZeroDivisionError`");
  });

  it("offers no negative number where nothing in the question is negative, and keeps the sign slip where something is", () => {
    const count = (prompt: string): QuickItem => ({
      prompt,
      question: { kind: "number" },
      key: { kind: "number", value: 64 },
      explanation: "8 bits make 2 to the 8 patterns.",
      hints: [],
    });
    for (let seed = 1; seed <= 40; seed++) {
      for (const w of wrongAnswers(count("How many patterns do 6 bits make?"), seeded(seed))) {
        expect(Number(w), w).toBeGreaterThanOrEqual(0);
      }
    }
    const offered = Array.from({ length: 40 }, (_, seed) =>
      wrongAnswers(count("Work out $-8 \\times -8$."), seeded(seed)),
    );
    expect(offered.flat()).toContain("-64");
  });

  it("takes instructions about typing out of the prompt", () => {
    expect(chooseNotType("What does this program print? Type every line it prints, in order.")).toBe(
      "What does this program print?",
    );
    expect(chooseNotType("Work out 3 × 4. Type it.")).toBe("Work out 3 × 4.");
    expect(chooseNotType("What type is `x`?")).toBe("What type is `x`?");
  });
});

describe("the plain name of an option", () => {
  it("reads code, printed lines and formulas as they are typed", () => {
    expect(plainOption("`ZeroDivisionError`")).toBe("ZeroDivisionError");
    expect(plainOption("```\n3\nhello\n```")).toBe("3, then hello");
    expect(plainOption("```\nTotal: 100\n\ndone\n```")).toBe("Total: 100, then an empty line, then done");
    expect(plainOption("$-\\frac{5}{12}$")).toBe("-5/12");
    expect(plainOption("$0 = (-24) \\times 0$")).toBe("0 = (-24) × 0");
    expect(plainOption("It prints `12`")).toBe("It prints 12");
  });
});

describe("serving", () => {
  it("serves a quick question as a choice, keeping the typed question's fingerprint", () => {
    const template = BANK.find(
      (t) => t.mode === "fluency" && !t.fixed && t.make(seeded(1)).question.kind === "number",
    )!;
    const served = serve(template, new Set(), () => 0.25);
    expect(served.item.question.kind).toBe("choice");
    expect((served.item as QuickItem).typed).toBeDefined();
    expect(served.fingerprint).toBe(itemFingerprint(template.make(seeded(served.seed ?? 0))));
    expect(serve(template, new Set(), () => 0.25).item).toEqual(served.item);
  });

  it("serves a reasoning question as a short answer, typed as written", () => {
    const template = BANK.find((t) => t.mode === "reasoning" && !t.fixed && isQuick(t.make(seeded(1))))!;
    const served = serve(template, new Set(), () => 0.25);
    expect(served.item).toEqual(template.make(seeded(served.seed ?? 0)));
    expect(served.item.question.kind).not.toBe("choice");
  });
});

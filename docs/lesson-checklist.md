# Before a lesson batch goes live

Every new or changed lesson passes this before its module is `published`. Arnav should never be the
one who finds these.

## Automatic: green before merging

- `npm run check`. Among the unit tests:
  - `tests/unit/lesson-quality.test.tsx`: no string loses a backslash (`"\times"` is a tab and
    "imes"), every formula in a lesson or a question typesets, and no generated text says "1 places",
    "the the" or "undefined", over 40 seeds of each generator.
  - `tests/unit/content.test.ts`, `bank.test.ts`, `choices.test.ts` and `lesson-text.test.tsx`: the
    lesson's shape, every answer against real Python, four fair options on every choice, and no Try
    it that gives away a question.
- `BEDROCK_CONTENT=all npm run build && npm run test:e2e`: every page at 375, 1024 and 1440 px, with
  no rule drawn twice (`doubledRules`), and the learner's journey through a lesson and on, with
  nothing moving as a question is answered or the lesson completes.

## By hand: on the preview, as a learner

Do it at 375 px and at a laptop width, on a learner who has just finished the lesson before.

1. Press Learn. It opens the lesson the Map shows next.
2. Read the lesson through. Its opening names the lesson really before it, and Where this goes the
   lessons really after it.
3. Cut every sentence that repeats, hedges or says the obvious. Short sentences, plain words.
4. Every formula shows as maths: no stray backslash, no "imes", no "square".
5. Answer every question. Get a few wrong first, show one solution, and reload once halfway.
6. Nothing moves when you press Start, Check, Hint or Show solution, or when the last answer
   completes the lesson.
7. Every question is worth answering: what a program prints is asked at most once per idea, and every
   wrong option is a mistake a learner might make (no negative count, no option that is plainly
   absurd).
8. Every message fits its question: no "read the code" on a question with no code.
9. Finish, press Learn, and check that the next lesson, the Map and the home page agree.

Fix anything found on the way, not only in the new lessons.

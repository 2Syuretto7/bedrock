@AGENTS.md

# Bedrock: rules for every change

Bedrock is a personal university for one learner, Arnav. It teaches everything needed to work at a frontier AI lab, from school mathematics and a first program upwards. The full plan lives in the "Bedrock: the plan" Claude Doc.

Production: https://bedrock.arnavraja.in (primary) and https://bedrock-rouge.vercel.app (secondary).

## Who does what

- Claude does the work: writes code, opens pull requests, and merges them.
- Arnav never merges. Claude always merges, once the merge policy below is met.
- Arnav should never have to do setup work that Claude can do.
- Keys live only in Vercel environment variables. Never print, log, commit or return a secret, including in error messages and health checks.

## Merge policy

A pull request merges only when all of these hold for its head commit:

1. CI is green: `Lint, types and unit tests` and `Build and end-to-end`.
2. The Vercel preview for that commit is READY.
3. The preview's `/api/health` returns `ok: true` (checked through the Vercel connector, because the sandbox cannot reach `*.vercel.app`).

Run `node scripts/merge-gate.mjs <pr>` to see the gates, and `node scripts/merge-gate.mjs <pr> --merge --preview-healthy <sha>` to squash-merge once they pass. Never skip, disable or weaken a test to get green. After merging, confirm the production deployment is READY and healthy.

CI runs in about six minutes: `Build and end-to-end` is green only when all six end-to-end machines pass (`.github/workflows/ci.yml`), and main skips a run whose code its pull request already tested (`scripts/already-tested.mjs`).

## Commands

- `npm run dev`: local development server.
- `npm run check`: lint, typecheck and unit tests.
- `npm run build && npm run test:e2e`: production build and Playwright at 375, 1024 and 1440 px. Locally, set `PW_CHANNEL=chrome` to use the installed Chrome. CI splits the run between machines, each with its own local database, never a Neon branch: `E2E_PART=pages` with `--shard`, and `E2E_PART=account` for the capstones and account tests (`tests/e2e/support/parts.ts`). A new project after the three screen sizes belongs to the account part on its own.
- `npm run db:generate`: write a SQL migration after changing `db/schema.ts`. Builds apply migrations (`scripts/migrate.mjs`); previews migrate only their own Neon branch, never production. A preview or local database that recorded a branch's migration before it was renumbered after main's catches up first (`db/catch-up.mjs`), so regenerate a migration after merging main rather than editing the old one. `npm run db:check` fails if the schema and migrations disagree.
- End-to-end tests claim Bedrock afresh in a local database (`tests/e2e/auth.setup.ts`) and run signed in. The server needs `CLAIM_TOKEN_HASH` set to the SHA-256 of `E2E_CLAIM_CODE` (CI sets both). The `fresh` project (`tests/e2e/fresh.spec.ts`) then meets Bedrock as a new learner on the first lesson, before the three screen sizes run. Questions are served at random, so a test reads what was served, answer key and all, from the local database (`tests/e2e/support/practice.ts`), and each kind of test practises in lessons of its own at each size (`laneFor`), since a lesson has one set open at a time.

## Design rules

Follow the UI/UX specification. In short:

- Dark first. Canvas `#0D0D0D`, raised surfaces `#141414`, never pure black.
- Build against semantic tokens in `app/globals.css`: `bg-canvas`, `bg-raised`, `border-hairline`, `border-input`, `text-ink`, `text-ink-secondary`, `text-ink-faint`, `text-link`, `bg-active-fill`, `text-active-ink`, `bg-button`, `text-button-ink`. No raw hex in components.
- Monochrome with one cyan accent (OKLCH hue 212; Axiom, the sister app, uses cobalt, so Bedrock must not). Green means correct, mastered, healthy or live and nothing else.
- Mirror Axiom (github.com/2Syuretto7/axiom) in look, feel and behaviour wherever it applies: its buttons, lesson blocks, eyebrows, top bar and footer line. The newest instruction from Arnav wins over the original UI/UX PDF.
- Square: radius 0 on app surfaces, 2 px (`rounded-control`) on controls. Only status dots and avatars are round.
- Hairlines (1 px) draw the layout. No shadows except dropdown panels (`shadow-menu`).
- Type: Geist and Geist Mono. Headings weight 500, never bold. Use the named sizes (`text-display`, `text-h3`, `text-body`, `text-small`, `text-mono-label` and so on). Mono, uppercase, small and tracked for system information.
- Motion: 150 ms `ease-standard` for state changes, `ease-out-expo` for reveals. Wrap decorative motion in `motion-safe:`. Nothing bounces.
- Status is never colour alone: always an icon and a word (`components/status-tag.tsx`).
- The tutor is a tab in the top bar, never a floating button, as in Axiom: Tutor, after the pages' links on a page that has the tutor (a lesson, or a capstone while it is being written), opens a right-hand panel on a laptop, where the page and the top bar make room for it, and a bottom sheet on a phone or tablet. It stays open from page to page until closed.
- Everything is on the top bar; nothing is on a sidebar. The bar is the wordmark, then Map, Portfolio and Settings as evenly spaced text links in one style, as in Axiom, and Tutor where there is a tutor. Lessons open from the Learn button. There is no search and no Costs page: spending and its caps live in Settings. Phones show Tutor and a Menu that drops down from the bar, never a side drawer. Never add a sidebar.
- The top bar is fixed: it never moves when the page scrolls. Pages pad their content with `pt-topbar`. `tests/e2e/shell.spec.ts` checks this at every size.
- Keep elements consistent: every page sits in `Frame` so its left edge lines up with the wordmark, and uses `PageHeader` (its eyebrow is the one Axiom's matching page uses, such as "Your progress" on the Map, and otherwise the page's `short` word from `components/shell/nav.ts`), `PageSection` and `EmptyState` from `components/ui/page.tsx`. Actions on a page are `secondary` buttons, with one `primary` for the main action; `ghost` is only for toolbars.
- Every page works at 375 px with no sideways scroll, and every control is keyboard operable.
- No focus indicators: Arnav asked for none. Nothing draws a focus ring, and nothing a control shows changes when it takes focus. `app/globals.css` removes them everywhere, and `tests/e2e/focus.spec.ts` checks. Do not add one back.
- The Map, the Portfolio and Settings mirror Axiom's pages directly, in structure, words and look. Settings adds two sections Axiom has no need of: the cap on cloud runs, and changing the passphrase.
- Every kind of element matches Axiom exactly, accent aside: `tests/e2e/axiom-parity.spec.ts` compares Bedrock's computed styles (type, spacing, borders, fills, colours; not focus rings, which Bedrock has none of) with `tests/e2e/parity/axiom-baseline.json` at every size and in a short laptop window (1280 by 638); the Map and an idea's page, which show where the learner stands, are compared before anything is learnt, in `tests/e2e/fresh.spec.ts`, as Axiom's baseline was measured on a new account. When adding a kind of element that Axiom also has, add it to `tests/e2e/parity/parity.mjs`. When Axiom changes on purpose, run it locally and refresh the baseline with `node scripts/axiom-baseline.mjs <axiom url> <signed-in storage state>`.
- Every page passes axe (WCAG 2.1 AA) in the end-to-end suite. `tests/unit/design-guard.test.ts` rejects raw colours outside the token layer, radius beyond the tokens, bold weights, emojis and anything from the reference brand.

## Writing rules

- Indian English spelling and usage (colour, organise, centre, programme for a course of study).
- No emojis anywhere in the product or the repository.
- Sentence case for headings and buttons.

## Teaching rules

- Never include explain-back or teach-back questions. Questions are code reading, code writing with automatic tests, numeric or symbolic answers, and rubric-graded proofs.
- The tutor gives hints only, never a solution, until the learner has solved the question.
- A lesson builds on mastered concepts wherever it can, and only ever on concepts already taught (`engine/learn/engine.ts`): Learn prefers a lesson whose every prerequisite is mastered and remembered, and when none is, it goes on to one whose prerequisites have all been taught, rather than stop.
- A lesson is one page in one flow, as in Axiom: an idea, then a question on it just after, then the next idea. No tabs, steps or separate practice pages. Quick questions are marked on the server (`app/(lesson)/lab/actions.ts`), so answer keys and explanations never reach the browser before the learner solves the question. Code questions sit in the flow too: from tablet width up they turn the editor beside the lesson to themselves, and on phones the editor opens inside the question.
- Questions come from a bank, as in Axiom (`content/bank.ts`): each lesson keeps the questions written for it in `content/lessons/<id>/questions.ts` and generators that make fresh ones in `generators.ts`, both server only, since every question carries its answer. Every idea needs twelve questions or more, at least five quick (timed) and four slow (untimed), with at least two quick generators. Write generators with the builders in `content/make.ts`. `tests/unit/bank.test.ts` checks every question against real Python, and that each generator varies; `BANK_LESSON=<id>` checks one lesson while writing it.
- A lesson's questions are a set served from its bank (`engine/learn/select.ts`), each just after the part of the lesson it asks about (`<Slot id>`), the least served first. A set with slow questions carries exactly one proof when its ideas have any; a recall set carries none. A lesson has one set open at a time; Practise again serves a fresh one. Learn is the mastery engine: it opens the lesson with questions open, then the next lesson ready to learn. A lesson is completed once, as soon as every question in its own set has been answered at least once (only the first answer counts); a question answered wrong stays open to put right, but never holds the lesson back. Learn never sends the learner back to a finished lesson, and has no daily limit: ideas that need more work come back in the review questions that open later lessons, and Practise again on a finished lesson is the learner's own choice. An idea whose every question in its lesson was right first time is mastered there. `tests/e2e/journey.spec.ts` walks a new learner through a lesson and on.
- Proofs are graded against a rubric, as in Axiom (`engine/assess/rubric.ts`, `lib/assess/grade.ts`). Write one with `proof()` in `content/make.ts`: a rubric of two to six criteria from `CRITERIA`, each with a guide to full marks on this question and the ideas a zero sends back to review, a reference proof, and three to five anchored answers that the grader never sees, at least one passing and one failing. The grader (Opus) scores each criterion 0 to 2 and names the first failing line; the mark is worked out in code. An unsure or borderline grade gets a second grading, and when the two disagree the learner sees the lower, flagged. "I think this is right" asks once per question for a fresh grading at higher effort, which can raise the mark. A question allows three gradings (`MAX_GRADINGS`); after that, or when grading is unavailable, the solution can be shown. Grading can take a minute, so the lesson page sets `maxDuration`.
- After three different attempts at a question, the tutor offers a worked example of a question like it (`lib/tutor/worked-example.ts`): a sibling on the same idea, never the question itself or another open one.
- Capstones are as in Axiom (`content/capstones/`, `lib/capstone/`). A mini-capstone closes each module: Learn brings the learner to it once every idea it closes is mastered, and lessons that build on those ideas wait until it is passed. A written part is graded against its own rubric, as a proof is, on the capstone route at the highest effort, with three to five anchored answers the grader never sees (`tests/unit/capstone.test.ts` checks them). A program part (Python modules) is written in an editor on the page and marked by its tests, run in the browser as a code question's are: its one criterion is met when every test passes, the server keeps only a run that reports each of the part's tests by name, and the unit test checks that the model program passes and the starter code does not. A capstone of programs alone is marked at once, without the grader. It passes when every criterion of every part scores at least 1, no line fails and the total reaches 75 per cent. A round allows three submissions; after a round falls short the capstone rests for three days. Drafts save as they are written, grading runs in the background after submitting (`after()`, so the page sets `maxDuration`), and a stalled grading can be started again. On a capstone the tutor gives hints only, no further than a strategy, and never a worked example. Passed capstones are kept in the Portfolio, ready to print.
- Every lesson has an interactive visual, as in Axiom: a component in `components/viz/`, placed in the lesson's flow inside `<Interactive name>`, introduced in a sentence, just before the questions on its idea. Visuals share the controls in `components/viz/controls.tsx`, work from the keyboard, fit 375 px, and say in words what a fill or a mark means. Whatever Python a visual shows (values, errors, output, tracebacks) is worked out in `lib/viz/` and checked against real Python in `tests/unit/viz.test.ts`, so a visual never shows something Python would not. Error messages change between versions, so run the unit tests with a `python3` of the version Pyodide ships (3.14), as CI does. `tests/unit/content.test.ts` checks every lesson has one, and the curriculum end-to-end test drives each from the keyboard.
- Every lesson opens with exactly three spaced-repetition review questions on ideas from earlier lessons, no more and no fewer. As in Axiom, each idea has an FSRS memory; ideas due for review come first, most faded first, then ideas taught but not yet mastered, weakest first, then the rest (`engine/learn/review.ts`). A mastered idea is recalled with a quick question; an idea not yet mastered gets the kind it falls furthest short on, a slow one when its reasoning lags, never a proof or a program. Each question is served fresh from the bank and never repeated in a set. Lessons do not write their own recall questions. Before anything has been learnt, the first lesson has nothing to review and opens with none.
- Written questions get fresh versions overnight, as in Axiom (`lib/variants/`). At 3 am in India (`vercel.json` runs `/api/cron/variants`, which only `CRON_SECRET` opens; `?dry=1` reports without sending), Sonnet writes variants of the written questions on ideas due for review in the next three days, through the Message Batches API at half price, and a second, independent pass solves each one. Only a variant whose independent answer matches, held to the bank's rules and not a near copy of its template, becomes ready. A written question is served as written the first time and then as a ready variant, each variant once (`serve` in `lib/learn/store.ts`); the reviews may draw on written quick questions that have one. Code questions get none, since only their tests can check them. Reporting a problem with a variant retires it. `tests/unit/variants.test.ts` runs a night against a stand-in Batches API.

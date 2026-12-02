# Bedrock

A personal university: from school mathematics and a first program to the work of a frontier AI lab.

Built with Next.js and TypeScript, hosted on Vercel, with Neon Postgres, the Anthropic API and Modal.
Every change lands through a pull request that passes CI and a working Vercel preview.

## Develop

```sh
npm install
npm run dev          # http://localhost:3000
npm run check        # lint, typecheck, unit tests
npm run build && npm run test:e2e
```

`/api/health` reports whether the database answers, whether each required setting is present and whether the Anthropic API accepts the tutor's key. It returns booleans only.

## The tutor

Every lesson has an AI tutor that behaves as Axiom's does and sits where Axiom's does: Tutor, a tab in the top bar, opens it as a right-hand panel on a laptop and a bottom sheet on a phone or tablet. It talks freely about the lesson and about a solved question, and before a question is solved it gives hints only, never the answer. The server decides the mode and the highest hint level; Claude Haiku 5.5 reads what each message is about and checks every hint for the answer before it is shown, after a code check of its own (`lib/tutor`). It has no spending cap and no message limit; Settings shows what it has spent this month. The browser tests talk to a stand-in for the Anthropic API (`tests/support/mock-anthropic.mjs`).

Project rules for contributors, human or Claude, are in `CLAUDE.md`.

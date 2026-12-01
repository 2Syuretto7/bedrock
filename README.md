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

`/api/health` reports whether the database answers and whether each required setting is present. It returns booleans only.

Project rules for contributors, human or Claude, are in `CLAUDE.md`.

# Portfolio Website

## Workflow: spec first

Each feature has a folder `docs/specs/NNNN-slug/` holding `spec.md` (what and why) and `plan.md` (how, plus the task list).

| Step | Command | Result |
|------|---------|--------|
| 1. Specify | `/spec-new <idea>` | Interview, then `spec.md` with status Draft |
| 2. Plan | `/spec-plan NNNN` | `plan.md` with status Draft |
| 3. Build | `/spec-implement NNNN` | Code and tests, tasks ticked off |
| 4. Review | `/spec-review NNNN` | Independent check against the spec |

- Start each step in a fresh session (`/clear`). Anything the next step needs must be in the files.
- Only the user approves a spec or plan. Set `Status: Approved` after they say so, never on your own judgment.
- Don't write feature code without an approved spec and plan. Typos, small fixes, dependency bumps and other changes whose diff fits in one sentence don't need a spec.
- If the spec turns out to be wrong or incomplete while building, stop and ask. Update the spec before the code.

## Commands

Astro 7 static site, TypeScript, Node 26 (`.nvmrc`). Run `npm ci` once, and `npx playwright install` for the test browsers.

| Command | Use |
|---------|-----|
| `npm run dev` | Dev server at http://localhost:4321/Portfoliowebsite/ |
| `npm run build` | Check the content and build into `dist/` |
| `npm run preview` | Serve the built `dist/` |
| `npm run lint` | Type check with `astro check` |
| `npm test` | All tests: `test:build`, then `test:e2e` |
| `npm run test:build` | Build tests in `tests/build/` (Node's test runner) |
| `npm run test:e2e` | Browser tests in `tests/e2e/` (Playwright; Chromium, Firefox, WebKit) |

A single test:

- `node --test --test-name-pattern="cover" tests/build/content.test.ts`
- `npx playwright test tests/e2e/home.spec.ts --project=chromium -g "order"`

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

The tech stack is not chosen yet. The first plan decides it, and implementing that plan replaces this paragraph with the commands to run, build, lint and test, including how to run a single test.

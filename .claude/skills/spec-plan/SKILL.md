---
name: spec-plan
description: Write the implementation plan for an approved spec in docs/specs/. Use when the user wants to plan a specified feature.
argument-hint: <spec number>
---

Plan spec: $ARGUMENTS

1. Read the spec. If it is not Approved, stop and say so.
2. Explore the code it affects, and reuse what exists. Don't write feature code in this step.
3. Ask the user about decisions that are costly to reverse, such as the framework or hosting, with your recommendation first. Decide the rest yourself.
4. Write `plan.md` next to the spec from [template.md](template.md). Every acceptance criterion needs a check. Prefer an automated test; where that isn't practical, describe the exact manual check. Order the tasks so that each one leaves the project working.
5. If `CLAUDE.md` has no project commands yet, the first task sets up the project with its run, build, lint and test commands and records them there.
6. Summarize the approach and the decisions, and ask for approval. When the user approves, set `Status: Approved`.

Stop there. Tell the user to run `/clear`, then `/spec-implement NNNN`.

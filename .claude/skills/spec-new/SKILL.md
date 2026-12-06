---
name: spec-new
description: Interview the user about a feature idea and write its spec in docs/specs/. Use when the user wants to specify a new feature, or to revise a spec before it is planned.
argument-hint: <idea, or the number of a spec to revise>
---

Write a spec for: $ARGUMENTS

1. Read the existing specs in `docs/specs/` and any code the idea touches, so you don't ask what the repository already answers.
2. Interview the user with AskUserQuestion. Ask about what would change the result: who it is for, what they should be able to do, content, edge cases, constraints and what to leave out. Continue until you could write every acceptance criterion without guessing. Leave implementation choices to the plan unless the user sets one as a constraint.
3. If the idea covers several features that could ship separately, propose a split and specify only the first.
4. Create `docs/specs/NNNN-slug/spec.md` from [template.md](template.md). NNNN is the next free four-digit number, starting at 0001. When revising, edit the existing spec, set it back to Draft, and do the same to its plan if there is one.
5. Show the user the acceptance criteria and any open questions, and ask for approval. When they approve and no open questions remain, set `Status: Approved`.

Stop there. Planning is a separate step: tell the user to run `/clear`, then `/spec-plan NNNN`.

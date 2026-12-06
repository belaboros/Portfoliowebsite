---
name: spec-implement
description: Implement an approved plan from docs/specs/ task by task, with tests. Use when the user wants to build or continue building a specified feature.
argument-hint: <spec number>
---

Implement spec: $ARGUMENTS

1. Read `spec.md` and `plan.md`. If either is not Approved, stop and say so.
2. If on `main` and the repository has commits, create a branch named `NNNN-slug`.
3. Work through the unticked tasks in order. For each one, write the check the plan names and see it fail, implement until it passes, then tick the task in `plan.md`. Setup tasks with no behavior to test only need their commands to run.
4. If reality contradicts the plan, update the plan when it is a detail. Stop and ask when it changes the spec or a decision the user approved.
5. At the end, run every check in the plan's Verification table, plus the full test, lint and build commands from `CLAUDE.md`. Report each command and its actual result, and name anything you could not check.

Leave the statuses as they are. Tell the user to run `/clear`, then `/spec-review NNNN`.

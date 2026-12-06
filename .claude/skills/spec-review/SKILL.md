---
name: spec-review
description: Check an implemented feature against its spec in docs/specs/ using an independent reviewer. Use when the user wants to verify a specified feature before merging.
argument-hint: <spec number>
---

Review the implementation of spec: $ARGUMENTS

1. Run the checks in the plan's Verification table and the test, lint and build commands from `CLAUDE.md`. Keep the output.
2. List the changed files: everything that differs from `main`, including uncommitted and untracked files. If `main` has no commits, list all project files.
3. Start the `spec-reviewer` subagent with the paths of the spec and plan, the changed files and the check output. Don't add your own opinion of the code.
4. Confirm each finding in the code yourself before passing it on.
5. Report the result per acceptance criterion, then the confirmed findings. Fix them only if the user asks.

When every criterion is met, the checks pass and the user accepts the result, set the spec and the plan to `Status: Done`.

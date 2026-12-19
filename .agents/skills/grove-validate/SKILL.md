---
name: grove-validate
description: Audit Grove quiz files for multiple-choice shortcuts without editing. Check structure, answer patterns and application coverage.
---

Use Node 20+ and Git from the repository root. Resolve the course and exact quiz
suffixes from the request. With no suffixes, include all existing quiz files.

    node scripts/quiz-workflow.mjs plan <slug> [suffixes...]
    node scripts/quiz-workflow.mjs check <slug> [suffixes...]

For example, use `node scripts/quiz-workflow.mjs check architectural-styles-for-software-systems M01 CUM1`.
For an explicitly requested pretest audit run scripts/check-assessments.mjs with
the pretest file path instead. Report errors by file and item, counts of uniquely
longest and shortest keys, and application coverage. A nonzero exit blocks bundling.
Do not weaken checks. Short answer and essay prompts are preserved and excluded
from MCQ metrics. Check sets under six manually for repeated positions and length
cues. The script tests labels and text patterns. It cannot establish correctness,
ambiguity or reasoning depth. Report whether an independent review has occurred.
Do not edit, bundle or commit in an audit.

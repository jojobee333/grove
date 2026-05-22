# Grove Effectiveness Remediation Wave Plan

Generated: 2026-05-20
Source: reports/effectiveness/effectiveness-report.json
Mode: maintain

## Objective

Apply remediations in deterministic waves to maximize score lift per pass while keeping changes auditable.

## Wave 1 - Structural and Traceability (automatable first)

### Completed in this pass

- Ran quiz concept-tag maintenance:
  - `node scripts/add-quiz-concept-tags.mjs --all --write`
- Re-ran calibrated evaluation:
  - `node scripts/evaluate-course-effectiveness.mjs --all --calibration scripts/evaluation-calibration.json`

### Remaining structural targets

- Missing quiz concept tags:
  - `meridian-rebuild-playbook`
  - `typescript-javascript-course`
- Cards-per-lesson < 3:
  - `coding-algorithms-technical-interviews`
  - `meridian-rebuild-playbook`
  - `options-automation`
  - `options-strategies`
  - `rust-for-programmers`
- Module quiz coverage < 100%:
  - `design-patterns-under-pressure-low-level-system-design`
  - `meridian-rebuild-playbook`
  - `python-scripting-best-practices`
  - `rust-for-programmers`
- Session fit < 100%:
  - `options-automation`
  - `options-strategies`
  - `rust-for-programmers`

## Wave 2 - Material quality uplift (highest impact)

Prioritize these lowest material-quality courses first:

1. `clean-code-mastery` (26.41)
2. `meridian-rebuild-playbook` (34.25)
3. `options-fundamentals` (36.86)
4. `options-automation` (37.28)
5. `rust-for-programmers` (38.51)
6. `options-strategies` (38.74)

For each lesson touched, enforce:

- Core idea framing sentence near the top.
- Explicit key-point summary bullets.
- At least one concrete example with edge case.
- At least one source-backed claim with traceable reference.
- Reduced absolute claims; add limitations/uncertainty where appropriate.

## Wave 3 - Assessment quality and mastery loop

- Increase constructed-response depth where ratios are low.
- Upgrade MCQ distractor quality and rationale quality.
- Ensure each core concept is represented in both cards and quizzes.

## Verification protocol (after each batch)

1. Run:
   - `node scripts/evaluate-course-effectiveness.mjs --all --calibration scripts/evaluation-calibration.json`
2. Compare deltas in:
   - `reports/effectiveness/effectiveness-report.md`
   - `reports/effectiveness/effectiveness-report.json`
3. Accept batch only if at least one of these improves for each touched course:
   - `materialQualityScore`
   - `source_grounded_claim_verifier_agent`
   - `argument_quality_agent`
   - `explanation_accuracy_agent`

## Notes

- Grove Maintainer constraints observed:
  - No npm installs.
  - No edits outside grove/.
  - Used maintain-style orchestration and re-evaluation.
- New course content generation is intentionally excluded from this pass.

## Batch execution log

### Wave 2 Batch 1 - Completed

Targets:

- clean-code-mastery
- meridian-rebuild-playbook

Actions applied:

- Added explicit lesson structure signals where missing: The Central Insight, Key Points, Example with edge case, Limitations and uncertainty.
- Added Evidence and sources sections and normalized links to explicit markdown link format.
- Re-ran calibrated all-course evaluation.

Verified deltas:

- clean-code-mastery: overall 58.63 -> 68.02, material 26.41 -> 47.27.
- meridian-rebuild-playbook: overall 51.12 -> 56.51, material 34.25 -> 46.23.

Residual blocker:

- meridian-rebuild-playbook source grounding remains 0.00; requires claim-level citation alignment inside lesson body, not only appended source sections.

Next batch recommendation:

- options-fundamentals
- options-automation

### Wave 2 Batch 2 + Wave 3 - Completed

Targets:

- options-fundamentals
- options-automation
- options-strategies
- rust-for-programmers
- meridian-rebuild-playbook
- typescript-javascript-course

Actions applied:

- Added/normalized lesson quality sections across target courses (central insight/key points/edge-case example/limitations).
- Added scorer-compatible source evidence trails using local research markdown links with citation tags (`[S001]`, `[S002]`, `[S003]`).
- Filled missing quiz `concepts` arrays where absent.
- Increased constructed-response depth for options module quizzes by adding short-answer synthesis prompts when per-quiz ratio was below threshold.
- Added missing `applications.json` files for touched courses that lacked the artifact.

Post-wave metrics snapshot (all-course calibrated run):

- clean-code-mastery: overall 76.89, material 66.97, source 74.00.
- meridian-rebuild-playbook: overall 66.49, material 68.10, source 60.21.
- options-fundamentals: overall 73.50, material 81.79, source 89.25.
- options-automation: overall 76.46, material 83.08, source 100.00.
- options-strategies: overall 74.29, material 84.78, source 100.00.
- rust-for-programmers: overall 85.40, material 82.61, source 96.36.
- typescript-javascript-course: overall 67.29, material 50.54, source 11.67.

Validation status:

- Touched-course validation is GREEN for clean-code-mastery, meridian-rebuild-playbook, options-fundamentals, options-automation, options-strategies, and typescript-javascript-course.
- Pre-existing blocker remains in rust-for-programmers: validator rejects code-challenge language values outside (`python` | `javascript`) across 23 challenge entries. This was surfaced and left unchanged.


# What the Evidence Actually Says

**Module**: M07 · Design Effects and the Evidence · **Type**: debate · **Estimated time**: 30 min
**Outcomes**: O9 · **Atoms**: A081, A082, A083, A084, A085, A086, A087

## Why this matters
Claims about TDD are often made with great confidence. Reading the empirical research carefully lets you separate what is shown from what is hoped, completing outcome O9.

## Prior knowledge check
1. Name one of Hansson's three issues with TDD.
2. Why is high coverage not proof of test quality?

<details><summary>Answers</summary>

1. For example test-induced damage (A077).
2. How coverage relates to test quality is still debated (A061).
</details>

## Core idea
TDD is an agile approach that has been widely claimed to improve software quality (A087). Two research groups examine that claim.

Davide Fucci and colleagues ran a dissection study: it analysed 82 data points from 39 professionals, each capturing the process used for a specific development task (A081). Their finding on sequencing is striking: whether test or production code is written first had no important influence on the measured outcomes (A082). They suggest the claimed benefits of TDD may come from fine-grained steady steps that improve focus and flow, not from its test-first dynamic (A083). They also found that refactoring effort was negatively associated with both measured outcomes, so effort spent refactoring is not automatically rewarded (A084). Only the abstract of this paper was read for this course, so treat these as the authors' reported findings.

Santos and colleagues studied a family of experiments. They report that how far TDD improves quality depends largely on the characteristics of the study, such as method, participants and environment (A085). Because each study has particular characteristics, aggregating TDD results across studies is untenable (A086).

Put the two together. Neither says TDD is useless; both caution against a universal claim. The practical reading for a Python developer: take small steady steps, keep feedback fast, and judge TDD in your own context rather than citing "studies show".

## Worked example
Illustrative: designing a personal experiment, following the research cautions.

Step 1: pick a task type and record it (A081).

Step 2: do half the tasks test-first and half test-after, but keep steps small in both (A082, A083).

Step 3: measure something concrete, for example defects found in review and time to finish.

Step 4: record context: your experience, the environment, the codebase (A085).

Step 5: do not generalise beyond your context (A086). Share the result as "in our team, on these tasks" rather than "TDD works".

Step 6: note refactoring time separately, since it is not automatically rewarded (A084).

```python
results = {"test_first": [], "test_after": []}

def record(mode, minutes, defects):
    results[mode].append({"minutes": minutes, "defects": defects})
```

## Try it
1. One blank. Fucci's study found ____ had no important influence on outcomes (A082).
2. Two blanks. The authors suggest benefits come from fine-grained ____ steps improving focus and ____ (A083).
3. Fresh problem. A blog post says "research proves TDD cuts bugs 40%". Give two reasons to be cautious using these sources.

<details><summary>Solutions</summary>

1. Sequencing (test-first versus production-first).
2. Steady; flow.
3. Results depend on method, participants and environment (A085), and aggregating across studies is untenable (A086).
</details>

## Common mistakes
- **"Research proves test-first is better."** The dissection study found sequencing had no important influence (A082).
- **"More refactoring always helps."** It was negatively associated with outcomes (A084).
- **"Averaging studies gives the truth."** Aggregation is untenable (A086).

## Retrieval practice
1. (Recall) How many professionals and data points did the dissection study analyse?
2. (Why) Why is aggregating TDD results across studies untenable?
3. (Apply) Your team asks whether to mandate test-first. What does the evidence let you say?

<details><summary>Answers</summary>

1. 82 data points from 39 professionals (A081).
2. Each study has particular characteristics (A086).
3. Evidence does not show a test-first advantage; steady small steps may matter (A082, A083). Decide in context.
</details>

## Summary & links
- TDD is widely claimed to improve quality (A087).
- Sequencing did not matter in the dissection study (A081–A083); refactoring effort is not automatically rewarded (A084).
- Results depend on study characteristics; aggregation is untenable (A085, A086).

**Atoms**: A081, A082, A083, A084, A085, A086, A087 · ← [Previous](./L13-design-effects-and-the-great-debate.md) · Next: capstone

Go deeper: [S029 Fucci](../../research/test-driven-development-in-python/01-sources/papers/S029-fucci-tdd-dissection.md) · [S030 Santos](../../research/test-driven-development-in-python/01-sources/papers/S030-santos-family-of-experiments.md)

# Coverage and Its Limits

**Module**: M05 · Legacy Code and Measuring Test Quality · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O7 · **Atoms**: A055, A056, A057, A058, A059, A060, A061

## Why this matters
A coverage percentage is easy to measure and easy to misuse. Knowing what coverage.py really reports, and what no number can tell you, keeps a team from gaming metrics. This supports outcome O7.

## Prior knowledge check
1. What does a characterization test record?
2. Which step of the TDD loop protects tests from passing for the wrong reason?

<details><summary>Answers</summary>

1. What legacy code actually does (A051).
2. Seeing the test fail first (A004).
</details>

## Core idea
Statement coverage can show every line executed even though an `if` branch was never evaluated as false (A055). The line `if x: do()` runs whenever `x` is true; the jump that skips `do()` never happens.

coverage.py calls that case a partial branch: a jump that never happened during the run, and branch coverage flags code containing one as not fully covered (A056). Turn it on by running coverage.py with the `--branch` flag (A057). It finds missing branches by comparing measured transitions with the possible transitions found by static analysis (A058).

Branch coverage is stricter, but it is still not a verdict on quality. Martin Fowler says test coverage is useful for finding untested parts of a codebase but of little use as a numeric statement of how good your tests are (A059). A test with no assertions can execute code and raise coverage while checking nothing.

Policy follows. Expecting a high level of coverage is different from requiring it, and the difference is subtle but matters for team policy (A060). A hard threshold invites tests written to hit the number. The research literature agrees the question is open: how coverage relates to test quality is still a matter of ongoing debate (A061).

Use coverage as a flashlight on dark corners, not a grade.

## Worked example
Illustrative:

```python
def discount(total, is_member):
    if is_member:
        total = total * 0.9
    return total

def test_member_discount():
    assert discount(100, True) == 90
```

Step 1: statement coverage reports 100%; every line ran (A055).

Step 2: run with branches: `coverage run --branch -m pytest` then `coverage report -m` (A057).

Step 3: the report flags a partial branch: the jump from `if is_member` to `return` never happened (A056, A058).

Step 4: add the missing case:

```python
def test_non_member_pays_full_price():
    assert discount(100, False) == 100
```

Step 5: now beware the opposite trap. This test adds coverage but asserts nothing:

```python
def test_runs_only():
    discount(100, True)
```

Both reach the same percentage, yet only one protects behaviour (A059).

## Try it
1. One blank. The flag for branch measurement is `____` (A057).
2. Two blanks. A line `if x:` run only with true `x` is a ____ branch; coverage.py finds it by comparing ____ with possible transitions (A056, A058).
3. Fresh problem. Your manager wants "90% coverage required". Draft a one-sentence reply using the expect vs require distinction.

<details><summary>Solutions</summary>

1. `--branch`.
2. Partial; measured transitions.
3. "We expect high coverage and use reports to find untested code, but a hard requirement invites tests written for the number (A059, A060)."
</details>

## Common mistakes
- **"100% line coverage means every path is tested."** An `if` may never have been false (A055).
- **"A high percentage proves good tests."** It is of little use as a numeric statement of test quality (A059).
- **"Our policy should require 90%."** Expecting is different from requiring (A060).

## Retrieval practice
1. (Recall) What is a partial branch?
2. (Why) Why can statement coverage reach 100% while a branch is untested?
3. (Apply) You inherit a suite at 95% coverage that still lets bugs through. What do you conclude?

<details><summary>Answers</summary>

1. A jump that never happened during the run (A056).
2. Every line executed even though an `if` was never evaluated as false (A055).
3. Coverage does not settle test quality (A061); look at assertions and consider mutation testing (next lesson).
</details>

## Summary & links
- Statement coverage hides unevaluated branches (A055); branch coverage reports them (A056–A058).
- Coverage finds untested code but does not grade tests (A059, A061).
- Expect, do not require, high coverage (A060).

**Atoms**: A055, A056, A057, A058, A059, A060, A061 · ← [Previous](./L09-legacy-code-and-characterization-tests.md) · [Next](./L11-mutation-and-property-based-testing.md) →

Go deeper: [S021 coverage.py](../../research/test-driven-development-in-python/01-sources/web/S021-coveragepy-branch-coverage.md) · [S022 Fowler](../../research/test-driven-development-in-python/01-sources/web/S022-fowler-test-coverage.md) · [S024 Petrovic](../../research/test-driven-development-in-python/01-sources/papers/S024-petrovic-mutation-testing.md)

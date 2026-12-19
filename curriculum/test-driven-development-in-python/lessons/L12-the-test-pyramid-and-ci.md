# The Test Pyramid and CI

**Module**: M06 · Beyond Examples: Mutation, Properties and the Suite · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O8 · **Atoms**: A069, A070, A071, A072, A073, A074, A075, A076

## Why this matters
A suite needs a shape and an automatic home. The pyramid guides how many tests of each kind to write, and CI runs them on every change. Together they make TDD sustainable on a team, which is outcome O8.

## Prior knowledge check
1. Which pytest feature lets you tag slow tests?
2. What does a spy record?

<details><summary>Answers</summary>

1. Markers (A019).
2. The calls it receives (A027).
</details>

## Core idea
The practical advice is to write lots of small fast unit tests, some coarse-grained tests and very few high-level end-to-end tests (A069). Mike Cohn's original test pyramid has three layers that a test suite should consist of, from bottom to top (A070): unit, service and user interface. But treating the layer names as precise categories is a misconception, since the names of the layers can be misleading (A071). What matters is the proportion: fast and narrow at the base, slow and broad at the top.

In Python, markers let you slice the suite: mark slow integration tests and run only unit tests in the inner loop of TDD, the rest in CI.

CI has a different goal from local testing: it runs on a separate server on specific triggers (A072). pytest adapts. It detects a CI environment when an environment variable such as `CI` or `BUILD_NUMBER` is set to a non-empty value (A073), and there it no longer truncates the short test summary to the terminal size, so entire failure messages are shown (A074). On GitHub Actions, hosted runners come with Python and PyPy pre-installed in a tools cache, so a workflow can run pytest without installing an interpreter (A075). Even the unittest documentation recommends driving tests from a continuous integration system for production environments (A076).

## Worked example
Illustrative workflow and layout.

Step 1: mark slow tests (A069):

```python
import pytest

@pytest.mark.integration
def test_checkout_against_real_db(): ...
```

Step 2: register the marker and run only the fast base locally: `pytest -m "not integration"`.

Step 3: a workflow file for CI (A072, A075):

```yaml
name: tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12" }
      - run: pip install pytest
      - run: pytest
```

Step 4: when a test fails there, the full failure message appears because pytest detects the `CI` variable (A073, A074).

## Try it
1. One blank. The pyramid says write ____ unit tests and very few end-to-end tests (A069).
2. Two blanks. pytest detects CI via an environment variable such as ____ and then stops ____ the short summary (A073, A074).
3. Fresh problem. Your suite has 20 unit tests and 300 browser tests and takes 40 minutes. Describe the change in shape.

<details><summary>Solutions</summary>

1. Many small fast.
2. `CI`; truncating.
3. Push behaviour down: replace most browser tests with unit and service tests, keep few end-to-end (A069).
</details>

## Common mistakes
- **"The three layer names are strict categories."** They can be misleading (A071).
- **"CI is just running tests elsewhere."** It has a different goal and triggers (A072).
- **"I must install Python in every workflow."** Hosted runners have it pre-installed (A075).

## Retrieval practice
1. (Recall) Which three layers does Cohn's pyramid have?
2. (Why) Why do pytest CI runs show full failure messages?
3. (Apply) How do you keep the TDD inner loop fast but still run everything in CI?

<details><summary>Answers</summary>

1. Three layers from bottom to top (A070): unit, service, user interface.
2. pytest detects CI and stops truncating the summary (A073, A074).
3. Mark slow tests and exclude them locally with `-m`, run all in CI (A069, A072).
</details>

## Summary & links
- Many fast tests, few end-to-end (A069–A071).
- CI has its own goal (A072); pytest detects it (A073, A074).
- GitHub runners ship Python (A075); unittest docs recommend CI (A076).

**Atoms**: A069, A070, A071, A072, A073, A074, A075, A076 · ← [Previous](./L11-mutation-and-property-based-testing.md) · [Next](./L13-design-effects-and-the-great-debate.md) →

Go deeper: [S026 Pyramid](../../research/test-driven-development-in-python/01-sources/web/S026-practical-test-pyramid.md) · [S025 pytest CI](../../research/test-driven-development-in-python/01-sources/web/S025-pytest-ci-pipelines.md) · [S027 Actions](../../research/test-driven-development-in-python/01-sources/web/S027-github-actions-python.md)

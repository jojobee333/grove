# Fixtures and Parametrization

**Module**: M02 · The pytest Toolkit · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O3 · **Atoms**: A010, A011, A012, A013, A014

## Why this matters
TDD only stays fast if each new test costs seconds. Fixtures remove repeated setup and parametrization removes repeated test bodies, so you can use them to keep the red-green loop short, which supports outcome O3 (write isolated, readable pytest tests).

## Prior knowledge check
1. What are the five steps of Canon TDD?
2. Why do we add tests one at a time?

<details><summary>Answers</summary>

1. List scenarios, one test, make it pass with all earlier tests, optionally refactor, repeat (A002–A005).
2. To keep each step small so a failure points at the last change (A003).
</details>

## Core idea
A test fixture is the preparation needed to perform one or more tests, plus any associated cleanup actions (A012). The idea comes from xUnit frameworks such as unittest, where it is built into setUp and tearDown methods.

pytest has its own fixture mechanism. When pytest goes to run a test, it looks at the parameters in the test function's signature, and then searches for fixtures that have the same names as those parameters (A010). It runs those fixtures, captures what they return, and passes those objects into the test function as arguments (A010). That is dependency injection by name: you never call the fixture yourself.

The official fixtures page describes pytest's fixture system as extremely flexible: it lets you boil down complex requirements for tests into simpler, organised functions (A011). For TDD, the benefit is concrete. When a new test needs a configured object, you request it by name instead of copying five lines of setup.

Parametrization is the companion feature for repeated test bodies. The built-in `pytest.mark.parametrize` decorator enables parametrization of arguments for a test function (A014). In the official example, the decorator defines three (test_input, expected) tuples, so the function runs three times using them in turn (A013). Each run is a separate test with its own pass or fail result.

This pairs well with the test list from L01: each list item that has the same shape but different data becomes one row of a parametrize table instead of a copy of the test.

## Worked example
We will test-drive a `normalize_phone` function. This example is illustrative.

Fixture: a reusable sample input provided by name.

```python
import pytest

@pytest.fixture
def raw_numbers():
    return ["(555) 010-1234", "555.010.1234", "555 010 1234"]

def test_all_variants_normalize_to_digits(raw_numbers):
    # pytest sees the parameter name 'raw_numbers' and injects the fixture result (A010)
    assert {normalize_phone(n) for n in raw_numbers} == {"5550101234"}
```

Step 1: pytest sees the parameter `raw_numbers`, finds the fixture with that name, runs it and passes the returned list in (A010).

Step 2: now the test list has several cases that share a shape: each input has one expected output. Convert them to a parametrized test (A013, A014):

```python
@pytest.mark.parametrize(
    "raw, expected",
    [
        pytest.param("(555) 010-1234", "5550101234", id="parentheses"),
        pytest.param("555.010.1234", "5550101234", id="dots"),
        pytest.param("555 010 1234", "5550101234", id="spaces"),
        pytest.param("", "", id="empty-string"),
    ],
)
def test_normalize_phone(raw, expected):
    assert normalize_phone(raw) == expected
```

Step 3: run `pytest -v`. Each row appears as a separate test whose id names the scenario, for example `test_normalize_phone[dots]`. A failing id tells you which case broke.

Step 4: the minimal implementation that makes all four rows green is:

```python
def normalize_phone(raw):
    return "".join(ch for ch in raw if ch.isdigit())
```

## Try it
1. One blank. Complete the test so that pytest injects the fixture: `def test_uses_numbers(____): assert len(raw_numbers) == 3`.
2. Two blanks. Finish the decorator: `@pytest.mark.____("a, b", [(1, 2), (2, 4)])` and the test signature `def test_double(____, b):`.
3. Fresh problem. Write a parametrized test for `is_even` with four rows including zero and a negative number.

<details><summary>Solutions</summary>

1. `raw_numbers` (the parameter name must match the fixture name) (A010).
2. `parametrize` and `a` (A013, A014).
3. For example `@pytest.mark.parametrize("n, expected", [(0, True), (1, False), (2, True), (-3, False)])` with `assert is_even(n) is expected`.
</details>

## Common mistakes
- **"I need to call the fixture function in my test."** It feels right because fixtures look like ordinary functions. pytest runs the fixture for you and passes its result in by parameter name (A010).
- **"Fixtures are only a way to share setup code."** Setup is part of it, but a fixture also carries cleanup actions (A012).
- **Putting very different scenarios in one parametrize table.** Parametrization suits cases of the same shape; a row that needs different setup or different assertions deserves its own test (A013).

## Retrieval practice
1. (Recall) How does pytest decide which fixtures to run for a test?
2. (Why) Why is parametrization better than copying a test body three times?
3. (Apply) You have a test that builds a `Cart` with two items in its first three lines, and four other tests that repeat those lines. What do you change?

<details><summary>Answers</summary>

1. It reads the test function's parameter names and finds fixtures with the same names (A010).
2. Each row runs as a separate test with its own result, so failures are specific, and the body is written once (A013, A014).
3. Move the three lines into a `@pytest.fixture` function that returns the `Cart`, and request it by parameter name in all five tests (A010, A011).
</details>

## Summary & links
- A fixture is preparation for tests plus any cleanup (A012).
- pytest injects fixtures by matching parameter names (A010).
- Fixtures turn complex requirements into simpler functions (A011).
- `parametrize` runs one test function once per tuple (A013, A014).

**Atoms**: A010, A011, A012, A013, A014 · ← [Previous](./L02-refactoring-and-premature-abstraction.md) · [Next](./L04-monkeypatch-tmp-path-and-markers.md) →

Go deeper: [S004 fixtures](../../research/test-driven-development-in-python/01-sources/web/S004-pytest-fixtures.md) · [S005 parametrize](../../research/test-driven-development-in-python/01-sources/web/S005-pytest-parametrize.md)

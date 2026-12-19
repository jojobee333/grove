# Legacy Code and Characterization Tests

**Module**: M05 · Legacy Code and Measuring Test Quality · **Type**: applied · **Estimated time**: 25 min
**Outcomes**: O6 · **Atoms**: A051, A052, A053, A054

## Why this matters
Most real Python code you touch was written without tests. You cannot test-drive code that already exists, yet you must change it safely. Characterization tests give you a safety net first, which is the heart of outcome O7.

## Prior knowledge check
1. What are the three steps of red-green-refactor?
2. Why is a test run red before it is made green?

<details><summary>Answers</summary>

1. Write a failing test, make it pass, then refactor (A001–A003).
2. To prove the test can fail, so a later pass means something (A004).
</details>

## Core idea
Characterization testing describes what legacy code actually does rather than judging whether it is correct (A051). You are not asking "is this right?" but "what does it do today?" Once that behaviour is pinned down, you can refactor and know whether you changed it.

Michael Feathers' procedure is simple. Write a characterization test with a placeholder expectation, run it, then paste the observed output into the test so it passes (A052). The failure message tells you the real value. Feathers even names his first test `x` because he does not yet know what the `formatText` function will do (A053).

This looks like cheating, and Beck's canon says as much for new work. Copying actual computed values into expected values is a mistake in new TDD work, yet it is the technique in legacy characterization tests (A054). The reason is the direction of knowledge. In new work the test states intent before the code exists; in legacy work the code is the only specification you have.

In Python, `assert result == "placeholder"` fails with a clear diff; copy the actual value in. For bigger outputs, add several inputs and record them, including odd inputs that reveal surprising behaviour. Treat surprises as notes to investigate, not as automatic bugs: someone may depend on them.

## Worked example
Illustrative legacy function:

```python
def format_name(first, last, title=None):
    n = (first or "") + " " + (last or "")
    if title:
        n = title + ". " + n
    return n.strip()
```

Step 1: write a placeholder test (A052, A053):

```python
def test_x():
    assert format_name("Ada", "Lovelace") == "???"
```

Step 2: run it; pytest reports `'Ada Lovelace' == '???'`. Paste the observed value:

```python
def test_plain_name():
    assert format_name("Ada", "Lovelace") == "Ada Lovelace"
```

Step 3: probe more inputs the same way, including edge cases:

```python
def test_missing_last_name_is_stripped():
    assert format_name("Ada", None) == "Ada"

def test_title_prefix():
    assert format_name("Ada", "Lovelace", "Dr") == "Dr. Ada Lovelace"
```

Step 4: refactor with the tests green. If a test turns red, you changed behaviour (A051).

## Try it
1. One blank. A characterization test starts with a ____ expectation (A052).
2. Two blanks. Characterization tests record what code ____ does, not what it ____ to do (A051).
3. Fresh problem. `slugify("Hello  World")` returns `"hello--world"`. Write the characterization test and say whether you would fix it now.

<details><summary>Solutions</summary>

1. Placeholder.
2. Actually; should.
3. `assert slugify("Hello  World") == "hello--world"`. Do not fix inside the test; record it, then decide separately, since callers may depend on it (A051).
</details>

## Common mistakes
- **"Characterization tests prove the code is correct."** They only describe current behaviour (A051).
- **"Pasting actual values is always wrong."** It is a mistake in new TDD work but the technique in legacy characterization (A054).
- **Skipping the failing run.** The placeholder failure is how you discover the actual value (A052).

## Retrieval practice
1. (Recall) What do you do with the observed output in a characterization test?
2. (Why) Why is copying actual values acceptable for legacy code but not new code?
3. (Apply) You must change an untested `calculate_tax` function. What is your first step?

<details><summary>Answers</summary>

1. Paste it into the test as the expected value (A052).
2. In new work the test states intent first; in legacy work the code is the only specification (A054).
3. Write characterization tests with placeholder expectations, record the outputs, then change the code (A051, A052).
</details>

## Summary & links
- Characterization tests describe actual behaviour (A051).
- Placeholder, run, paste (A052); Feathers' first test is named `x` (A053).
- Copying actual values is legitimate here only (A054).

**Atoms**: A051, A052, A053, A054 · ← [Previous](./L08-isolating-time-databases-and-async.md) · [Next](./L10-coverage-and-its-limits.md) →

Go deeper: [S020 Feathers](../../research/test-driven-development-in-python/01-sources/web/S020-feathers-characterization-testing.md) · [S010 Beck](../../research/test-driven-development-in-python/01-sources/web/S010-beck-canon-tdd.md)

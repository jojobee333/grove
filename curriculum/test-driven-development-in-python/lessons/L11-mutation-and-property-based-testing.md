# Mutation and Property-Based Testing

**Module**: M06 · Beyond Examples: Mutation, Properties and the Suite · **Type**: advanced · **Estimated time**: 35 min
**Outcomes**: O7 · **Atoms**: A062, A063, A064, A065, A066, A067, A068

## Why this matters
Coverage tells you code ran, not whether tests would notice a bug. Mutation testing asks that question directly, and Hypothesis finds inputs you would never write by hand. Both extend the example-based tests of TDD, serving outcome O7.

## Prior knowledge check
1. Why can 100% statement coverage miss a branch?
2. What does `parametrize` give you?

<details><summary>Answers</summary>

1. An `if` may never have evaluated false (A055).
2. One test function run over many input cases (A013).
</details>

## Core idea
Artificial defects called mutants identify holes in a test suite and suggest concrete additional tests (A062). A mutation tool changes your code slightly, for example turning `>` into `>=`, and reruns your tests. If a test fails, the mutant is killed. A live mutant that survives the test run points at a gap that could have prevented a real bug had it been reported (A064). Scale is real: one study analysed almost 15 million mutants to see how they influenced developers and how they relate to real faults (A063).

Property-based testing flips the approach. Instead of choosing examples, you describe a property that must hold for all inputs and let a tool generate them. The `given` decorator is Hypothesis's standard entrypoint and takes a strategy describing the inputs the test accepts (A065). By default Hypothesis generates 100 random inputs, which you can change with the `max_examples` setting (A066). A Hypothesis test is a regular Python function, so pytest or unittest runs it in all the normal ways (A067).

When a property fails, Hypothesis does not hand you a random monster. It reports a concrete failing case such as `n=50` after shrinking, instead of an arbitrary large random input (A068).

The two techniques complement TDD. Your red-green examples define intended behaviour; mutants test whether the examples are strong enough; properties explore beyond them.

## Worked example
Illustrative function and example test:

```python
def is_adult(age):
    return age >= 18

def test_adult():
    assert is_adult(30)
    assert not is_adult(5)
```

Step 1: a mutant changes `>=` to `>`. Both assertions still pass, so the mutant survives (A064).

Step 2: the surviving mutant suggests a concrete test (A062):

```python
def test_boundary_is_adult():
    assert is_adult(18)
```

Now the mutant is killed.

Step 3: add a property with Hypothesis (A065, A067):

```python
from hypothesis import given, settings, strategies as st

@settings(max_examples=200)           # default is 100 (A066)
@given(st.integers(min_value=0, max_value=150))
def test_adult_is_monotonic(age):
    if is_adult(age):
        assert is_adult(age + 1)
```

Step 4: if a bug existed, Hypothesis shrinks the failure to a small value and reports it (A068).

## Try it
1. One blank. A mutant that no test kills is called a ____ mutant (A064).
2. Two blanks. Hypothesis's entrypoint decorator is `____`, and the default number of generated inputs is ____ (A065, A066).
3. Fresh problem. Write a property for `sorted(xs)`: the output length equals the input length.

<details><summary>Solutions</summary>

1. Surviving (live).
2. `given`; 100.
3. `@given(st.lists(st.integers()))` then `assert len(sorted(xs)) == len(xs)`.
</details>

## Common mistakes
- **"Surviving mutants are noise."** Each one points at a gap that could have caught a real bug (A064).
- **"Hypothesis needs a special runner."** It is a regular Python function (A067).
- **"A shrunk failure is a different bug."** Shrinking reports the minimal case of the same failure (A068).

## Retrieval practice
1. (Recall) What is a mutant?
2. (Why) Why does shrinking help debugging?
3. (Apply) A mutant replacing `<` with `<=` survives. What do you do?

<details><summary>Answers</summary>

1. An artificial defect used to find holes in a test suite (A062).
2. It reports a concrete small failing case rather than a huge random input (A068).
3. Write a test at the boundary that distinguishes the two operators (A064).
</details>

## Summary & links
- Mutants expose weak tests (A062–A064).
- Hypothesis generates inputs from strategies (A065, A066), runs under pytest (A067) and shrinks failures (A068).

**Atoms**: A062, A063, A064, A065, A066, A067, A068 · ← [Previous](./L10-coverage-and-its-limits.md) · [Next](./L12-the-test-pyramid-and-ci.md) →

Go deeper: [S024 Petrovic](../../research/test-driven-development-in-python/01-sources/papers/S024-petrovic-mutation-testing.md) · [S023 Hypothesis](../../research/test-driven-development-in-python/01-sources/web/S023-hypothesis-quickstart.md)

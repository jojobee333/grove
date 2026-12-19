# Refactoring and Premature Abstraction

**Module**: M01 · The Red-Green-Refactor Loop · **Type**: applied · **Estimated time**: 25 min
**Outcomes**: O2 · **Atoms**: A007, A008, A009

## Why this matters
The loop from L01 only keeps paying off if the third step actually happens. Learning to spot a skipped refactor and a premature abstraction is outcome O2, and it protects every later lesson, because tests you cannot trust or code you cannot change defeat the point of TDD.

## Prior knowledge check
1. What does the green step allow you to change?
2. What does Canon TDD do with a test list when the list is empty?

<details><summary>Answers</summary>

1. Only enough code to make the new test and all earlier tests pass.
2. The loop ends; you repeat until the list is empty.
</details>

## Core idea
Martin Fowler writes that the most common way he hears of TDD going wrong is neglecting the third step (A007). The refactor step is where you improve the structure of working code while the tests stay green. If you skip it, each cycle leaves a little mess, and the code that tests were meant to protect gets harder to change. The mistaken belief is that TDD is finished when the test passes (A007).

The opposite mistake also exists. Beck lists abstracting too soon among the mistakes in Canon TDD, with the rule that duplication is a hint, not a command (A008). When two pieces of code look alike you may be tempted to extract a function, a base class or a config table immediately. Early abstractions encode a guess about how the code will vary. If the guess is wrong, the abstraction is harder to undo than the duplication would have been. A better rule is to let a third example or a failing test show you the real shape.

Both mistakes sit on the same step. In the refactor step you change structure and not behaviour, so the test list stays untouched and the bar stays green. The test list gives you a place to park ideas: when you see something to improve mid-cycle, write it on the list and continue (A009). For a stack, the list might name push, pop and pop-on-empty before any production code exists (A009), and a later note such as "extract shared validation" waits until two cases genuinely need it.

## Worked example
A learner has made two tests green for a price calculator. This example is illustrative.

```python
def price_with_tax(amount):
    return round(amount * 1.2, 2)

def price_with_discount(amount):
    return round(amount * 0.9, 2)
```

Step 1: notice the shared `round(... , 2)` and the multiplication. It is tempting to build `apply_rate(amount, rate)` and a registry of rates now. That is premature (A008): there are only two cases and we do not know what the third will look like.

Step 2: do the cheap refactoring instead. The two functions are fine as they are; rename `amount` to `net_amount` if that is clearer, and run the tests.

Step 3: a third test arrives, `price_with_shipping`, which needs different rounding. The duplication now has a shape: three functions that multiply and round, with one exception. Extract a small helper only where the code really matches:

```python
def _rounded(value):
    return round(value, 2)
```

Step 4: write the next idea on the list, for example "support currency codes", and leave it for later (A009).

The lesson is that the refactor step is real work, and that it is guided by what the tests and code show you now (A007, A008).

## Try it
1. One blank. A commit log reads: `add test`, `make test pass`, `add test`, `make test pass`, `add test`, `make test pass`. Which step is missing? ____
2. Two blanks. Two functions differ only in a constant. You have two tests. Should you extract now? ____ Why? Because duplication is a ____, not a command.
3. A fresh situation: your list has "empty basket costs zero", "one item", "two items", and you notice that three tests build the same basket. Decide whether to refactor now or write a list item, and name what you would extract.

<details><summary>Solutions</summary>

1. The refactor step (A007).
2. Probably not yet; hint (A008).
3. Refactor now is fine because it is test setup duplication in green state: extract a small helper or fixture. Do not introduce a `Basket` base class; add that to the list if a real need appears (A008, A009).
</details>

## Common mistakes
- **"The test passed, so I am done."** It feels right because green feels like completion. The most common way to screw up TDD is neglecting the third step (A007).
- **"Duplication must be removed immediately."** It feels right because duplication looks messy. Duplication is a hint, not a command; abstracting too soon is a recognised mistake (A008).
- **Keeping ideas in your head.** It feels efficient, but the test list is the place to park them so the current cycle stays small (A009).

## Retrieval practice
1. (Recall) According to Fowler, what is the most common way to screw up TDD?
2. (Why) Why is abstracting too soon a mistake even though the duplication is real?
3. (Apply) You are green and see three similar functions plus an unrelated naming problem. What do you do now, and what goes on the list?

<details><summary>Answers</summary>

1. Neglecting the third step, refactoring (A007).
2. An early abstraction commits to a guess about how the code will vary; duplication is a hint, not a command (A008).
3. Refactor the matching parts while green if they genuinely match; write the naming problem on the list for a later cycle (A008, A009).
</details>

## Summary & links
- Neglecting the refactor step is the most common way to screw up TDD (A007).
- Abstracting too soon is a mistake: duplication is a hint, not a command (A008).
- Use the test list to park ideas instead of widening the current step (A009).

**Atoms**: A007, A008, A009 · ← [Previous](./L01-red-green-refactor-and-the-test-list.md) · [Next](./L03-fixtures-and-parametrization.md) →

Go deeper: [S009 Fowler on TDD](../../research/test-driven-development-in-python/01-sources/web/S009-fowler-tdd.md) · [S010 Canon TDD](../../research/test-driven-development-in-python/01-sources/web/S010-beck-canon-tdd.md)

# Red-Green-Refactor and the Test List

**Module**: M01 · The Red-Green-Refactor Loop · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O1 · **Atoms**: A001, A002, A003, A004, A005, A006, A022

## Why this matters
You want to apply TDD in real Python projects, and every later technique in this course (fixtures, doubles, CI) only pays off if you can work in tiny verified steps. This lesson gives you the loop itself, so that by the end you can grow a function one failing test at a time, which is outcome O1.

## Prior knowledge check
1. What does `assert add(2, 3) == 5` do when `add(2, 3)` returns `6`?
2. What command runs all the tests in a folder with pytest?

<details><summary>Answers</summary>

1. It raises `AssertionError`, and pytest reports the test as failed.
2. `pytest` (run from the project folder, ideally inside a virtual environment).
</details>

## Core idea
Test-driven development is a technique that guides software development by writing tests before the code they check (A001). It is not "write lots of tests"; it is a loop in which each new piece of behaviour starts life as a test that fails.

The smallest thing you write in this loop is a test case. In unittest's vocabulary a test case is the individual unit of testing: it checks one specific response to one particular set of inputs (A022). In pytest, a test case is simply a function whose name starts with `test_`.

Kent Beck's description of the loop, called Canon TDD, has five steps. First, write a list of the test scenarios you want to cover (A002). The list is a plan you can edit; it keeps you from holding every case in your head, and it keeps you from trying to solve everything at once. Second, turn exactly one item on the list into an actual, concrete, runnable test (A003). Exactly one: not two, not the whole list. Third, change the code to make that test, and all previous tests, pass (A004). Fourth, optionally refactor. Fifth, repeat until the list is empty (A005).

The colour names come from the test runner: red means a test fails, green means everything passes, and refactor means you improve the structure while the bar stays green. Martin Fowler's version of the cycle starts the same way: write a test for the next bit of functionality you want to add (A006).

Two details matter in practice. The green step is limited: you change code only until the new test and all earlier tests pass (A004). If you notice other improvements, you add them to the list or save them for the refactor step. And the red step has a purpose: if a brand-new test passes immediately, you have learned that the test checks nothing new, or that the behaviour already existed.

## Worked example
Suppose we want a `slugify` function that turns titles into URL slugs. This is an illustrative example, not a claim about any source.

Step 1, the list (A002):

```text
- lowercases a single word
- replaces spaces with hyphens
- strips leading and trailing spaces
- collapses repeated spaces
```

Step 2, one list item becomes a test (A003). Put this in `test_slugify.py`:

```python
from slugs import slugify

def test_lowercases_a_single_word():
    assert slugify("Hello") == "hello"
```

Run `pytest`: it fails with `ModuleNotFoundError` or `ImportError`, which is a legitimate red. Create `slugs.py` with just enough code:

```python
def slugify(text):
    return text.lower()
```

Step 3, green (A004): the test passes. Add the next list item as a test:

```python
def test_replaces_spaces_with_hyphens():
    assert slugify("Hello World") == "hello-world"
```

It is red, because `"hello world"` differs from `"hello-world"`. Change the code just enough:

```python
def slugify(text):
    return text.lower().replace(" ", "-")
```

Both tests pass, including the earlier one (A004). The next two list items will force `strip()` and a regular expression or `split()`. After each green step you may refactor, and you repeat until the list is empty (A005). Each cycle takes about a minute; if one takes ten, the step was too big and the test list item should be split.

## Try it
1. Fill the blank. The list says "strips leading and trailing spaces". Complete the test: `assert slugify("  hi  ") == "____"`.
2. Two blanks. The list says "collapses repeated spaces". Write the test and the minimal change: `assert slugify("a   b") == "____"`; and `return "-".join(text.lower().____())`.
3. Fresh problem. Start a list for a `Stack` class with `push`, `pop` and `is_empty`, then write the first failing test only.

<details><summary>Solutions</summary>

1. `"hi"`. The test fails until the implementation calls `strip()`.
2. `"a-b"`, and `split()` (with no argument) splits on any run of whitespace, so `"-".join(text.lower().split())` handles stripping and collapsing together.
3. List: new stack is empty; push makes it non-empty; pop returns the last pushed item; pop on empty raises an error. First test: `def test_new_stack_is_empty(): assert Stack().is_empty()`.
</details>

## Common mistakes
- **"If I write tests first, I am doing TDD."** It feels right because the name says test-driven. Canon TDD is a loop: one test at a time, minimal code to pass, then refactor. Writing a whole suite first is not the loop (A003).
- **"Green means I am finished."** It feels right because the bar is green. Green only means the current list item passes; the loop continues until the list is empty (A005).
- **Writing the full implementation to pass a trivial test.** Changing the code beyond what the new test and earlier tests require breaks the step discipline (A004).

## Retrieval practice
1. (Recall) What are the five steps of Canon TDD?
2. (Why) Why does Canon TDD turn exactly one list item into a test at a time?
3. (Apply) You have a list with four scenarios for `slugify`. You write four tests at once and then the implementation. Which step did you break, and how do you fix your process?

<details><summary>Answers</summary>

1. List scenarios; turn one into a failing test; make it and all previous tests pass; optionally refactor; repeat until the list is empty (A002–A005).
2. It keeps each step small so a failure points at the last change, and it stops you solving unwritten cases in advance (A003).
3. You broke the one-test-at-a-time step (A003). Fix it by keeping the other three on the list and writing only the next test, running it red, and making it green before touching the next.
</details>

## Summary & links
- TDD guides development by writing tests before the code they check (A001).
- Canon TDD: list, one test, make it pass with all earlier tests, optionally refactor, repeat (A002–A005).
- A test case checks one response to one set of inputs (A022).
- Each cycle begins with a test for the next bit of functionality (A006).

**Atoms**: A001, A002, A003, A004, A005, A006, A022 · [Next](./L02-refactoring-and-premature-abstraction.md) →

Go deeper: [S010 Canon TDD](../../research/test-driven-development-in-python/01-sources/web/S010-beck-canon-tdd.md) · [S009 Fowler on TDD](../../research/test-driven-development-in-python/01-sources/web/S009-fowler-tdd.md)

# Loop Invariants

**Module**: M06 · Correctness · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O8 · **Atoms**: A119, A120, A121, A122, A123, A124

## Why this matters
Tests show that code works on the inputs you tried. A loop invariant lets you argue that it works on all of them. This lesson teaches the three-step invariant argument at an intuition level and applies it to the loops from earlier lessons. It supports outcome O8.

## Prior knowledge check
1. In binary search, what stays true about the range `[lo, hi)` after each step?
2. What does induction need: a base case and what else?

<details><summary>Answers</summary>

1. If the key is present, it is still inside the range (A123).
2. An inductive step that carries the claim from one case to the next.
</details>

## Core idea
A loop invariant is a property that is true before and after each iteration of a loop (A119). A proof with an invariant has three steps. Initialization: it holds before the loop. Maintenance: each iteration preserves it. Termination: at exit it implies the goal (A120).

The structure mirrors mathematical induction. A loop invariant plays the role of the inductive hypothesis in a proof about a recursive version of the same loop (A121).

Two examples. For a loop that finds the maximum, the invariant is that `m` is the largest of the items seen so far, which becomes the answer when every item has been seen (A122). For binary search, a useful invariant is that if the key is present it lies between the low and high indexes, so each step may shrink the range without losing the key (A123).

The main skill is choosing the invariant. A weak or misstated invariant proves nothing useful, so you must pick one strong enough to imply the goal at loop exit (A124). "i is non-negative" is true but proves nothing about the maximum.

## Worked example
Illustrative: prove a maximum-finding loop.

```python
def maximum(items):
    m = items[0]
    for k in range(1, len(items)):
        if items[k] > m:
            m = items[k]
    return m
```

Step 1: choose the invariant: before each iteration with index k, `m` is the largest of `items[0:k]` (A119, A122).

Step 2: initialization. Before the first iteration k = 1, and `m = items[0]` is the largest of the one item `items[0:1]` (A120).

Step 3: maintenance. If `items[k]` exceeds `m`, we assign it, so `m` is the largest of `items[0:k+1]`; otherwise `m` already is (A120).

Step 4: termination. The loop ends with k = len(items), so `m` is the largest of the whole list, which is the goal (A120, A122).

Step 5: replace the invariant with "m is at least items[0]". It survives every iteration, yet at exit it does not imply the goal, so it is too weak (A124).

## Try it
1. One blank. The three invariant steps are initialization, maintenance and ____ (A120).
2. Two blanks. A loop invariant corresponds to the inductive ____ in a proof about the ____ version (A121).
3. Fresh problem. Give the invariant for a loop that sums a list into `total` (A119, A120).

<details><summary>Solutions</summary>

1. Termination.
2. Hypothesis; recursive.
3. "Before each iteration with index k, `total` equals the sum of `items[0:k]`."
</details>

## Common mistakes
- **"Any true statement about the loop is an invariant worth using."** It must be strong enough to imply the goal (A124).
- **"Skip initialization; it is obvious."** All three steps are required (A120).
- **"Invariants are only for recursion."** They play the same role as the inductive hypothesis for loops (A121).

## Retrieval practice
1. (Recall) Define a loop invariant.
2. (Why) Why is the termination step needed?
3. (Apply) State the binary-search invariant.

<details><summary>Answers</summary>

1. A property true before and after each iteration (A119).
2. At exit the invariant must imply the goal (A120).
3. If the key is present, it lies between low and high (A123).
</details>

## Summary & links
- An invariant holds before and after every iteration (A119).
- Prove initialization, maintenance, termination (A120, A121).
- Pick it strong enough to give the goal (A122–A124).

**Atoms**: A119, A120, A121, A122, A123, A124 · ← [Previous](./L14-recursion-depth-in-python.md) · [Next](./L16-proof-versus-testing.md) →

Go deeper: [S020 loop invariant](../../research/algorithms-and-data-structures-foundations/01-sources/web/S020-loop-invariant.md)

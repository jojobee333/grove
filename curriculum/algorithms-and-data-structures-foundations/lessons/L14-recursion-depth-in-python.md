# Recursion Depth in Python

**Module**: M05 · Sorting, Searching and Recursion · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O7 · **Atoms**: A104, A105, A106, A107, A108, A109, A110, A111

## Why this matters
Recursion is natural for trees and divide-and-conquer, but Python limits how deep it may go. A recursive function that works on 100 items can crash on 5,000. This lesson explains the limit and the standard fix. It supports outcome O7.

## Prior knowledge check
1. What recursion depth does a divide-and-conquer algorithm such as mergesort reach?
2. Where does a function call keep its local variables?

<details><summary>Answers</summary>

1. About lg n levels, which is small (A095).
2. In a stack frame on the call stack.
</details>

## Core idea
Python limits interpreter stack depth so that infinite recursion raises an error instead of overflowing the C stack and crashing (A104). A typical implementation allows about 1000 nested recursive calls (A105). When nested calls exceed the limit, Python raises a `RecursionError` (A110).

You might raise the limit, but the highest usable value depends on the platform, so `sys.setrecursionlimit` is not a reliable fix (A107).

Tail-call elimination would help, but Python does not do it, partly because removing stack frames would leave tracebacks without the frames that show the recursion (A106). Believing that Python optimises tail recursion is wrong: every recursive call, even a tail call, uses a new stack frame (A109).

The standard fix is to rewrite a recursion that would go deeper than about 1000 levels as a loop, or as a loop with an explicit stack (A108). A recursive sum of a list with 5,000 items raises `RecursionError` under the default limit, whereas a `for` loop sums it with one frame (A111).

Depth, not total work, is the issue. Divide-and-conquer recursion halves the problem, so its depth stays small; linear recursion on n items needs n frames.

## Worked example
Illustrative: the same sum, three ways.

```python
def rsum(xs, i=0):
    if i == len(xs):
        return 0
    return xs[i] + rsum(xs, i + 1)     # one frame per item

def lsum(xs):
    total = 0
    for x in xs:
        total += x
    return total

def dfs_stack(graph, start):
    seen, stack = set(), [start]
    while stack:
        v = stack.pop()
        if v not in seen:
            seen.add(v)
            stack.extend(graph[v])
    return seen
```

Step 1: `rsum(list(range(5000)))` needs 5,000 nested calls, past the typical limit of about 1000, so it raises `RecursionError` (A105, A110, A111).

Step 2: `lsum` does the same work in one frame (A111, A108).

Step 3: even if you rewrite it in tail-call form with an accumulator, Python still adds a frame for each call (A106, A109).

Step 4: `dfs_stack` shows the second fix: replace the call stack with an explicit list used as a stack (A108).

Step 5: raising the limit might work on one machine and crash on another (A107).

## Try it
1. One blank. Exceeding the interpreter limit raises a ____ (A110).
2. Two blanks. A typical Python allows about ____ nested calls, and it ____ eliminate tail calls (A105, A106).
3. Fresh problem. Give the two rewrites for a recursion that would exceed the limit (A108).

<details><summary>Solutions</summary>

1. RecursionError.
2. 1000; does not.
3. "A loop, or a loop with an explicit stack (A108)."
</details>

## Common mistakes
- **"Python optimises tail recursion."** Every call uses a new frame (A109).
- **"Just raise the recursion limit."** The highest usable limit is platform-dependent (A107).
- **"The limit exists to annoy."** It prevents C stack overflow crashes (A104).

## Retrieval practice
1. (Recall) Why does Python limit recursion depth?
2. (Why) Why does Python not eliminate tail calls?
3. (Apply) A recursive sum over 5,000 items fails. What do you do?

<details><summary>Answers</summary>

1. So infinite recursion raises an error instead of crashing the C stack (A104).
2. Removing frames would drop tracebacks that show the recursion (A106).
3. Use a loop (A108, A111).
</details>

## Summary & links
- About 1000 nested calls; beyond that, RecursionError (A104, A105, A110).
- No tail-call elimination; raising the limit is unreliable (A106, A107, A109).
- Rewrite deep recursion as a loop or an explicit stack (A108, A111).

**Atoms**: A104, A105, A106, A107, A108, A109, A110, A111 · ← [Previous](./L13-binary-search-and-bisect.md) · [Next](./L15-loop-invariants.md) →

Go deeper: [S027 sys recursionlimit](../../research/algorithms-and-data-structures-foundations/01-sources/web/S027-sys-recursionlimit.md) · [S025 rossum tail recursion](../../research/algorithms-and-data-structures-foundations/01-sources/web/S025-rossum-tail-recursion.md)

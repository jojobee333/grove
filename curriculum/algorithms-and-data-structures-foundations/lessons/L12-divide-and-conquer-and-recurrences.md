# Divide and Conquer and Recurrences

**Module**: M05 · Sorting, Searching and Recursion · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O6 · **Atoms**: A089, A090, A091, A092, A093, A094, A095

## Why this matters
Mergesort, binary search and many tree algorithms share one design: split the problem, solve the pieces, combine. Their running times come from recurrences, and reading a recurrence is a core skill for predicting cost. It supports outcome O6.

## Prior knowledge check
1. How many compares does mergesort use at most for N items?
2. What does a recursive function need to stop?

<details><summary>Answers</summary>

1. N lg N (A079).
2. A base case.
</details>

## Core idea
Divide and conquer splits a problem into a subproblems, each of size n/b, solves them recursively and combines the answers (A089). The cost is written as a recurrence, T(n) = aT(n/b) + f(n), where f(n) is the split-and-combine work.

Merge sort has T(n) = 2T(n/2) + O(n), which solves to O(n log n) (A090). Binary search has T(n) = T(n/2) + O(1): one half-size subproblem and constant work per call, giving O(log n) (A093).

To solve a recurrence, picture the recursion tree. It has one node per call, so the total cost is the sum of the work over all levels of the tree (A092). Merge sort on n = 1,024 items has 10 levels, each doing about n merge work, so about 10,000 steps in total (A095).

The master theorem solves many such recurrences, but it applies to T(n) = aT(n/b) + f(n) only when a and b do not depend on n (A091). A recurrence such as T(n) = T(n-1) + n shrinks by subtraction rather than by a factor b, so the master theorem does not apply (A094).

## Worked example
Illustrative: add up the levels of a recursion tree for mergesort.

```python
def levels_cost(n):
    total, size, pieces = 0, n, 1
    while size > 1:
        total += n            # merge work across one whole level
        size //= 2
        pieces *= 2
    return total

print(levels_cost(1024))      # 10240
```

Step 1: `a = 2`, `b = 2`, and combining costs O(n), so T(n) = 2T(n/2) + O(n) (A089, A090).

Step 2: each level splits every piece in half, so after 10 halvings 1,024 items reach size 1, giving 10 levels (A095).

Step 3: every level does about n work in total, so the sum over levels is about n times the number of levels (A092).

Step 4: 1,024 x 10 is about 10,000 steps, which is O(n log n) (A095, A090).

Step 5: contrast T(n) = T(n-1) + n. It shrinks by one each time, giving about n levels, and the master theorem does not cover it (A094).

## Try it
1. One blank. Binary search satisfies T(n) = T(n/2) + O(____) (A093).
2. Two blanks. In T(n) = aT(n/b) + f(n), the master theorem needs a and b not to depend on ____ (A091).
3. Fresh problem. State the recurrence and result for merge sort in one line (A090).

<details><summary>Solutions</summary>

1. 1.
2. n.
3. "T(n) = 2T(n/2) + O(n), which is O(n log n) (A090)."
</details>

## Common mistakes
- **"The master theorem solves every recurrence."** It needs a subproblems of size n/b with fixed a and b (A091, A094).
- **"Only the leaf work counts."** Total cost sums work over all levels (A092).
- **"T(n) = T(n-1) + n halves the problem."** It subtracts one each time (A094).

## Retrieval practice
1. (Recall) What do a and b stand for?
2. (Why) Why does binary search cost O(log n)?
3. (Apply) How many levels does merge sort have on 1,024 items, and roughly how many steps?

<details><summary>Answers</summary>

1. Number of subproblems and the factor each shrinks by (A089).
2. One half-size subproblem and constant work per call (A093).
3. 10 levels, about 10,000 steps (A095).
</details>

## Summary & links
- Divide and conquer: a subproblems of size n/b plus combine work (A089).
- Merge sort is O(n log n); binary search is O(log n) (A090, A093).
- Sum the recursion tree by levels; know when the master theorem does not apply (A091, A092, A094, A095).

**Atoms**: A089, A090, A091, A092, A093, A094, A095 · ← [Previous](./L11-sorting-and-timsort.md) · [Next](./L13-binary-search-and-bisect.md) →

Go deeper: [S021 master theorem](../../research/algorithms-and-data-structures-foundations/01-sources/web/S021-master-theorem.md)

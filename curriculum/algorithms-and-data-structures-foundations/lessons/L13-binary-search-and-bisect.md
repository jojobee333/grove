# Binary Search and bisect

**Module**: M05 · Sorting, Searching and Recursion · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O7 · **Atoms**: A096, A097, A098, A099, A100, A101, A102, A103

## Why this matters
Binary search turns n steps into about log n, but only on sorted data and only if written carefully. A famous midpoint bug survived for years in widely used code. This lesson covers the technique, Python's `bisect` and the pitfalls. It supports outcome O7.

## Prior knowledge check
1. What recurrence does binary search satisfy?
2. What does `insert` cost on a Python list?

<details><summary>Answers</summary>

1. T(n) = T(n/2) + O(1) (A093).
2. O(n) in general, since elements shift (A022).
</details>

## Core idea
`bisect` works only on a list that is already sorted, and it does not check that the list is sorted (A096). It returns an insertion point, the index where a value could be inserted while keeping the list sorted (A097). With duplicates, `bisect_left` returns the point before any equal entries and `bisect_right` returns the point after them (A100).

Beware `insort`. It is O(n) overall because the logarithmic search is dominated by the linear shift of elements in a list (A098). And bisection suits ranges and nearest values; a dict is more efficient for locating one specific value (A099).

When you write the search yourself, compute the midpoint carefully. The expression (low + high) / 2 fails with fixed-width integers once the sum exceeds 2^31 - 1 (A101). Compute it as `low + (high - low) // 2` so that the intermediate value never exceeds high (A102). In Python, integers do not overflow, but the habit protects code ported to fixed-width languages.

## Worked example
Illustrative: insertion points with duplicates.

```python
import bisect
a = [1, 2, 4, 4, 7]
print(bisect.bisect_left(a, 4))    # 2
print(bisect.bisect_right(a, 4))   # 4

def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo
```

Step 1: for `[1, 2, 4, 4, 7]`, `bisect_left(a, 4)` is 2 and `bisect_right(a, 4)` is 4 (A103, A100).

Step 2: the equal entries occupy indexes 2 and 3; the two results bracket them (A100).

Step 3: `lower_bound` is the hand-written `bisect_left`. The range `[lo, hi)` always contains the insertion point, and each step halves it.

Step 4: the midpoint uses `lo + (hi - lo) // 2`, which never exceeds `hi` (A102).

Step 5: calling it on an unsorted list returns a meaningless answer with no error, because nothing checks the order (A096).

## Try it
1. One blank. `bisect_right` returns the insertion point ____ any equal entries (A100).
2. Two blanks. Write the safe midpoint: `mid = low + (____ - ____) // 2` (A102).
3. Fresh problem. You need to find whether one specific id exists in a million ids, many times. Which is better, bisect or a dict, and why? (A099)

<details><summary>Solutions</summary>

1. After.
2. high; low.
3. "A dict, which is more efficient for locating one specific value; use bisect for ranges or nearest values (A099)."
</details>

## Common mistakes
- **"bisect sorts the list or checks it."** It assumes sorted input (A096).
- **"insort is O(log n)."** The shift makes it O(n) (A098).
- **"(low + high) / 2 is always safe."** It can exceed 2^31 - 1 (A101).

## Retrieval practice
1. (Recall) What is an insertion point?
2. (Why) Why is `insort` O(n)?
3. (Apply) For `a = [1, 2, 4, 4, 7]`, what are `bisect_left(a, 4)` and `bisect_right(a, 4)`?

<details><summary>Answers</summary>

1. The index where a value could be inserted while keeping order (A097).
2. The linear shift of elements dominates the search (A098).
3. 2 and 4 (A103).
</details>

## Summary & links
- Bisect needs sorted input and returns insertion points (A096, A097, A100, A103).
- `insort` is O(n); dicts beat bisect for single lookups (A098, A099).
- Use `low + (high - low) // 2` for the midpoint (A101, A102).

**Atoms**: A096, A097, A098, A099, A100, A101, A102, A103 · ← [Previous](./L12-divide-and-conquer-and-recurrences.md) · [Next](./L14-recursion-depth-in-python.md) →

Go deeper: [S009 bisect](../../research/algorithms-and-data-structures-foundations/01-sources/web/S009-bisect.md) · [S022 binary search broken](../../research/algorithms-and-data-structures-foundations/01-sources/web/S022-binary-search-broken.md)

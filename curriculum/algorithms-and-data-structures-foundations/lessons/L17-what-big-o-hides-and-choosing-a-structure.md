# What Big-O Hides, and Choosing a Structure

**Module**: M07 · Judgement · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O9 · **Atoms**: A112, A113, A114, A115, A116, A117, A118, A133, A134, A135, A136, A137, A138, A139, A140

## Why this matters
Every structure in this course has costs and the costs come with fine print. Choosing well means knowing what Big-O hides and matching structures to the operations a program performs most. This closing lesson turns the course into a decision procedure. It supports outcome O9.

## Prior knowledge check
1. Which structure answers "what is the smallest item?" in O(1)?
2. Which gives O(1) average lookup of a specific key?

<details><summary>Answers</summary>

1. A heap, at `heap[0]` (A064).
2. A dict or set (A045).
</details>

## Core idea
First, what Big-O hides. Two traversals of 1,000,000 items are both O(n), yet an array can be much faster than a linked list because contiguous memory suits the CPU cache (A112). A Big-O bound omits constant factors, so an O(n^2) routine with a small constant can beat an O(n log n) routine on small inputs (A114). A cost model counts chosen operations, so it can ignore real costs such as cache misses and memory allocation (A116).

Then the fine print on specific claims. An O(1) average-case dict lookup hides an O(n) worst case when keys collide (A113), and believing dict lookup is always O(1) is wrong, because the documented O(1) is an average-case figure (A118). Expected-time results for hashing rest on a uniform-hashing assumption that real hash functions only approximate (A117). Amortized wording hides occasional expensive operations: an operation that is amortized O(1) may still copy the whole array now and then (A115).

Now the decision procedure. To choose a data structure, list the operations the program performs most often and pick the structure whose costs for those operations are lowest (A133). Concretely: use a deque when you add or remove at both ends (A134); use a dict or set for one specific value, or a sorted list with bisect for ranges or nearest values (A135); use a BST or sorted structure when you need keys in order (A136); use a heap when you repeatedly need the smallest item (A137).

## Worked example
Illustrative: three small decisions.

```python
import heapq
from collections import deque

# 1. repeated membership tests: convert once
banned = set(["a", "b", "c"])          # O(1) average per test (A138)

# 2. work queue: deque, not list.pop(0)
jobs = deque(["j1", "j2"])             # popleft is amortized O(1) (A140)

# 3. 10 smallest of a big stream
best = []
for x in range(1_000_000, 0, -1):
    heapq.heappush(best, -x)
    if len(best) > 10:
        heapq.heappop(best)
```

Step 1: converting a list to a set pays off when you test membership repeatedly, since list membership is O(n) and set membership is O(1) on average (A138).

Step 2: a FIFO work queue belongs on `collections.deque` with `append` and `popleft` (A140, A134).

Step 3: keeping a heap of size 10 to track the 10 smallest of a million items costs about N log 10 compares, whereas sorting everything costs about N log N (A139, A137).

Step 4: note the fine print: the set's O(1) is an average that assumes good hashing (A113, A117).

Step 5: if the same data needed range queries, a sorted list with bisect would fit better than a set (A135, A136).

## Try it
1. One blank. To choose a structure, list the ____ the program performs most often (A133).
2. Two blanks. Use a ____ when you repeatedly need the smallest item, and a ____ when you add or remove at both ends (A137, A134).
3. Fresh problem. Explain in one sentence why an O(n) array scan can beat an O(n) linked-list scan (A112).

<details><summary>Solutions</summary>

1. Operations.
2. Heap; deque.
3. "Contiguous memory uses the CPU cache well, and Big-O ignores that constant (A112, A116)."
</details>

## Common mistakes
- **"Dict lookup is always O(1)."** It is an average-case figure (A118).
- **"The lower Big-O always wins."** Constants matter on small inputs (A114).
- **"Amortized O(1) means no expensive calls."** Occasional copies remain (A115).
- **"Pick the fanciest structure."** Match it to the operations you perform most (A133).

## Retrieval practice
1. (Recall) Which structure for the smallest item, repeatedly?
2. (Why) Why can an O(n^2) routine beat an O(n log n) one on small data?
3. (Apply) You test membership a million times in a list of ids. What change helps?

<details><summary>Answers</summary>

1. A heap (A137).
2. Big-O omits constant factors (A114).
3. Convert to a set (A138).
</details>

## Summary & links
- Big-O hides constants, cache effects and fine print (A112–A118).
- Choose by the operations performed most often (A133).
- Deque, dict/set, bisect, BST, heap each fit a pattern (A134–A140).

**Atoms**: A112, A113, A114, A115, A116, A117, A118, A133, A134, A135, A136, A137, A138, A139, A140 · ← [Previous](./L16-proof-versus-testing.md)

Go deeper: [S023 std linkedlist](../../research/algorithms-and-data-structures-foundations/01-sources/web/S023-std-linkedlist.md) · [S001 time complexity builtins](../../research/algorithms-and-data-structures-foundations/01-sources/web/S001-time-complexity-builtins.md) · [S018 big o notation](../../research/algorithms-and-data-structures-foundations/01-sources/web/S018-big-o-notation.md)

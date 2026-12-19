# Heaps and Priority Queues

**Module**: M04 · Trees, Heaps and Graphs · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O4 · **Atoms**: A062, A063, A064, A065, A066, A067, A068, A069

## Why this matters
A priority queue answers one question quickly: which item is smallest right now? A binary heap does it with a plain list and a weak ordering, which makes it the structure behind schedulers, top-k queries and heapsort. It supports outcome O4.

## Prior knowledge check
1. How does a BST order its keys?
2. What does an array give you that a pointer-based tree does not?

<details><summary>Answers</summary>

1. Smaller keys left, larger keys right (A054).
2. Index arithmetic and contiguous memory (A018).
</details>

## Core idea
A min-heap is a binary tree in which every parent is less than or equal to its children. This is the heap invariant (A062). Python stores a heap in a plain list where the children of index k are at 2k+1 and 2k+2 (A063).

Because of the invariant, the smallest item is always at `heap[0]`, so peeking at the minimum costs O(1) (A064). A binary heap with n items needs no more than 1 + lg n compares to insert and no more than 2 lg n compares to remove the maximum, which is the same logarithmic bound for the min-heap (A065).

A heap is not a sorted list. Only parents are ordered against their children, so `heap[1]` need not be the second smallest item (A067). Building a heap from existing data is cheaper than repeated pushes: `heapq.heapify` transforms a list into a heap in place in linear time (A066).

Heapsort uses the structure: insert all keys into a priority queue and remove them one at a time, which yields them in sorted order (A068).

## Worked example
Illustrative: using `heapq`.

```python
import heapq

h = []
for x in [5, 1, 3]:
    heapq.heappush(h, x)
print(h[0])                 # 1
print(heapq.heappop(h))     # 1
print(h[0])                 # 3
```

Step 1: after pushing 5, 1 and 3, the smallest item 1 sits at `h[0]` (A064, A069).

Step 2: `heappop` returns 1 and restores the invariant in O(log n) compares (A065).

Step 3: the new `h[0]` is 3 (A069).

Step 4: the list order after the pushes is `[1, 5, 3]`; index 1 holds 5 although 3 is smaller, which shows a heap is not sorted (A067).

Step 5: the children of index 0 are at 1 and 2, the formula 2k+1 and 2k+2 (A063).

## Try it
1. One blank. The smallest item of a min-heap is at `heap[____]` (A064).
2. Two blanks. In a heap list the children of index k are at ____ and ____ (A063).
3. Fresh problem. You have a list of a million numbers and want a heap. Which call is cheaper than a million pushes, and why? (A066)

<details><summary>Solutions</summary>

1. 0.
2. 2k+1; 2k+2.
3. "`heapq.heapify` builds a heap in place in linear time (A066)."
</details>

## Common mistakes
- **"A heap is a sorted list."** Only parents are ordered against children (A067).
- **"Pushing n items is the fastest way to build a heap."** Heapify is linear (A066).
- **"Peeking at the minimum costs O(log n)."** It is O(1) at `heap[0]` (A064).

## Retrieval practice
1. (Recall) State the heap invariant for a min-heap.
2. (Why) Why is `heap[1]` not necessarily the second smallest?
3. (Apply) After pushing 5, 1, 3 and popping once, what is `heap[0]`?

<details><summary>Answers</summary>

1. Every parent is less than or equal to its children (A062).
2. Only parent-child pairs are ordered (A067).
3. 3 (A069).
</details>

## Summary & links
- A heap is a tree-shaped invariant stored in a list (A062, A063).
- Minimum in O(1), insert and remove in O(log n), heapify in O(n) (A064–A066).
- Heapsort removes items in sorted order (A068); a heap is not sorted (A067).

**Atoms**: A062, A063, A064, A065, A066, A067, A068, A069 · ← [Previous](./L08-binary-search-trees.md) · [Next](./L10-graphs-representation-bfs-and-dfs.md) →

Go deeper: [S004 heapq](../../research/algorithms-and-data-structures-foundations/01-sources/web/S004-heapq.md) · [S014 priority queues](../../research/algorithms-and-data-structures-foundations/01-sources/web/S014-priority-queues.md)

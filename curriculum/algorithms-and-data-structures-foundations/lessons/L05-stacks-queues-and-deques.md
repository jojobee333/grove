# Stacks, Queues and Deques

**Module**: M02 · Sequences in Memory · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O2 · **Atoms**: A032, A033, A034, A035, A036, A037, A038

## Why this matters
Stacks, queues and deques are not data layouts but promises about removal order. Choosing the right one, and the right Python container to implement it, is the difference between O(1) and O(n) per operation. It supports outcome O2.

## Prior knowledge check
1. What does `list.insert(0, x)` cost?
2. What makes a resizing array's push amortized O(1)?

<details><summary>Answers</summary>

1. O(n), because every other element moves (A022).
2. The resize copies form a geometric series that sums to O(n) (A011).
</details>

## Core idea
A stack removes the most recently added item and a queue removes the oldest. A deque, a double-ended queue, generalizes both (A032). These are interfaces; what matters for cost is what sits beneath them.

On a Python list, `list.pop(0)` and `list.insert(0, v)` cost O(n) because every other element must move (A033). A list is therefore a fine stack (append and pop at the right end) but a poor queue. Use `collections.deque` when you must add or remove at both ends, with `append`, `appendleft`, `pop` and `popleft` (A034).

A resizing-array stack shows how care with resizing preserves the bound. It doubles its array when full and halves it only when it is one-quarter full, so alternating push and pop cannot trigger repeated resizing (A035). Array-backed deque operations at the ends run in amortized constant time, because occasionally the array is copied into a larger one (A038).

A deque can also be bounded. A deque with `maxlen=3` that receives 1, 2, 3 and 4 ends as `deque([2, 3, 4], maxlen=3)`, because adding 4 discarded 1 from the opposite end (A036).

Only the ends are cheap. Searching a deque with `in` or `remove(x)` is linear (A037).

## Worked example
Illustrative: a first-in first-out work queue.

```python
from collections import deque

jobs = deque()
for name in ["a", "b", "c"]:
    jobs.append(name)         # enqueue at the right
while jobs:
    print(jobs.popleft())     # dequeue from the left: a, b, c
```

Step 1: `append` adds at the right end and `popleft` removes from the left, so the oldest item leaves first, which is queue order (A032, A034).

Step 2: both operations are amortized constant time on the array-backed deque (A038).

Step 3: the list version `jobs.pop(0)` would move every remaining element on each dequeue, O(n) each (A033).

Step 4: a sliding window of the last 3 values is `deque(maxlen=3)`; feeding 1, 2, 3, 4 leaves `deque([2, 3, 4], maxlen=3)` (A036).

Step 5: `3 in jobs` still scans every item, so membership is linear (A037).

## Try it
1. One blank. The deque methods for working at the left end are `appendleft` and ____ (A034).
2. Two blanks. A resizing-array stack doubles when full and halves only when it is ____ full (A035).
3. Fresh problem. Which removal order does a queue use, and which a stack? Answer in one line (A032).

<details><summary>Solutions</summary>

1. `popleft`.
2. One-quarter.
3. "Queue: oldest first; stack: most recent first (A032)."
</details>

## Common mistakes
- **"`list.pop(0)` is a queue operation, so it is cheap."** It costs O(n) (A033).
- **"A deque is fast everywhere."** Only the ends; `in` and `remove` are linear (A037).
- **"Halve the array as soon as it is half empty."** That can thrash; wait until one-quarter full (A035).

## Retrieval practice
1. (Recall) What is a deque?
2. (Why) Why does halving at one-quarter full avoid repeated resizing?
3. (Apply) Which container would you use for a FIFO work queue and which method removes the next job?

<details><summary>Answers</summary>

1. A double-ended queue that generalizes stack and queue (A032).
2. Alternating push and pop cannot keep crossing a resize boundary (A035).
3. `collections.deque` with `popleft` (A034).
</details>

## Summary & links
- Stack, queue and deque are removal orders (A032).
- Lists are poor queues; deque gives amortized O(1) at both ends (A033, A034, A038).
- Bounded deques drop from the opposite end; middle operations remain linear (A036, A037).

**Atoms**: A032, A033, A034, A035, A036, A037, A038 · ← [Previous](./L04-linked-lists.md) · [Next](./L20-bracket-stack.md) →

Go deeper: [S003 collections deque](../../research/algorithms-and-data-structures-foundations/01-sources/web/S003-collections-deque.md) · [S001 time complexity builtins](../../research/algorithms-and-data-structures-foundations/01-sources/web/S001-time-complexity-builtins.md) · [S011 stacks and queues](../../research/algorithms-and-data-structures-foundations/01-sources/web/S011-stacks-and-queues.md)

# Amortized Analysis

**Module**: M01 · Measuring Cost · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O1 · **Atoms**: A009, A010, A011, A012, A013, A014, A015, A016

## Why this matters
Python's `list.append` is called "O(1)", yet one call occasionally copies the whole list. Amortized analysis is the tool that reconciles those two facts, and it is the reason dynamic arrays, hash tables and deques are practical. It supports outcome O1.

## Prior knowledge check
1. What does the Big-O of an operation describe?
2. If a worst-case single step costs n but happens rarely, would you still call the algorithm slow?

<details><summary>Answers</summary>

1. How its cost grows with input size, ignoring constants (A003).
2. Not necessarily; it depends on how often the expensive step happens, which is what amortization measures.
</details>

## Core idea
Amortized cost spreads the price of an occasional expensive operation over the many cheap operations that follow it, because the expensive case cannot recur for a long time (A009). It is a guarantee about a whole sequence: amortized analysis gives a worst-case bound on the total cost of any sequence of operations, not on each single operation (A010).

That is different from an average over random inputs. Amortized cost needs no assumption about the input; it holds for the worst-case sequence (A016).

The classic mechanism is resizing. When a dynamic array fills, it copies its items into a bigger array. The copies happen in steps whose sizes form a geometric series summing to O(n), so n pushes cost O(n) in total and each push averages O(1) (A011). Starting from empty, any sequence of N pushes on a resizing-array stack takes time proportional to N, even though a single push may copy the whole array (A012).

There are three standard ways to prove such a bound. The aggregate method divides the total cost of n operations by n, the accounting method charges cheap operations extra credit, and the potential method stores prepaid work in the data structure state (A014).

Amortization has a limit. An amortized O(1) bound still allows one single operation to cost O(n), so it gives no per-operation guarantee for latency-sensitive code (A015).

## Worked example
Illustrative: push 8 items into an array that starts at capacity 1 and doubles when full.

```python
capacity, size, copies = 1, 0, 0
for _ in range(8):
    if size == capacity:
        copies += size      # copy every item into a bigger array
        capacity *= 2
    size += 1               # the write itself
print(copies)               # 7
```

Step 1: resizes happen at sizes 1, 2 and 4, copying 1 + 2 + 4 = 7 items (A013).

Step 2: add the 8 writes. The total is 15 operations for 8 pushes, under 2 operations per push (A013).

Step 3: that is the aggregate method: total cost divided by the number of operations (A014).

Step 4: the copy sizes are a geometric series, so for any n the copy total stays below about 2n and each push averages O(1) (A011, A012).

Step 5: but the push that triggered the copy at size 4 cost 5 operations on its own. Averaged cost does not remove that spike (A015).

## Try it
1. One blank. A sequence of N pushes on a resizing array takes time proportional to ____ (A012).
2. Two blanks. The ____ method divides total cost by n, while the ____ method stores prepaid work in the data structure state (A014).
3. Fresh problem. A real-time audio loop must finish every call in 1 ms. Is an amortized O(1) append safe to use inside it? Answer in one sentence (A015).

<details><summary>Solutions</summary>

1. N.
2. Aggregate; potential.
3. "Not by amortization alone: one append can still copy the whole array and cost O(n) (A015)."
</details>

## Common mistakes
- **"Amortized means average over random inputs."** It holds for the worst-case sequence and needs no input assumption (A016).
- **"Amortized O(1) means every call is O(1)."** A single call may cost O(n) (A015).
- **"Resizing makes n pushes cost n^2."** The copy sizes form a geometric series summing to O(n) (A011).

## Retrieval practice
1. (Recall) What does amortized analysis bound?
2. (Why) Why do n pushes into a doubling array cost O(n) in total?
3. (Apply) Pushing 8 items with doubling from capacity 1 copies how many items during resizes?

<details><summary>Answers</summary>

1. The total cost of any sequence of operations, spread over its operations (A010).
2. The resize copies form a geometric series that sums to O(n) (A011).
3. 1 + 2 + 4 = 7 (A013).
</details>

## Summary & links
- Amortized cost spreads rare expensive steps over the cheap ones (A009, A010).
- It is a worst-case sequence guarantee, not an average over inputs (A016).
- Resizing arrays give O(1) amortized push through a geometric series (A011, A012, A013).
- Spikes remain, so it is no per-call guarantee (A015).

**Atoms**: A009, A010, A011, A012, A013, A014, A015, A016 · ← [Previous](./L01-cost-models-and-big-o.md) · [Next](./L03-python-lists-as-dynamic-arrays.md) →

Go deeper: [S019 amortized analysis](../../research/algorithms-and-data-structures-foundations/01-sources/web/S019-amortized-analysis.md) · [S010 analysis of algorithms](../../research/algorithms-and-data-structures-foundations/01-sources/web/S010-analysis-of-algorithms.md) · [S001 time complexity builtins](../../research/algorithms-and-data-structures-foundations/01-sources/web/S001-time-complexity-builtins.md)

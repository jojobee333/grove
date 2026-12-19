# Sorting and Timsort

**Module**: M05 · Sorting, Searching and Recursion · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O6 · **Atoms**: A078, A079, A080, A081, A082, A083, A084, A085, A086, A087, A088

## Why this matters
Sorting is the most common algorithmic step in real programs, and Python's `sort` is the tool you use daily. Knowing the lower bound, the classic algorithms and what Timsort adds lets you predict cost and use stability on purpose. It supports outcome O6.

## Prior knowledge check
1. What does Big-O drop from a cost expression?
2. What is the recurrence-free way to say "split in half, handle both, combine"?

<details><summary>Answers</summary>

1. Constant factors and lower-order terms (A003).
2. Divide and conquer, covered in the next lesson (A089).
</details>

## Core idea
No comparison-based sort can guarantee fewer than lg(N!), about N lg N, compares for N items (A078). Everything below tries to reach that bound in different ways.

Top-down mergesort uses between 1/2 N lg N and N lg N compares to sort any array of length N (A079). Quicksort uses about N^2/2 compares in the worst case, and random shuffling makes that case very unlikely (A080); on average it uses about 2 N ln N compares for distinct keys (A081). The trade-off is that mergesort guarantees N lg N but needs an auxiliary array, while quicksort sorts in place but has a quadratic worst case (A087).

Python uses Timsort, an adaptive, stable, natural mergesort that finds existing runs in the data and merges them (A082). Already ordered data needs as few as N-1 compares (A085), and the running time is O(n + n log rho), where rho is the number of runs (A088). It may need a temporary array of up to N//2 pointers, so it is not strictly in place (A086).

Python sorts are stable, so records with equal keys keep their original relative order (A083). To sort by a primary and a secondary key, sort by the secondary key first and then by the primary key, relying on stability (A084).

## Worked example
Illustrative: sort records by two keys.

```python
people = [("ann", 30), ("bob", 25), ("cy", 30), ("di", 25)]
people.sort(key=lambda p: p[0])      # secondary key: name
people.sort(key=lambda p: p[1])      # primary key: age
print(people)
# [('bob', 25), ('di', 25), ('ann', 30), ('cy', 30)]
```

Step 1: the first sort orders by name, the secondary key (A084).

Step 2: the second sort orders by age. Records with equal ages keep their earlier relative order because the sort is stable (A083).

Step 3: so bob stays before di and ann before cy, giving age order with names ordered inside each age (A084).

Step 4: sorting `list(range(1000000))` is a single run, so Timsort needs only N-1 compares (A085).

Step 5: no comparison sort can beat about N lg N compares on arbitrary data (A078).

## Try it
1. One blank. Timsort is an adaptive, ____ natural mergesort (A082).
2. Two blanks. Mergesort guarantees N lg N compares but needs an ____ array, while quicksort has a ____ worst case (A087).
3. Fresh problem. How do you sort by age and break ties by name using stable sorting? (A084)

<details><summary>Solutions</summary>

1. Stable.
2. Auxiliary; quadratic.
3. "Sort by name first, then by age (A084)."
</details>

## Common mistakes
- **"Quicksort is always O(N log N)."** Its worst case is about N^2/2 compares (A080).
- **"Python's sort is in place with no extra memory."** It may use up to N//2 pointers (A086).
- **"Sort by the primary key first."** With stability the secondary key goes first (A084).

## Retrieval practice
1. (Recall) What is the comparison-sort lower bound?
2. (Why) Why does Timsort finish nearly sorted data fast?
3. (Apply) Name one reason to prefer mergesort and one to prefer quicksort.

<details><summary>Answers</summary>

1. About N lg N compares, lg(N!) (A078).
2. It finds existing runs and merges them (A082, A085).
3. Mergesort guarantees N lg N; quicksort sorts in place (A087).
</details>

## Summary & links
- N lg N compares are unavoidable for comparison sorts (A078).
- Mergesort, quicksort and Timsort sit at different trade-offs (A079–A082, A087, A088).
- Python sorts are stable, enabling multi-key sorts (A083, A084).

**Atoms**: A078, A079, A080, A081, A082, A083, A084, A085, A086, A087, A088 · ← [Previous](./L10-graphs-representation-bfs-and-dfs.md) · [Next](./L12-divide-and-conquer-and-recurrences.md) →

Go deeper: [S016 mergesort](../../research/algorithms-and-data-structures-foundations/01-sources/web/S016-mergesort.md) · [S017 quicksort](../../research/algorithms-and-data-structures-foundations/01-sources/web/S017-quicksort.md) · [S006 listsort timsort notes](../../research/algorithms-and-data-structures-foundations/01-sources/web/S006-listsort-timsort-notes.md)

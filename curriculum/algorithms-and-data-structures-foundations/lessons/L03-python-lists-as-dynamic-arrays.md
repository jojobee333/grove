# Python Lists as Dynamic Arrays

**Module**: M02 · Sequences in Memory · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O2 · **Atoms**: A017, A018, A019, A020, A021, A022, A023, A024

## Why this matters
The Python list is the structure you reach for first. Knowing that it is a contiguous array of references tells you which operations are cheap, which are expensive and why. It supports outcome O2.

## Prior knowledge check
1. What does amortized O(1) mean for an append?
2. If a structure keeps its items side by side in memory, which access should be fast?

<details><summary>Answers</summary>

1. Any sequence of appends costs O(1) per append on average, though one append may be expensive (A009, A015).
2. Reading an item by position, because its address follows from the index.
</details>

## Core idea
A CPython list is a variable-length array of references, not a linked list of nodes (A017). Because the array is contiguous, indexing `a[i]` costs the same for every list length and every index (A018).

Appending stays cheap because CPython over-allocates capacity in proportion to the list length, so most appends find room already waiting (A019). Observed capacities step through 0, 4, 8, 16, 24, 32, 40, 52, 64, 76 and so on (A020). The new capacity is about newsize + newsize/8 + 6, rounded down to a multiple of 4, which is growth of roughly 12.5 percent rather than doubling (A021). Lists do not double when full; the mild proportional growth is still enough for amortized linear time over many appends (A023). These constants are an implementation detail and can change between versions, so rely on the guarantee, not the numbers.

The other side of contiguity is that the front is expensive. Inserting or deleting at index k moves every later element, so it costs O(n - k), and operations near the front are the worst (A022).

The gap becomes dramatic in a loop. Calling `l.insert(0, x)` one million times moves about n^2/2 elements in total, while `l.append(x)` one million times moves about n (A024).

## Worked example
Illustrative: build the same list two ways.

```python
import sys
l, sizes = [], set()
for i in range(40):
    l.append(i)
    sizes.add(sys.getsizeof(l))
print(sorted(sizes))      # a handful of distinct sizes, not 40
```

Step 1: 40 appends show only a handful of distinct allocated sizes, because capacity jumps in steps such as 4, 8, 16, 24, 32, 40 (A020).

Step 2: the jumps are proportional to the length, so most appends need no reallocation (A019).

Step 3: now compare `front = []` filled with `front.insert(0, i)` for n items. Each insert moves all current items, so the total is 0 + 1 + ... + (n-1), about n^2/2 moves (A022, A024).

Step 4: `back.append(i)` for n items moves about n items in total, which is amortized O(1) per append (A024, A023).

Step 5: reading `front[500000]` is still O(1), because contiguity gives constant-time indexing (A018).

## Try it
1. One blank. CPython's list capacity grows by roughly ____ percent, not by doubling (A021).
2. Two blanks. Inserting at index k of a list costs O(____) because every ____ element moves (A022).
3. Fresh problem. Write one sentence explaining why `l[i]` takes the same time for index 0 and index 900,000 (A018).

<details><summary>Solutions</summary>

1. 12.5.
2. n - k; later.
3. "The list is a contiguous array of references, so the position of element i is computed directly (A017, A018)."
</details>

## Common mistakes
- **"A Python list is a linked list."** It is a contiguous array of references (A017).
- **"Lists double when full."** CPython uses mild proportional growth (A023).
- **"Inserting at the front is as cheap as appending."** It moves every other element (A022).

## Retrieval practice
1. (Recall) What does a CPython list store?
2. (Why) Why can most appends skip reallocation?
3. (Apply) Roughly how many element moves do a million `insert(0, x)` calls cause?

<details><summary>Answers</summary>

1. A variable-length array of references (A017).
2. Capacity was over-allocated in proportion to the length (A019).
3. About n^2/2, versus about n for appends (A024).
</details>

## Summary & links
- A list is a contiguous array of references with O(1) indexing (A017, A018).
- Over-allocation of about 12.5 percent gives amortized O(1) append (A019, A021, A023).
- The front is the expensive end: O(n - k) per insert or delete (A022, A024).

**Atoms**: A017, A018, A019, A020, A021, A022, A023, A024 · ← [Previous](./L02-amortized-analysis.md) · [Next](./L04-linked-lists.md) →

Go deeper: [S002 design faq lists dicts](../../research/algorithms-and-data-structures-foundations/01-sources/web/S002-design-faq-lists-dicts.md) · [S007 listobject growth](../../research/algorithms-and-data-structures-foundations/01-sources/web/S007-listobject-growth.md) · [S001 time complexity builtins](../../research/algorithms-and-data-structures-foundations/01-sources/web/S001-time-complexity-builtins.md)

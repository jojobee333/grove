# Cost Models and Big-O

**Module**: M01 · Measuring Cost · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O1 · **Atoms**: A001, A002, A003, A004, A005, A006, A007, A008

## Why this matters
Two programs can give the same answer and differ by a factor of 25,000 in running time. Before you can choose a data structure or an algorithm you need a way to say how much work it does and how that work grows with the input. This lesson gives you that vocabulary: cost models and Big-O. It supports outcome O1.

## Prior knowledge check
1. Name a loop you have written that visits every item of a list once.
2. If a list doubles in length, what happens to the number of iterations of that loop?

<details><summary>Answers</summary>

1. Any single `for item in items` loop, for example summing a list.
2. The number of iterations doubles. The work grows in step with the input size, which is the idea Big-O captures.
</details>

## Core idea
To compare algorithms fairly, first pick a basic operation to count. A cost model names that operation, such as array accesses, so that different algorithms are measured on the same footing (A004). Total running time is then the sum, over every statement, of its cost times the number of times it executes (A005).

Counts like N^3/6 + N^2 + N are tedious. When N is large the leading term dominates, so tilde notation keeps only that term and reads the count as ~N^3/6, because the ratio of the two approaches 1 as N grows (A006).

Big-O goes one step further. To state a bound, choose the simplest function that bounds the cost and drop constant factors and lower-order terms (A003). Behind the notation sits an unspecified multiplier: the bound only says some finite constant exists, not what its value is (A001). When the cost is a sum of terms, the fastest-growing term sets the order, so 9 log n + 5 (log n)^4 + 3 n^2 + 2 n^3 is O(n^3) (A002).

Dropping constants has a consequence that surprises beginners: O(2n) is not slower than O(n). Both are O(n) because constant factors are omitted (A007). Big-O describes how cost scales, not how many milliseconds a run takes.

Growth rates matter enormously at scale. For N = 1,000,000 numbers, checking all pairs takes about 5 x 10^11 steps, while sorting first and then searching takes about 2 x 10^7 steps, a gap of roughly 25,000 times (A008).

## Worked example
Illustrative: count the comparisons made by this function.

```python
def has_duplicate(items):
    n = len(items)
    for i in range(n):
        for j in range(i + 1, n):
            if items[i] == items[j]:
                return True
    return False
```

Step 1: choose the basic operation, the comparison `items[i] == items[j]` (A004).

Step 2: in the worst case no duplicate exists. The inner loop runs n-1, then n-2, down to 0 times, so the count is n(n-1)/2 = n^2/2 - n/2 (A005).

Step 3: in tilde notation that is ~n^2/2 (A006).

Step 4: drop the constant 1/2 and the lower-order term: the function is O(n^2) in the worst case (A003). The 1/2 vanished because of the unspecified multiplier (A001).

Step 5: compare with a version that sorts first and scans neighbours. The sort and the scan together grow like n log n, so at a million items the gap is the 25,000 times of (A008).

## Try it
1. One blank. The fastest-growing term of 4n^3 + 100n^2 + 7 sets the order, so the function is O(____) (A002).
2. Two blanks. To state a bound, pick the ____ function that bounds the cost and omit ____ factors and lower-order terms (A003).
3. Fresh problem. A teammate says "my O(2n) loop is twice as slow as your O(n) loop, so the notation is wrong". Reply in one sentence (A007).

<details><summary>Solutions</summary>

1. n^3.
2. Simplest; constant.
3. "Both are O(n): Big-O omits constants, so it tells us the growth rate, not that one loop is exactly twice the other (A007, A001)."
</details>

## Common mistakes
- **"O(2n) is slower than O(n)."** Constant factors are omitted, so both are O(n) (A007).
- **"Big-O tells me the exact value of the constant."** It only promises that some finite constant exists (A001).
- **"Keep every term for accuracy."** The fastest-growing term sets the order (A002).
- **"Count seconds, not operations."** A cost model fixes the operation to count so that comparisons are fair (A004).

## Retrieval practice
1. (Recall) What does a cost model name?
2. (Why) Why does the tilde notation drop the lower-order terms of N^3/6 + N^2 + N?
3. (Apply) A function does 3n^2 + 50n + 9 steps. State its Big-O and one reason the 50n term is ignored.

<details><summary>Answers</summary>

1. The basic operation to count, for example array accesses (A004).
2. As N grows, the ratio of the whole count to N^3/6 approaches 1 (A006).
3. O(n^2); the fastest-growing term sets the order and constants are omitted (A002, A003).
</details>

## Summary & links
- A cost model fixes what to count; running time sums cost times frequency (A004, A005).
- Tilde keeps the leading term; Big-O keeps the simplest bounding function (A006, A003).
- Constants are hidden, so O(2n) and O(n) are the same class (A001, A007).
- Growth rate dominates at scale: 25,000 times in the million-item example (A008).

**Atoms**: A001, A002, A003, A004, A005, A006, A007, A008 · [Next](./L02-amortized-analysis.md) →

Go deeper: [S018 big o notation](../../research/algorithms-and-data-structures-foundations/01-sources/web/S018-big-o-notation.md) · [S010 analysis of algorithms](../../research/algorithms-and-data-structures-foundations/01-sources/web/S010-analysis-of-algorithms.md)

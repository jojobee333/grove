# Proof Versus Testing

**Module**: M06 · Correctness · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O8 · **Atoms**: A125, A126, A127, A128, A129, A130, A131, A132

## Why this matters
A proof is a statement about a model of the program; a test is a statement about the real program on one machine. Real, widely used, even proved code has failed because the model left something out. This lesson uses those cases to explain why you need both. It supports outcome O8.

## Prior knowledge check
1. What three steps does an invariant proof contain?
2. Which midpoint expression avoids overflow in fixed-width integers?

<details><summary>Answers</summary>

1. Initialization, maintenance, termination (A120).
2. `low + (high - low) // 2` (A102).
</details>

## Core idea
It is not enough to prove a program correct; it must also be tested (A125). History shows why. The first binary search was published in 1946, but a version correct for all array sizes did not appear until 1962 (A126).

The famous failure is the midpoint overflow. A binary-search proof that assumes unbounded integers fails on a 32-bit machine, because low + high can wrap to a negative number (A128). The bug sat in the JDK for about nine years before a user program broke on it (A127). It appears only for arrays of about 2^30 elements or more, which is why it stayed hidden for years (A132).

Proofs of complex algorithms can also lag behind use. Timsort shipped in Python from 2002, and its worst-case complexity was announced but not proved until years later (A129). A careful analysis of TimSort then uncovered a bug in the Java implementation that could make the sort fail during execution (A130).

The lesson is not that proofs are useless. Believing that widely used code must already be proven correct is wrong: Timsort ran for years before its worst-case bound was proved (A131). Proofs and tests catch different failures, so use invariants for intuition and tests for the real machine.

## Worked example
Illustrative: a test that would have caught the midpoint bug in a fixed-width language, simulated in Python.

```python
def wrap32(n):
    n &= 0xFFFFFFFF
    return n - (1 << 32) if n >= (1 << 31) else n

low, high = 2**30, 2**30 + 10
print(wrap32(low + high) // 2)         # negative: the bug
print(low + (high - low) // 2)         # correct midpoint
```

Step 1: the sum 2^31 + 10 exceeds 2^31 - 1, so a 32-bit signed int wraps negative (A128, A132).

Step 2: the "proof" that mid lies between low and high assumed unbounded integers, so it did not describe the machine (A128).

Step 3: a unit test using an array of about 2^30 elements would have exposed it, but such arrays were rare, which hid the bug for years (A132, A127).

Step 4: the safe form `low + (high - low) // 2` never exceeds high (A102).

Step 5: Timsort's long gap between use and proof shows that heavily used code is not necessarily proved (A129, A131).

## Try it
1. One blank. It is not enough to prove a program correct; it must also be ____ (A125).
2. Two blanks. The midpoint bug appears for arrays of about 2^____ elements or more and stayed in the JDK about ____ years (A132, A127).
3. Fresh problem. Why did a correct proof still allow the bug? One sentence (A128).

<details><summary>Solutions</summary>

1. Tested.
2. 30; nine.
3. "The proof assumed unbounded integers, but 32-bit integers wrap when low + high is large (A128)."
</details>

## Common mistakes
- **"A proof means no testing is needed."** The model may omit machine limits (A125, A128).
- **"Widely used code is proven."** Timsort ran for years before its bound was proved (A131).
- **"The bug was in the algorithm."** It was in an arithmetic assumption (A128).

## Retrieval practice
1. (Recall) When was a binary search correct for all sizes first published?
2. (Why) Why did the overflow stay hidden so long?
3. (Apply) Name what an analysis of TimSort found in Java.

<details><summary>Answers</summary>

1. 1962 (A126).
2. It needs arrays of about 2^30 elements or more (A132).
3. A bug that could make the sort fail during execution (A130).
</details>

## Summary & links
- Prove and test; neither alone is enough (A125).
- Overflow in binary search: nine years in the JDK (A127, A128, A132).
- Timsort: used years before its bound was proved (A129–A131).

**Atoms**: A125, A126, A127, A128, A129, A130, A131, A132 · ← [Previous](./L15-loop-invariants.md) · [Next](./L17-what-big-o-hides-and-choosing-a-structure.md) →

Go deeper: [S022 binary search broken](../../research/algorithms-and-data-structures-foundations/01-sources/web/S022-binary-search-broken.md) · [S026 worst case arxiv](../../research/algorithms-and-data-structures-foundations/01-sources/papers/S026-worst-case-arxiv.md)

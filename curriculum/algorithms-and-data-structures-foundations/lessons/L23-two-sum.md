# Two Sum

**Module**: M03 · Hashing · **Estimated time**: 30 min

**Practice** · O3 · Builds on L06 (A045)

## Why this matters

Find two original indices by exhaustive search, sorted pointers and a complement dictionary. Two expenses need to add up to a budget. The caller needs to edit the original expense rows, so returning the amounts alone is insufficient.

## Prior knowledge check

If the target is 10 and the current amount is 6, what are you hoping to find? The complement is 10 - 6 = 4. What should a dictionary store alongside 4? Store its original index so you can return the row number.

## Core idea

Start with an exhaustive search. Choose the first row and compare it with each later row. This handles duplicates without using the same row twice. To improve it, either impose an order so you can discard many candidates at once, or store the exact information that an inner scan is trying to find.

## Worked example

Given [8, 3, 6, 2] and target 9, the answer is [1, 2]. The values 3 and 6 occupy those positions. A brute-force search compares 8 with 3, 6 and 2 before checking 3 with 6.

**Sorted pointers.** Sort (value, original index) pairs to get [(2, 3), (3, 1), (6, 2), (8, 0)]. Start at the extremes. The sum 2 + 8 is too large. Even the smallest remaining value makes 8 too large, so discard 8. Now 2 + 6 is too small. Even the largest remaining value cannot rescue 2, so discard 2. Finally 3 + 6 matches. Return their original indices in ascending order.

**One-pass dictionary.** Before each lookup the dictionary contains only earlier positions.

| Index | Value | Needed | Earlier value → index | Action |
|---|---|---|---|---|
| 0 | 8 | 1 | empty | store 8 → 0 |
| 1 | 3 | 6 | 8 → 0 | store 3 → 1 |
| 2 | 6 | 3 | 8 → 0, 3 → 1 | return [1, 2] |

Try [5, 5] with target 10. The first 5 cannot use itself. The second 5 finds the first at index zero. This is why the order of lookup and insertion is part of correctness.

## Try it

Open **Code challenges → Hashing**. Start with **P23A**. Write a solution from the examples, run the visible tests, then submit all tests. Each level has its own editor. Tests check the result. To check your approach, name the repeated operation and count the extra items your solution stores.

Given an integer list nums and an integer target, return [i, j] with i before j and nums[i] + nums[j] equal to target. Return [] if absent. There is at most one valid index pair. Keep the input unchanged.

### P23A · Brute force

Try every pair once. Start the second index one position after the first.

<details><summary>Compare your solution</summary>

```python
def two_sum_pairs(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []
```

O(n²) worst-case time and O(1) extra space. This is a useful reference for checking the faster versions on small inputs.

</details>

### P23B · Sort and scan

Sort (value, original index) pairs. Move one endpoint inward after each failed comparison.

<details><summary>Compare your solution</summary>

```python
def two_sum_sorted(nums, target):
    pairs = sorted((x, i) for i, x in enumerate(nums))
    left, right = 0, len(pairs) - 1
    while left < right:
        a, i = pairs[left]
        b, j = pairs[right]
        total = a + b
        if total == target:
            return sorted([i, j])
        if total < target:
            left += 1
        else:
            right -= 1
    return []
```

O(n log n) worst-case time and O(n) extra space for indexed pairs. The scan alone is linear. On already sorted input the two pointers can operate directly on the original list in O(1) extra space.

</details>

### P23C · One-pass dictionary

Look up target minus the current value among earlier entries. Store the current position only after a miss.

<details><summary>Compare your solution</summary>

```python
def two_sum_map(nums, target):
    seen = {}
    for j, value in enumerate(nums):
        need = target - value
        if need in seen:
            return [seen[need], j]
        seen[value] = j
    return []
```

Expected O(n) time and O(n) extra space under typical hashing. Heavy collisions can degrade time to O(n²). Explain the memory tradeoff before choosing this over a scan of sorted data.

</details>

## Common mistakes

A set answers whether a value exists but does not recover its position. Testing `if seen.get(need)` loses a valid match at index 0. Sorting bare values loses the row numbers. In the sorted solution the smaller value may come later in the original list, so order the two indices before returning them.

## Retrieval practice

1. Why does Two Sum check for the complement before storing the current index?

2. Why carry original indices when sorting for Two Sum?

<details><summary>Check your reasoning</summary>

1. Every stored index must be earlier than the current one. This rules out pairing a row with itself.

2. The sorted positions differ from the input positions that the caller expects.

</details>

## Summary & links

Expected O(n) time and O(n) extra space under typical hashing. Heavy collisions can degrade time to O(n²). Explain the memory tradeoff before choosing this over a scan of sorted data.

| Approach | Time (worst unless marked) | Extra space |
|---|---|---|
| Brute force | O(n²) | O(1) |
| Sort and scan | O(n log n) | O(n) |
| One-pass dictionary | O(n) expected | O(n) |

**Choose under constraints.** For a tiny list under a strict memory limit, pair enumeration is defensible. For sorted input, walk the original ends. For a stream of unsorted values with room for a dictionary, check complements as values arrive. Try all three on a case where the answer includes index zero.

← [Previous](./L22-frequency-map.md) · [Next](./L07-hashable-keys-and-the-equality-contract.md) →

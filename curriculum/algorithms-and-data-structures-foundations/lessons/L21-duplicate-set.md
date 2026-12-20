# Detect duplicates

**Module**: M03 · Hashing · **Estimated time**: 25 min

**Practice** · O3 · Builds on L06 (A043)

## Why this matters

Choose among pair comparison, sorting and set membership. A registration list should contain each badge number at most once. It is tempting to compare every badge with every other badge. Start there and measure what you can remove.

## Prior knowledge check

What does a set remember when you add the same number twice? It holds one copy. A membership check tells you whether you have already encountered that number.

## Core idea

The brute-force solution tries all distinct index pairs. Sorting a copy brings equal values together, so only neighbors need comparison. The cost of arranging the data still counts. A set instead records the values seen so far and answers a membership question as each new number arrives. Python sets and dictionaries use hashing. Expected lookup costs assume well-distributed hashes and ordinary fixed-size keys.

## Worked example

Use [8, 3, 5, 3]. Sorting produces [3, 3, 5, 8]. In the original order a set gives this trace.

| Current | Seen before | Result |
|---|---|---|
| 8 | empty | add 8 |
| 3 | 8 | add 3 |
| 5 | 8, 3 | add 5 |
| 3 | 8, 3, 5 | return True |

The display uses encounter order for readability. Your algorithm must not depend on set iteration order. For four distinct numbers brute force would compare six pairs. For eight distinct numbers it would compare 28. Count those pairs before predicting what happens at 100 inputs.

## Try it

Open **Code challenges → Hashing**. Start with **P21A**. Write a solution from the examples, run the visible tests, then submit all tests. Each level has its own editor. Tests check the result. To check your approach, name the repeated operation and count the extra items your solution stores.

Given a list of integers, return True if any value occurs at two different positions. Otherwise return False. Do not modify the input.

### P21A · Brute force

Compare each entry with every later entry. Stop at the first equal pair.

<details><summary>Compare your solution</summary>

```python
def duplicate_pairs(nums):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False
```

O(n²) worst-case time, O(1) extra space.

</details>

### P21B · Sorted neighbors

Sort a copy and compare every adjacent pair.

<details><summary>Compare your solution</summary>

```python
def duplicate_sorted(nums):
    ordered = sorted(nums)
    for i in range(1, len(ordered)):
        if ordered[i] == ordered[i - 1]:
            return True
    return False
```

O(n log n) worst-case time and O(n) extra space for the copied list and sorting workspace.

</details>

### P21C · Seen set

Keep previously visited values in a set. Look up each value before adding it.

<details><summary>Compare your solution</summary>

```python
def duplicate_seen(nums):
    seen = set()
    for value in nums:
        if value in seen:
            return True
        seen.add(value)
    return False
```

Expected O(n) time and O(k) extra space for k distinct values. Severe hash collisions can push total time to O(n²).

</details>

## Common mistakes

Adding the current number before testing membership makes every number look repeated. Sorting the original list with sort() changes the caller’s data. Using sorted() makes a copy. That copy belongs in the space analysis.

## Retrieval practice

1. How many distinct index pairs exist in a list of n elements?

2. Why test set membership before inserting the current value?

<details><summary>Check your reasoning</summary>

1. n(n - 1)/2, because each position pairs once with every later position.

2. A hit must be evidence of an earlier occurrence, not the insertion you just made.

</details>

## Summary & links

Expected O(n) time and O(k) extra space for k distinct values. Severe hash collisions can push total time to O(n²).

| Approach | Time (worst unless marked) | Extra space |
|---|---|---|
| Brute force | O(n²) | O(1) |
| Sorted neighbors | O(n log n) | O(n) |
| Seen set | O(n) expected | O(k) |

← [Previous](./L06-hash-tables.md) · [Next](./L22-frequency-map.md) →

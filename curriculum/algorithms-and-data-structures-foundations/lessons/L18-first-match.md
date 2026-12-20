# Find the first match

**Module**: M01 · Measuring Cost · **Estimated time**: 20 min

**Practice** · O1 · Builds on L01 (A004)

## Why this matters

Trace a list by index and stop when the first match is certain. A support agent needs the first failed request in a log. A list keeps arrival order, and the index tells you where to start investigating.

## Prior knowledge check

If a list contains three entries, which indexes can you read? They are 0, 1 and 2. Python counts from zero. The length is one past the last valid index.

## Core idea

**How to practice.** Start with one small input. Write the simplest correct loop. Circle the work that repeats or the data you could discard. Make one change, then try the same examples again. Count work as the input grows. Extra space means storage beyond the input and the required answer.

| What must you remember? | Python tool | First use |
|---|---|---|
| An ordered row of values | list | first match |
| Characters in order | str | palindrome |
| The most recent unfinished item | list as a stack | brackets |
| Whether a value has appeared | set | duplicates |
| A count or position for a key | dict | first unique and Two Sum |

A list stores values in order and permits duplicates. In `for i, value in enumerate(items)`, each step gives you both a position and the value stored there. For a first-match search, the crucial fact at the top of the loop is that no earlier position matched. Once equality holds, nothing to the right can give a smaller index.

## Worked example

Look for 7 in [4, 7, 7, 3]. Start with a pencil and hide the entries you have not visited.

| Index | Value | Collect every match | Stop early |
|---|---|---|---|
| 0 | 4 | [] | continue |
| 1 | 7 | [1] | return 1 |
| 2 | 7 | [1, 2] | done |
| 3 | 3 | [1, 2] | done |

Both methods return 1. One reads four values, the other reads two. If 7 is absent, both must inspect all four. This is why a useful improvement can leave the worst-case Big-O unchanged.

## Try it

Open **Code challenges → Measuring Cost**. Start with **P18A**. Write a solution from the examples, run the visible tests, then submit all tests. Each level has its own editor. Tests check the result. To check your approach, name the repeated operation and count the extra items your solution stores.

Given a list of integers and a target integer, return the first matching zero-based index or -1 if absent. Leave the list unchanged.

### P18A · Collect positions

Store each matching index. After scanning, read the first stored index if there is one.

<details><summary>Compare your solution</summary>

```python
def first_all(items, target):
    matches = []
    for i, value in enumerate(items):
        if value == target:
            matches.append(i)
    return matches[0] if matches else -1
```

O(n) time and O(n) worst-case extra space when every value matches.

</details>

### P18B · Early return

Return as soon as you can prove you have the earliest position. Use no second list.

<details><summary>Compare your solution</summary>

```python
def first_match(items, target):
    for i, value in enumerate(items):
        if value == target:
            return i
    return -1
```

O(n) worst-case time, O(1) best-case time for a first-position hit, and O(1) extra space.

</details>

## Common mistakes

Returning -1 inside the loop after the first mismatch loses later matches. A match at index 0 is valid even though zero is false in a Python condition. Check a returned index against -1 explicitly.

## Retrieval practice

1. Why can a first-match search return on equality?

2. When does a first-match scan inspect the entire list?

<details><summary>Check your reasoning</summary>

1. Every earlier position has already failed the comparison.

2. When the target is absent or first occurs at the last index.

</details>

## Summary & links

O(n) worst-case time, O(1) best-case time for a first-position hit, and O(1) extra space.

| Approach | Time (worst unless marked) | Extra space |
|---|---|---|
| Collect positions | O(n) | O(n) |
| Early return | O(n) | O(1) |

← [Previous](./L01-cost-models-and-big-o.md) · [Next](./L02-amortized-analysis.md) →

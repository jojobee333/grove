# First unique character

**Module**: M03 · Hashing · **Estimated time**: 25 min

**Practice** · O3 · Builds on L06 (A045)

## Why this matters

Build a frequency dictionary and scan the original string for the earliest unique character. Find the first letter that appears exactly once in a message. A set can tell you which letters exist. You now need to remember how many times each one appeared.

## Prior knowledge check

What happens when a Python dictionary receives the same key again? Assignment replaces its associated value. That lets you turn a previous count of 2 into a new count of 3.

## Core idea

A dictionary maps a key to information about that key. For counting, the key is a character and the value is its frequency. The expression `counts.get(char, 0)` gives zero for a character that has no entry yet. Adding one handles both the first and later occurrences. A second pass decides which surviving candidate occurs first.

## Worked example

Try "swiss". At the first character, s looks unique. It later appears twice more. Wait until the counts are complete to make a decision.

| Index | Character | Final count | Decision |
|---|---|---|---|
| 0 | s | 3 | skip |
| 1 | w | 1 | return 1 |
| 2 | i | 1 | never reached |

Both w and i are unique. Returning the earliest index means the order of the original text matters. For "aabb" every character has count two, so the scan finishes without a match. For "aabc" the answer is 2 even though c is also unique.

## Try it

Open **Code challenges → Hashing**. Start with **P22A**. Write a solution from the examples, run the visible tests, then submit all tests. Each level has its own editor. Tests check the result. To check your approach, name the repeated operation and count the extra items your solution stores.

Return the zero-based index of the first character that occurs exactly once, or -1 if none exists. Count case and spaces exactly.

### P22A · Repeated counting

For each position, count that character across the entire string. Stop at count one.

<details><summary>Compare your solution</summary>

```python
def unique_rescan(text):
    for i, char in enumerate(text):
        if text.count(char) == 1:
            return i
    return -1
```

O(n²) worst-case time and O(1) extra space. A short call to count still scans the text.

</details>

### P22B · Frequency map

Build the counts once. Walk the original text in order and read the completed counts.

<details><summary>Compare your solution</summary>

```python
def unique_counts(text):
    counts = {}
    for char in text:
        counts[char] = counts.get(char, 0) + 1
    for i, char in enumerate(text):
        if counts[char] == 1:
            return i
    return -1
```

Expected O(n) time and O(k) extra space for k distinct characters. The second pass preserves the earliest-index rule.

</details>

## Common mistakes

Returning a character instead of its index violates the contract. A list made from a set has lost the counts. Two consecutive loops each doing n constant-cost steps give linear total work. Nesting a full scan inside another loop gives a different growth rate.

## Retrieval practice

1. What does counts.get(char, 0) supply for a missing character?

2. Why might the first character seen once fail to be unique?

<details><summary>Check your reasoning</summary>

1. Zero, so the first increment stores a count of one.

2. A later occurrence can invalidate it. Finish the counts before selecting the earliest singleton.

</details>

## Summary & links

Expected O(n) time and O(k) extra space for k distinct characters. The second pass preserves the earliest-index rule.

| Approach | Time (worst unless marked) | Extra space |
|---|---|---|
| Repeated counting | O(n²) | O(1) |
| Frequency map | O(n) expected | O(k) |

← [Previous](./L21-duplicate-set.md) · [Next](./L23-two-sum.md) →

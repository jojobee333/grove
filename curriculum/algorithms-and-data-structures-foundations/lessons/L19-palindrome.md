# Palindrome

**Module**: M02 · Sequences in Memory · **Estimated time**: 30 min

**Practice** · O2 · Builds on L03 (A018)

## Why this matters

Compare three ways to read a string backward or check it in place. A code such as ABBA reads the same in both directions. How much of the code must you keep to verify that property?

## Prior knowledge check

What is the final index of a string of length n? It is n - 1. For an empty string the initial right index is -1, so check the loop condition before reading either end.

## Core idea

Strings are immutable sequences. Adding a character to the front of a growing string repeatedly copies earlier work. Slicing with a step of -1 builds the reverse in one operation. The third approach skips building a reverse. Two integer positions move toward the center while the original text stays unchanged.

## Worked example

Trace "level" and then try "leval". The first and last characters match in both examples.

| Text | Positions | Characters | Action |
|---|---|---|---|
| level | 0 and 4 | l and l | move inward |
| level | 1 and 3 | e and e | move inward |
| level | 2 and 2 | center | return True |
| leval | 0 and 4 | l and l | move inward |
| leval | 1 and 3 | e and a | return False |

Everything outside the two positions has already matched. A single mismatch proves the entire answer. A center character always matches itself. For even lengths the pointers cross instead of meeting.

## Try it

Open **Code challenges → Sequences in Memory**. Start with **P19A**. Write a solution from the examples, run the visible tests, then submit all tests. Each level has its own editor. Tests check the result. To check your approach, name the repeated operation and count the extra items your solution stores.

Return True if the string reads identically forward and backward. Match case, spaces and punctuation exactly. Empty and single-character strings count as palindromes.

### P19A · Brute force

Prepend each character to a growing string, then compare the two strings.

<details><summary>Compare your solution</summary>

```python
def palindrome_build(text):
    backward = ""
    for char in text:
        backward = char + backward
    return backward == text
```

O(n²) time from repeated copying. Peak extra storage is O(n).

</details>

### P19B · One reverse copy

Use a negative slice step to construct a single reversed copy.

<details><summary>Compare your solution</summary>

```python
def palindrome_slice(text):
    return text == text[::-1]
```

O(n) time and O(n) extra space. The whole copy exists before comparison begins.

</details>

### P19C · Two pointers

Use a left index and a right index. Compare one mirrored pair at a time without making a copy.

<details><summary>Compare your solution</summary>

```python
def palindrome_pair(text):
    left, right = 0, len(text) - 1
    while left < right:
        if text[left] != text[right]:
            return False
        left += 1
        right -= 1
    return True
```

O(n) worst-case time, at most floor(n/2) pair comparisons, and O(1) extra space.

</details>

## Common mistakes

The reversed slice needs memory even though it takes one line. Do not call lower() or strip() for this contract. As a separate exercise, change the contract to ignore ASCII punctuation and case. Which characters should each pointer skip?

## Retrieval practice

1. Why does prepending one character at a time to reverse a Python string cost quadratic time?

2. For a palindrome of length 11, how many mirrored pairs must be checked?

<details><summary>Check your reasoning</summary>

1. Each new immutable string copies a growing prefix. The lengths sum to 1 + 2 + … + n.

2. Five pairs. The middle character needs no comparison.

</details>

## Summary & links

O(n) worst-case time, at most floor(n/2) pair comparisons, and O(1) extra space.

| Approach | Time (worst unless marked) | Extra space |
|---|---|---|
| Brute force | O(n²) | O(n) |
| One reverse copy | O(n) | O(n) |
| Two pointers | O(n) | O(1) |

← [Previous](./L03-python-lists-as-dynamic-arrays.md) · [Next](./L04-linked-lists.md) →

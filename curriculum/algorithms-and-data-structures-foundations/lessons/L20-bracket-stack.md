# Balanced brackets

**Module**: M02 · Sequences in Memory · **Estimated time**: 25 min

**Practice** · O2 · Builds on L05 (A032)

## Why this matters

Use a list as a stack to recognize properly nested brackets. Imagine highlighting a mismatched bracket in an editor. Counting opens and closes cannot tell you which opening symbol a closing symbol belongs to.

## Prior knowledge check

If you open a box, then a smaller box inside it, which closes first? The second box. That last-in, first-out rule is the reason to try a stack.

## Core idea

The brute-force approach removes neighboring matched pairs until no further change is possible. Any nonempty valid sequence contains an innermost pair. Removing that pair preserves validity. An invalid sequence eventually gets stuck with symbols left. The faster approach keeps just the unmatched openings in a list. Append pushes onto its right end and pop removes the newest opening.

## Worked example

Trace the string "([)]". Two opens and two closes look promising until you check their order.

| Symbol | Stack before | Decision |
|---|---|---|
| ( | empty | push ( |
| [ | ( | push [ |
| ) | ( [ | expected ], reject |

Now swap the final two symbols. In "([])" the square brackets disappear first. The round brackets then close around the empty interior. Both algorithms accept it. The stack holds the exact openings that still need partners, in encounter order. At the end, an empty stack means every opening found a valid partner.

## Try it

Open **Code challenges → Sequences in Memory**. Start with **P20A**. Write a solution from the examples, run the visible tests, then submit all tests. Each level has its own editor. Tests check the result. To check your approach, name the repeated operation and count the extra items your solution stores.

Given a string containing only () and [] symbols, return True if all pairs close in the correct order. The empty string is valid.

### P20A · Repeated reduction

Remove adjacent () and [] pairs in rounds. Stop if a round makes no progress.

<details><summary>Compare your solution</summary>

```python
def balanced_reduce(text):
    while text:
        shorter = text.replace("()", "").replace("[]", "")
        if shorter == text:
            return False
        text = shorter
    return True
```

Deep nesting of one bracket type can shrink by just two symbols per round. Worst-case time is O(n²) and peak extra space is O(n).

</details>

### P20B · Stack scan

Append each opening to a list. For each close, check the top and pop it if it matches.

<details><summary>Compare your solution</summary>

```python
def balanced_stack(text):
    stack = []
    for char in text:
        if char in "([":
            stack.append(char)
        else:
            expected = "(" if char == ")" else "["
            if not stack or stack.pop() != expected:
                return False
    return not stack
```

O(n) time and O(d) extra space for maximum nesting depth d, up to O(n). Each symbol is pushed and popped at most once.

</details>

## Common mistakes

Popping an empty list raises an error. Check for an unmatched close before popping. At the other end of the scan, a leftover opening also means failure. Avoid removing from the front of a list, which shifts remaining elements and changes the matching order.

## Retrieval practice

1. After a valid prefix, which symbols remain on a bracket-checking stack?

2. Why can equal numbers of opening and closing brackets still be invalid?

<details><summary>Check your reasoning</summary>

1. The opening symbols still awaiting a match, in encounter order.

2. Counts lose nesting order. A closing symbol must match the most recent outstanding opening.

</details>

## Summary & links

O(n) time and O(d) extra space for maximum nesting depth d, up to O(n). Each symbol is pushed and popped at most once.

| Approach | Time (worst unless marked) | Extra space |
|---|---|---|
| Repeated reduction | O(n²) | O(n) |
| Stack scan | O(n) | O(d) |

← [Previous](./L05-stacks-queues-and-deques.md) · [Next](./L06-hash-tables.md) →

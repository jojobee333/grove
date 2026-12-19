# Linked Lists

**Module**: M02 · Sequences in Memory · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O2 · **Atoms**: A025, A026, A027, A028, A029, A030, A031

## Why this matters
Linked lists dominate textbooks and rarely appear in production Python. Understanding why, and what a linked list actually buys you, sharpens every later choice between structures. It supports outcome O2.

## Prior knowledge check
1. Why is inserting at the front of a Python list O(n)?
2. What does a Python list store for each element?

<details><summary>Answers</summary>

1. Every later element must move (A022).
2. A reference to the object (A017).
</details>

## Core idea
A singly linked list is a chain of nodes. In Python you build one by hand with a Node object holding a value and a next reference; Python lists are not built this way (A030). Believing that a Python list is a linked list is wrong: it is a contiguous array of references (A031).

The strength of a linked list is the constant-time change at a known position. A linked-list stack keeps its top at the front of the list, referenced by one variable, so no traversal is needed (A025). To push, add a node at the beginning; to pop, remove the first node. Each is a constant-time pointer change (A026).

A doubly linked list adds a previous reference and gives constant-time push and pop at both ends. Reaching the k-th element still costs O(k), because nodes must be followed one by one (A027).

So why are linked lists rarely best? Array-based containers are usually faster and smaller, because contiguous data uses the CPU cache well and avoids a pointer and an allocation per element (A028). A resizable-array deque is likely to beat a linked list used as a queue (A029). Use a linked list when you hold a node and need to splice around it, not as a general sequence.

## Worked example
Illustrative: a linked-list stack.

```python
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

class Stack:
    def __init__(self):
        self.top = None
    def push(self, v):
        self.top = Node(v, self.top)
    def pop(self):
        node = self.top
        self.top = node.next
        return node.value
```

Step 1: `Stack` keeps the top in one variable, the front of the chain (A025).

Step 2: `push(1)`, `push(2)`, `push(3)` build 3 -> 2 -> 1; each push adds a node at the beginning in constant time (A026).

Step 3: `pop()` removes the first node, returning 3 and leaving 2 -> 1, again a constant-time pointer change (A026).

Step 4: now ask for the 2nd item from the top. You must follow `next` once per step, so reaching position k costs O(k) (A027).

Step 5: each `Node` is a separate object plus a reference, so memory per item is larger than the one reference an array would hold (A028).

## Try it
1. One blank. A linked-list stack keeps its top at the ____ of the list (A025).
2. Two blanks. A doubly linked list gives constant-time push and pop at both ____, but reaching the k-th element costs O(____) (A027).
3. Fresh problem. Explain in one sentence why a deque built on a resizable array is usually preferred to a linked list for a queue (A028, A029).

<details><summary>Solutions</summary>

1. Front.
2. Ends; k.
3. "Contiguous arrays use the cache well and avoid a pointer and an allocation per element (A028, A029)."
</details>

## Common mistakes
- **"Python lists are linked lists."** They are contiguous arrays of references (A031).
- **"Linked lists give O(1) access to any item."** Only to a known node; position k costs O(k) (A027).
- **"Constant time means fastest."** Cache behaviour and allocations decide practice (A028).

## Retrieval practice
1. (Recall) What does a hand-built Python linked-list node hold?
2. (Why) Why does a linked-list stack need no traversal for push or pop?
3. (Apply) You need the 100th node of a linked list. What is the cost?

<details><summary>Answers</summary>

1. A value and a next reference (A030).
2. The top is referenced by one variable at the front (A025, A026).
3. O(k), here 100 steps (A027).
</details>

## Summary & links
- A linked list is nodes joined by references; Python lists are arrays instead (A030, A031).
- Constant-time changes at a known node; O(k) to reach position k (A025–A027).
- Arrays usually win on cache and memory, so deques beat linked queues (A028, A029).

**Atoms**: A025, A026, A027, A028, A029, A030, A031 · ← [Previous](./L03-python-lists-as-dynamic-arrays.md) · [Next](./L05-stacks-queues-and-deques.md) →

Go deeper: [S011 stacks and queues](../../research/algorithms-and-data-structures-foundations/01-sources/web/S011-stacks-and-queues.md) · [S023 std linkedlist](../../research/algorithms-and-data-structures-foundations/01-sources/web/S023-std-linkedlist.md) · [S024 arraydeque](../../research/algorithms-and-data-structures-foundations/01-sources/web/S024-arraydeque.md)

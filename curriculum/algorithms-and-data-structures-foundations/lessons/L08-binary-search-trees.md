# Binary Search Trees

**Module**: M04 · Trees, Heaps and Graphs · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O4 · **Atoms**: A054, A055, A056, A057, A058, A059, A060, A061

## Why this matters
Ordered lookup, ranges and sorted output call for a structure that hashing cannot provide. The binary search tree is the basic ordered structure, and its weakness, shape, motivates balanced trees. It supports outcome O4.

## Prior knowledge check
1. What does binary search need from its input?
2. Why does a hash table not give you keys in sorted order?

<details><summary>Answers</summary>

1. A sorted sequence (A096).
2. A hash function scatters keys to indexes without regard to order (A039).
</details>

## Core idea
In a binary search tree (BST), keys smaller than a node live in its left subtree and keys larger live in its right subtree (A054). Search and insert follow one path from the root, so their cost is proportional to the tree height.

For N random keys, search hits and insertions need about 2 ln N compares, which is about 1.39 lg N (A055). But the shape depends on insertion order. Inserting keys in sorted order degenerates the tree into a chain (A056). Inserting 1, 2, 3, 4, 5 in order gives a chain of height 4, so searching for 5 takes 5 compares (A060). Averages tell the full story: about 1.39 lg N per search for random insertions versus about N for sorted ones (A061).

An in-order traversal, left subtree then node then right subtree, visits keys in non-decreasing order (A057). That is what makes a BST useful for sorted output and range queries.

To delete a node with two children, replace it by its successor, the minimum of its right subtree (A058). A self-balancing BST such as an AVL or red-black tree restructures itself to keep its height at O(log n), removing the sorted-input trap (A059).

## Worked example
Illustrative: insert and traverse.

```python
class N:
    def __init__(self, k): self.k, self.l, self.r = k, None, None

def insert(t, k):
    if t is None: return N(k)
    if k < t.k: t.l = insert(t.l, k)
    elif k > t.k: t.r = insert(t.r, k)
    return t

def inorder(t):
    return inorder(t.l) + [t.k] + inorder(t.r) if t else []

root = None
for k in [4, 2, 6, 1, 3]:
    root = insert(root, k)
print(inorder(root))    # [1, 2, 3, 4, 6]
```

Step 1: 4 becomes the root; 2 goes left and 6 goes right because smaller keys go left (A054).

Step 2: 1 and 3 attach under 2, so the height is 2.

Step 3: in-order traversal prints 1, 2, 3, 4, 6, sorted (A057).

Step 4: now insert 1, 2, 3, 4, 5 in order instead: each key goes right of the previous, giving a chain (A056, A060).

Step 5: deleting 4 from the first tree replaces it by its successor 6, the minimum of its right subtree (A058).

## Try it
1. One blank. An in-order traversal of a BST visits keys in ____ order (A057).
2. Two blanks. A BST built from sorted insertions needs about ____ compares per search, versus about ____ lg N for random insertions (A061).
3. Fresh problem. Name the node that replaces a deleted two-child node and where you find it (A058).

<details><summary>Solutions</summary>

1. Non-decreasing (sorted).
2. N; 1.39.
3. "The successor, the minimum of its right subtree (A058)."
</details>

## Common mistakes
- **"A BST always searches in O(log n)."** Sorted insertion gives a chain (A056).
- **"Order of insertion does not matter."** It determines the shape (A056, A061).
- **"Deleting a node with two children is just removing it."** Replace it by its successor (A058).

## Retrieval practice
1. (Recall) Where do smaller keys go in a BST?
2. (Why) Why does inserting sorted keys hurt?
3. (Apply) What is the height after inserting 1 to 5 in order?

<details><summary>Answers</summary>

1. The left subtree (A054).
2. The tree degenerates into a chain (A056).
3. 4, so a search for 5 takes 5 compares (A060).
</details>

## Summary & links
- BST: smaller left, larger right; cost follows height (A054, A055).
- Shape depends on insertion order; sorted input is the worst case (A056, A060, A061).
- In-order gives sorted keys; self-balancing trees keep O(log n) (A057, A059).

**Atoms**: A054, A055, A056, A057, A058, A059, A060, A061 · ← [Previous](./L07-hashable-keys-and-the-equality-contract.md) · [Next](./L09-heaps-and-priority-queues.md) →

Go deeper: [S029 binary search tree](../../research/algorithms-and-data-structures-foundations/01-sources/web/S029-binary-search-tree.md) · [S013 binary search trees](../../research/algorithms-and-data-structures-foundations/01-sources/web/S013-binary-search-trees.md)

# Hash Tables

**Module**: M03 · Hashing · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O3 · **Atoms**: A039, A040, A041, A042, A043, A044, A045, A046

## Why this matters
Dictionaries and sets underlie most Python programs. They are fast because of a hash table, and knowing the mechanism explains both the usual O(1) and the rare O(n). It supports outcome O3.

## Prior knowledge check
1. Why is indexing a list O(1)?
2. What does "average-case" promise that "worst-case" does not?

<details><summary>Answers</summary>

1. The array is contiguous, so a position maps directly to an address (A018).
2. Average-case describes typical behaviour under assumptions; worst-case bounds the bad inputs (A113).
</details>

## Core idea
A hash function converts a key into an array index in the range 0 to M-1 (A039). Different keys can land on the same index, which is a collision, so every hash table needs a collision-resolution strategy (A040).

One strategy is linear probing. On a collision, check the next table slot and repeat until you find the key (a hit) or an empty slot (a miss) (A041). The load factor is the number of stored keys divided by the table size, and with open addressing it must stay below 1 (A042).

Why lookups are expected to take constant time rests on an assumption: the hash function spreads keys uniformly over the table (A043). Python documents dict costs as average-case figures that assume a hash function robust enough to keep collisions uncommon (A045). If every key hashes to the same value, operations that are usually O(1) take O(n) (A044).

Note that Python's real dict uses its own open-addressing design; this lesson teaches the general mechanism with the textbook scheme, which is enough to explain the cost classes.

## Worked example
Illustrative: a table with 8 slots using linear probing.

```python
M = 8
table = [None] * M

def put(key, h):
    i = h % M
    while table[i] is not None:
        i = (i + 1) % M
    table[i] = key

for key, h in [("a", 3), ("b", 3), ("c", 4)]:
    put(key, h)
print(table)   # [None, None, None, 'a', 'b', 'c', None, None]
```

Step 1: key "a" has hash 3 and slot 3 is empty, so it goes there (A039).

Step 2: key "b" also hashes to 3, a collision (A040). Slot 3 is taken, so probe slot 4, which is free (A041).

Step 3: key "c" hashes to 4. Slot 4 is now occupied by "b", so it moves to slot 5. The result matches slots 3, 4, 5 (A046).

Step 4: the load factor is 3 stored keys divided by 8 slots, 0.375, safely below 1 (A042).

Step 5: if all keys shared hash 3, every lookup would walk past all earlier keys, which is the O(n) worst case (A044).

## Try it
1. One blank. The number of stored keys divided by the table size is called the ____ (A042).
2. Two blanks. A hash function maps a key to an index from 0 to ____, and two keys sharing an index is a ____ (A039, A040).
3. Fresh problem. Explain in one sentence why a dict lookup is O(1) on average but O(n) in the worst case (A043, A044).

<details><summary>Solutions</summary>

1. Load factor.
2. M-1; collision.
3. "It is constant when the hash spreads keys uniformly; if all keys collide, lookups must scan them all (A043, A044)."
</details>

## Common mistakes
- **"Hash lookups are always O(1)."** The documented O(1) is an average-case figure (A045).
- **"Collisions can be ignored."** Every table needs a collision strategy (A040).
- **"Load factor can reach 1 with probing."** With open addressing it must stay below 1 (A042).

## Retrieval practice
1. (Recall) What is a collision?
2. (Why) What assumption makes expected lookup constant?
3. (Apply) With 8 slots and linear probing, where do keys with hashes 3, 3, 4 end up?

<details><summary>Answers</summary>

1. Two different keys hashing to the same index (A040).
2. The hash function spreads keys uniformly (A043).
3. Slots 3, 4 and 5 (A046).
</details>

## Summary & links
- A hash function maps keys to indexes; collisions need resolution (A039–A041).
- Load factor must stay below 1 with open addressing (A042).
- O(1) is an average-case result resting on good spreading; the worst case is O(n) (A043–A045).

**Atoms**: A039, A040, A041, A042, A043, A044, A045, A046 · ← [Previous](./L05-stacks-queues-and-deques.md) · [Next](./L07-hashable-keys-and-the-equality-contract.md) →

Go deeper: [S012 hash tables](../../research/algorithms-and-data-structures-foundations/01-sources/web/S012-hash-tables.md) · [S001 time complexity builtins](../../research/algorithms-and-data-structures-foundations/01-sources/web/S001-time-complexity-builtins.md)

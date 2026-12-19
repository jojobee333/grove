# Hashable Keys and the Equality Contract

**Module**: M03 · Hashing · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O3 · **Atoms**: A047, A048, A049, A050, A051, A052, A053

## Why this matters
A dict can only find a key again if the key's hash stays the same and equal keys hash alike. Breaking either rule gives bugs that look like missing data. This lesson states the contract Python expects from hashable keys. It supports outcome O3.

## Prior knowledge check
1. What does a dict do after hashing a key to a slot?
2. What happens to a key's slot if its hash changes?

<details><summary>Answers</summary>

1. It compares keys to confirm a match, since collisions are possible (A040).
2. The key is no longer found where it was stored.
</details>

## Core idea
Objects that compare equal must have the same hash value. This is the one property `__hash__` must satisfy (A047). The reverse does not hold: equal hashes do not imply equal objects, because different keys may share a hash, so a dict still compares keys with `==` after finding a slot (A052).

A mutable class that defines `__eq__` should not define `__hash__`, because a changing hash would leave its object in the wrong bucket (A048). Python enforces part of this: a class that defines `__eq__` without `__hash__` gets `__hash__` set to `None`, so its instances raise `TypeError` when used as dict keys or set members (A049).

The danger of mutation is concrete. If a mutable key changed after insertion, its hash would change and neither the old nor the new value would be found in the dict (A050).

When you do want value-based hashing, write `__hash__` as `hash((self.a, self.b))` over exactly the fields that `__eq__` compares (A051).

A list cannot be a dict key, but `tuple(L)` can, because a tuple of immutable items has a stable hash (A053).

## Worked example
Illustrative: a frozen point used as a key.

```python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __eq__(self, other):
        return (self.x, self.y) == (other.x, other.y)
    def __hash__(self):
        return hash((self.x, self.y))

visited = {Point(1, 2)}
print(Point(1, 2) in visited)   # True
```

Step 1: `__eq__` compares x and y, so `__hash__` hashes exactly those two fields (A051).

Step 2: two equal points get equal hashes, satisfying the contract (A047).

Step 3: remove `__hash__` and Python sets it to None; `{Point(1, 2)}` then raises `TypeError` (A049).

Step 4: mutate `p.x` after inserting `p` into a set. The hash changes, so `p in s` can answer False for an item that is present (A050).

Step 5: to key a dict by a list of numbers, use `tuple(L)` (A053).

## Try it
1. One blank. Equal objects must have equal ____ values (A047).
2. Two blanks. A class that defines `__eq__` without `__hash__` gets `__hash__` set to ____, so using it as a key raises ____ (A049).
3. Fresh problem. Two different strings share a hash. Does the dict treat them as the same key? Answer in one sentence (A052).

<details><summary>Solutions</summary>

1. Hash.
2. None; TypeError.
3. "No: after finding the slot it still compares keys with `==`, so equal hashes do not imply equal objects (A052)."
</details>

## Common mistakes
- **"Equal hashes mean equal keys."** The dict checks equality too (A052).
- **"Mutable objects make fine keys if I am careful."** A changed hash loses the entry (A050).
- **"Define `__eq__` and keep default hashing."** Python makes the class unhashable (A049).

## Retrieval practice
1. (Recall) What is the one property `__hash__` must satisfy?
2. (Why) Why is mutating a key after insertion dangerous?
3. (Apply) Write the `__hash__` for a class whose `__eq__` compares `name` and `year`.

<details><summary>Answers</summary>

1. Equal objects have the same hash (A047).
2. Its hash changes, so the dict cannot find it (A050).
3. `return hash((self.name, self.year))` (A051).
</details>

## Summary & links
- Equal objects need equal hashes; the converse is false (A047, A052).
- `__eq__` without `__hash__` makes a class unhashable (A049).
- Hash over the fields compared by `__eq__`, and keep keys immutable (A048, A050, A051, A053).

**Atoms**: A047, A048, A049, A050, A051, A052, A053 · ← [Previous](./L06-hash-tables.md) · [Next](./L08-binary-search-trees.md) →

Go deeper: [S008 datamodel hash](../../research/algorithms-and-data-structures-foundations/01-sources/web/S008-datamodel-hash.md) · [S002 design faq lists dicts](../../research/algorithms-and-data-structures-foundations/01-sources/web/S002-design-faq-lists-dicts.md)

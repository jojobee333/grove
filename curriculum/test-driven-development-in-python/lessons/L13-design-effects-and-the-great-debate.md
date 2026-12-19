# Design Effects and the Great Debate

**Module**: M07 · Design Effects and the Evidence · **Type**: debate · **Estimated time**: 25 min
**Outcomes**: O9 · **Atoms**: A077, A078, A079, A080

## Why this matters
TDD is defended as a design tool and attacked as one. To use it well you must be able to state both positions accurately and say where you stand, which is outcome O9.

## Prior knowledge check
1. Which school mocks every object with interesting behaviour?
2. What does `autospec=True` protect against?

<details><summary>Answers</summary>

1. Mockist (A028).
2. Calls that do not match the real signature (A034).
</details>

## Core idea
Two named positions frame this lesson. David Heinemeier Hansson, in his "Is TDD dead?" discussion, raised three issues with TDD: confusion over definitions, test-induced damage from mock-driven architecture, and a red-green-refactor cycle that never worked for him (A077). The opposing position is that TDD remains valuable; see the S028 discussion for the full exchange.

Test-induced damage is the critique that using mocks to drive architecture distorts production design for the sake of tests (A080). It connects directly to the mockist school from lesson L05: heavy interaction mocking can push you toward extra layers whose only purpose is to be mockable.

The debate also separates two ideas. TDD is often conflated with the confidence you get from self-testing code, although the two are distinct (A079). Hansson's own conclusion is moderate: programmers deserve confidence that their code works, and TDD is one, not the only, way to reach it (A078).

How do you decide? Use the tools from this course. If mocks distort a design, prefer the classical style with fakes and adapters (L07). If the red-green-refactor rhythm helps you, keep it; if it does not, keep the self-testing outcome through other means. Do not claim a single winner. The next lesson shows the empirical evidence is also mixed.

## Worked example
Illustrative: a design pushed by mocks versus a simpler one.

Step 1: mock-driven design, where every collaborator is a separate interface only so it can be mocked (A080):

```python
class OrderService:
    def __init__(self, repo, pricer, notifier, clock):
        ...
```

Step 2: Hansson's critique is that such structure exists for tests (A077, A080).

Step 3: a simpler alternative that tests state:

```python
def total(items, discount_pct=0):
    return round(sum(i.price for i in items) * (1 - discount_pct / 100), 2)

def test_total_applies_discount():
    assert total([Item(10), Item(10)], 50) == 10.0
```

Step 4: keep confidence without dogma. Self-testing code is the goal; TDD is one route (A078, A079).

## Try it
1. One blank. The critique that mocks distort production design is called test-induced ____ (A080).
2. Two blanks. Hansson raised ____ issues with TDD; one of them is mock-driven ____ (A077).
3. Fresh problem. State in two sentences a position you hold on TDD, naming which of Hansson's points you accept or reject.

<details><summary>Solutions</summary>

1. Damage.
2. Three; architecture.
3. Any answer that names the point and the reason, for example accepting test-induced damage for heavy mocking but rejecting that TDD never works (A077, A080).
</details>

## Common mistakes
- **"Hansson says tests are bad."** He says confidence matters and TDD is one way to it (A078).
- **"TDD and self-testing code are the same."** They are distinct (A079).
- **"Mocks inevitably damage design."** That is the critique of mock-driven architecture specifically (A080).

## Retrieval practice
1. (Recall) Name Hansson's three issues with TDD.
2. (Why) Why separate TDD from self-testing code?
3. (Apply) A colleague says your design has too many interfaces just for mocking. Which critique is this?

<details><summary>Answers</summary>

1. Confusion over definitions, test-induced damage, a cycle that never worked for him (A077).
2. They are distinct, and confidence can come by other routes (A078, A079).
3. Test-induced damage (A080).
</details>

## Summary & links
- Hansson's three issues (A077); TDD is one route to confidence (A078).
- Self-testing code is distinct from TDD (A079).
- Test-induced damage targets mock-driven architecture (A080).

**Atoms**: A077, A078, A079, A080 · ← [Previous](./L12-the-test-pyramid-and-ci.md) · [Next](./L14-what-the-evidence-actually-says.md) →

Go deeper: [S028 Is TDD Dead?](../../research/test-driven-development-in-python/01-sources/web/S028-is-tdd-dead.md) · [S011 Mocks Aren't Stubs](../../research/test-driven-development-in-python/01-sources/web/S011-fowler-mocks-arent-stubs.md)

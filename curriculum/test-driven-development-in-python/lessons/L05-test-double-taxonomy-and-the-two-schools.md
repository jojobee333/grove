# Test Double Taxonomy and the Two Schools

**Module**: M03 · Test Doubles and the Two Schools · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O4 · **Atoms**: A023, A024, A025, A026, A027, A028

## Why this matters
Almost every Python test that touches a collaborator uses a replacement object, and calling all of them "mocks" hides real differences. Precise names let you choose the right double and explain your choice to colleagues, which is outcome O4. Knowing the two TDD schools explains why experienced developers disagree about how much to mock.

## Prior knowledge check
1. Which `pytest` fixture removes environment-variable changes after a test?
2. Why do we run a test red before making it green?

<details><summary>Answers</summary>

1. `monkeypatch` (A016).
2. To see that the test can fail, so a pass later means something (A004).
</details>

## Core idea
Test double is a generic term for any case where you replace a production object for testing purposes (A023). The word comes from film stunt doubles, standing in for the real actor. The term covers several different things.

Martin Fowler's short definition list, drawn from Gerard Meszaros, names five kinds. Dummy objects are passed around but never actually used; usually they just fill parameter lists (A024). Fakes have working implementations but usually take a shortcut that makes them unsuitable for production, such as an in-memory database in place of a real one (A025). Stubs provide canned answers to calls made during the test (A026). A stub that also records the calls it receives, so the test can verify behaviour afterwards, is called a test spy (A027). Mocks, the fifth kind, are pre-programmed with expectations about the calls they should receive.

The distinction matters because the kinds support different verification styles. With a stub you check the result or state of the code under test. With a spy or mock you check behaviour: which calls were made.

Two schools use these tools differently. The classical TDD style is to use real objects if possible and a double if it is awkward to use the real thing. A mockist TDDer will always use a mock for any object with interesting behaviour (A028). Classical TDDers tend to verify state; mockist TDDers verify interactions and tend to work outside-in, starting from the outermost object and mocking the collaborators they have not yet built. Neither school is wrong; they trade off differently, and the evidence lessons later in this course show that the debate is not settled.

Python adds a wrinkle: the standard library's `unittest.mock` calls most things a mock, even when it behaves as a stub or a spy. Use the precise word in your test names and comments.

## Worked example
Test-drive an `OrderService` that charges a payment gateway. This example is illustrative.

```python
class StubGateway:
    """A stub: returns a canned answer (A026)."""
    def charge(self, amount):
        return "approved"

class SpyGateway(StubGateway):
    """A spy: a stub that also records the calls it got (A027)."""
    def __init__(self):
        self.charges = []
    def charge(self, amount):
        self.charges.append(amount)
        return super().charge(amount)

class FakeGateway:
    """A fake: a working shortcut that keeps balances in a dict (A025)."""
    def __init__(self):
        self.balances = {}
    def charge(self, amount):
        self.balances["total"] = self.balances.get("total", 0) + amount
        return "approved"
```

Step 1: a classical-style test uses the fake and checks state (A028):

```python
def test_two_orders_accumulate_total():
    gateway = FakeGateway()
    service = OrderService(gateway)
    service.place(20)
    service.place(30)
    assert gateway.balances["total"] == 50
```

Step 2: a mockist-style test uses the spy and checks behaviour:

```python
def test_place_charges_gateway_once():
    gateway = SpyGateway()
    OrderService(gateway).place(20)
    assert gateway.charges == [20]
```

Step 3: pass a dummy where an argument is required but unused, for example `OrderService(gateway, logger=None)` (A024).

Both tests pass against the same code. The first would survive a refactor that changes how the service calls the gateway; the second would break if the call changes shape.

## Try it
1. One blank. A class returns `{"status": "ok"}` for every call and records nothing. It is a ____.
2. Two blanks. A class returns `"ok"` and appends each argument to a list so the test can assert later. It is a ____ (A027), and the test verifies ____ rather than state.
3. Fresh problem. You have a `UserRepository` that normally talks to PostgreSQL. Write down one fake and one stub you could use in tests and which school you would be following.

<details><summary>Solutions</summary>

1. Stub (A026).
2. Spy; behaviour (A027).
3. Fake: an in-memory dict-backed repository (A025). Stub: returns one canned `User` (A026). Using real or fake objects and checking state is classical; mocking every collaborator is mockist (A028).
</details>

## Common mistakes
- **"Mock" means any double.** It feels right because `unittest.mock` uses the word for everything. Test double is the generic term, and dummy, fake, stub, spy and mock are distinct (A023).
- **A fake is just a stub.** A stub returns canned answers; a fake has a working implementation with a shortcut (A025, A026).
- **Mockist means bad.** The two schools have different trade-offs; classical uses real objects where possible, mockist mocks objects with interesting behaviour (A028).

## Retrieval practice
1. (Recall) Name the five kinds of test double.
2. (Why) Why is a spy a stub with behaviour verification?
3. (Apply) A test passes `None` for a logger the code never touches in this scenario. Which double is it, if any?

<details><summary>Answers</summary>

1. Dummy, fake, stub, spy, mock (A024–A027, A023).
2. A stub gives canned answers; adding recording of calls so the test can check them afterwards makes it a spy (A026, A027).
3. A dummy: passed around but never used, filling a parameter list (A024).
</details>

## Summary & links
- A test double replaces a production object for testing purposes (A023).
- Dummies fill parameters (A024); fakes have working shortcuts (A025); stubs return canned answers (A026); spies are stubs with behaviour verification (A027).
- Classical TDD prefers real objects; mockist TDD mocks objects with interesting behaviour (A028).

**Atoms**: A023, A024, A025, A026, A027, A028 · ← [Previous](./L04-monkeypatch-tmp-path-and-markers.md) · [Next](./L06-mocks-that-tell-the-truth.md) →

Go deeper: [S012 Test Double](../../research/test-driven-development-in-python/01-sources/web/S012-fowler-test-double.md) · [S011 Mocks Aren't Stubs](../../research/test-driven-development-in-python/01-sources/web/S011-fowler-mocks-arent-stubs.md)

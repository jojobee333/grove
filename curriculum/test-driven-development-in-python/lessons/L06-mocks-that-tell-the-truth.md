# Mocks That Tell the Truth

**Module**: M03 · Test Doubles and the Two Schools · **Type**: applied · **Estimated time**: 35 min
**Outcomes**: O5 · **Atoms**: A029, A030, A031, A032, A033, A034, A035, A039

## Why this matters
A lenient mock can let a test pass while the real code is broken, which is the fastest way for a green bar to lose your trust. Making mocks strict, and understanding what they cannot prove, is outcome O5 and a core skill for any Python TDD practitioner.

## Prior knowledge check
1. What is the difference between a stub and a spy?
2. Which school always mocks objects with interesting behaviour?

<details><summary>Answers</summary>

1. A spy is a stub that also records calls so behaviour can be verified (A027).
2. The mockist school (A028).
</details>

## Core idea
`unittest.mock` is a library for testing in Python. It allows you to replace parts of your system under test with mock objects and make assertions about how they have been used (A029). Mock is based on the action then assertion pattern instead of the record then replay pattern used by many mocking frameworks (A030): you run the code first, then ask the mock what happened, for example with `assert_called_once_with`.

A mock can also behave. Setting `side_effect` lets a mock perform side effects, including raising an exception when it is called (A032). That is how you test error handling without a failing network.

The danger is leniency. Mocks are slippery: that is their strength and their weakness (A033). A plain `Mock()` accepts any attribute or call, so a misspelled method name silently "works" and the test passes for the wrong reason (A033).

The fix is a spec. A mock built with a spec raises AttributeError for attributes or methods the spec does not have (A031). Even better is the `autospec=True` option to `mock.patch`: it makes the mock strict with `spec=True` and recursively applies a spec to any new mock you get from it (A034).

Two practical traps. First, stacked `patch` decorators inject mocks in bottom-up order: the first decorator corresponds to the last argument, because the first decorator is the last one applied (A035). Second, patching a name where it is defined rather than where it is looked up has no effect, a point you meet often with `patch`.

Finally, remember the ceiling. Mock libraries at best make sure you are matching the function signature, so a passing mock-based test does not prove real behaviour (A039). Use strict mocks to check the conversation with your collaborator, and use other tests, such as fakes with contract tests in the next lesson, to check the collaborator itself.

## Worked example
Test-drive `notify(user_id, client)` that sends a message through a client. This example is illustrative.

Step 1: a lenient mock hides a bug (A033).

```python
from unittest.mock import Mock

def notify(user_id, client):
    client.send_mesage(user_id, "hello")   # typo: send_mesage

def test_notify_lenient():
    client = Mock()
    notify(1, client)
    client.send_mesage.assert_called_once_with(1, "hello")  # passes!
```

The test passes because a plain Mock accepts any attribute (A033).

Step 2: make it strict with a spec (A031).

```python
class Client:
    def send_message(self, user_id, text):
        ...

def test_notify_strict():
    client = Mock(spec=Client)
    notify(1, client)   # AttributeError: Mock object has no attribute 'send_mesage'
```

Step 3: use `autospec=True` when patching so the mock also checks call signatures (A034):

```python
from unittest.mock import patch

def test_notify_autospec():
    with patch("mymodule.Client", autospec=True) as MockClient:
        instance = MockClient.return_value
        notify(1, instance)
        instance.send_message.assert_called_once_with(1, "hello")
```

Step 4: raise an error to test handling (A032): `instance.send_message.side_effect = TimeoutError`.

Step 5: remember that even this test only proves the code calls a method with the right signature, not that the real service does what you expect (A039).

## Try it
1. One blank. Create a strict mock of `Client`: `client = Mock(____=Client)`.
2. Two blanks. Make a patch strict: `with patch("pkg.mod.func", ____=____):`.
3. Fresh problem. Two decorators: `@patch("m.a")` above `@patch("m.b")` on `def test_x(self, ___, ___):`. Which mock is which?

<details><summary>Solutions</summary>

1. `spec` (A031).
2. `autospec=True` (A034).
3. The first parameter is the mock for `m.b`, the second for `m.a`, because the first decorator corresponds to the last argument (A035).
</details>

## Common mistakes
- **"My mock test passed, so the code works."** It feels right because the bar is green. Mock libraries at best check signatures, so a passing mock test does not prove real behaviour (A039).
- **Using plain `Mock()` for everything.** Mocks are slippery: a misspelled attribute silently succeeds (A033).
- **Reading decorator arguments top to bottom.** Stacked patch decorators inject mocks bottom-up (A035).

## Retrieval practice
1. (Recall) What does `Mock(spec=Client)` do when you access `client.send_mesage`?
2. (Why) Why is `autospec=True` better than `spec` alone when patching?
3. (Apply) You must test that your code retries after a timeout from a client. How do you make the mock raise?

<details><summary>Answers</summary>

1. It raises AttributeError, because that attribute does not exist on the spec (A031).
2. It makes the mock strict and recursively applies a spec to any new mock obtained from it (A034).
3. Set `side_effect` on the method mock to raise the exception, for example `TimeoutError` (A032).
</details>

## Summary & links
- unittest.mock replaces parts of the system and lets you assert how they were used (A029), using action then assertion (A030).
- Plain mocks are slippery (A033); a spec makes them reject unknown attributes (A031); `autospec=True` makes patch strict recursively (A034).
- `side_effect` raises exceptions or performs effects (A032).
- Stacked patch decorators inject bottom-up (A035).
- Mocks at best check signatures, so passing does not prove real behaviour (A039).

**Atoms**: A029, A030, A031, A032, A033, A034, A035, A039 · ← [Previous](./L05-test-double-taxonomy-and-the-two-schools.md) · [Next](./L07-own-the-boundary-adapters-and-verified-fakes.md) →

Go deeper: [S002 unittest.mock](../../research/test-driven-development-in-python/01-sources/web/S002-unittest-mock-docs.md) · [S014 Batchelder](../../research/test-driven-development-in-python/01-sources/web/S014-batchelder-mock-strictness.md) · [S015 verified fakes](../../research/test-driven-development-in-python/01-sources/web/S015-verified-fakes.md)

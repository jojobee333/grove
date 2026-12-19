# Own the Boundary: Adapters and Verified Fakes

**Module**: M04 · Boundaries and Shared State · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O5 · **Atoms**: A036, A037, A038, A040, A041

## Why this matters
Applications call third-party libraries, and tests that mock those libraries directly are brittle and can lie. A boundary you own lets you test your logic quickly and honestly. This lesson supports outcome O5: implementing strict mocks, adapters and verified fakes.

## Prior knowledge check
1. What does `autospec=True` add to a patch?
2. Why does a passing mock test not prove real behaviour?

<details><summary>Answers</summary>

1. A strict, recursively specced mock (A034).
2. Mock libraries at best check that signatures match (A039).
</details>

## Core idea
A well-known rule is Don't Mock What You Don't Own. It means that whenever you employ mock objects, you should use them to substitute your own objects, not third-party ones (A036). If you mock `requests.get` directly, you are asserting your own guess about how a library you do not control behaves.

Hynek Schlawack adds a key point: there is a difference between owning an object and owning the API used to reach it (A037). You may not own `requests.Session`, but you can own a small `PaymentGateway` class that wraps it and offers exactly the methods your application needs. That wrapper is an adapter. Business code depends on the adapter; the adapter alone talks to the third-party library.

This does not make mocks illegal. Harry Percival notes that when you test code that calls a third-party API, the typical reaction is to reach for mocks, and as long as things stay simple it is pretty manageable (A040). The trouble appears as the number of patched call sites grows, each needing to be kept in sync by hand.

The next step is a fake that has been verified. Itamar Turner-Trauring's approach is to write an additional set of tests that run against both the real client and the fake client (A038). If both pass the same tests, you have evidence that the fake behaves like the real thing, and other tests can use the fake quickly. That is why it is called a verified fake.

Schlawack describes his own Python practice: use pretend for simple stubs and verified fakes for more complex scenarios (A041). Think of a spectrum: patch while simple, write an adapter and a fake as the dependency spreads.

## Worked example
We test-drive a currency converter that fetches rates over HTTP. This example is illustrative.

Step 1: define the adapter interface you own (A037):

```python
class RateSource:
    def rate(self, base, target):
        raise NotImplementedError

class HttpRateSource(RateSource):
    def __init__(self, session):
        self._session = session
    def rate(self, base, target):
        resp = self._session.get(f"https://rates.example/{base}/{target}")
        resp.raise_for_status()
        return float(resp.json()["rate"])
```

Step 2: business logic depends only on `RateSource`:

```python
def convert(amount, base, target, source):
    return round(amount * source.rate(base, target), 2)
```

Step 3: write a fake with a shortcut (A038):

```python
class FakeRateSource(RateSource):
    def __init__(self, rates):
        self._rates = rates
    def rate(self, base, target):
        return self._rates[(base, target)]
```

Step 4: a contract test run against both the fake and (in a slower job) the real source:

```python
import pytest

@pytest.fixture(params=["fake", "real"])
def source(request):
    if request.param == "fake":
        return FakeRateSource({("EUR", "USD"): 1.25})
    pytest.skip("real service only in the integration job")

def test_rate_is_positive_float(source):
    assert source.rate("EUR", "USD") > 0
```

Step 5: unit tests of `convert` use the fake and run in milliseconds, while the contract test keeps the fake honest.

## Try it
1. One blank. Your business function imports `requests`. Which pattern moves that import out? An ____.
2. Two blanks. A fake and the real client must both pass one shared set of ____ tests; this makes the fake ____.
3. Fresh problem. You use `boto3` to fetch an S3 object in three places. Sketch the adapter's method names and decide whether to patch, fake or both.

<details><summary>Solutions</summary>

1. Adapter (A037).
2. Contract; verified (A038).
3. A `BlobStore` with `read(key)`; unit tests use an in-memory fake; contract tests run against the fake and, in CI integration, the real thing. With only one call site, patching may still be manageable (A040, A041).
</details>

## Common mistakes
- **"Mocking the library directly is the same as mocking my code."** It feels the same because both are patches. You do not own a third-party object, so the test encodes a guess about its behaviour (A036).
- **"I own the API because I call it."** Owning an object is different from owning the API you use to reach it (A037).
- **"Fakes are always better than mocks."** Mocks are manageable while things stay simple (A040).

## Retrieval practice
1. (Recall) State the rule "Don't Mock What You Don't Own".
2. (Why) Why do verified fakes need tests that run against the real client too?
3. (Apply) Your code patches `requests.get` in 14 tests and the API response format changes. What refactoring reduces the pain?

<details><summary>Answers</summary>

1. Use mocks to substitute your own objects, not third-party ones (A036).
2. Otherwise the fake is just another guess; running the same tests against both shows it behaves like the real thing (A038).
3. Introduce an adapter you own, test against a fake of it, and update the single real adapter when the format changes (A037, A038).
</details>

## Summary & links
- Mock your own objects, not third-party ones (A036).
- Own the API you use by wrapping libraries in adapters (A037).
- Mocks are fine while things stay simple (A040).
- A verified fake passes the same tests as the real client (A038).
- Simple stubs and verified fakes cover most Python needs (A041).

**Atoms**: A036, A037, A038, A040, A041 · ← [Previous](./L06-mocks-that-tell-the-truth.md) · [Next](./L08-isolating-time-databases-and-async.md) →

Go deeper: [S013 Schlawack](../../research/test-driven-development-in-python/01-sources/web/S013-hynek-dont-mock-what-you-dont-own.md) · [S015 verified fakes](../../research/test-driven-development-in-python/01-sources/web/S015-verified-fakes.md) · [S016 Percival](../../research/test-driven-development-in-python/01-sources/web/S016-percival-external-api-tests.md)

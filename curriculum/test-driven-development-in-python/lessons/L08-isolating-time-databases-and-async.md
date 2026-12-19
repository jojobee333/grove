# Isolating Time, Databases and Async

**Module**: M04 · Boundaries and Shared State · **Type**: applied · **Estimated time**: 35 min
**Outcomes**: O6 · **Atoms**: A042, A043, A044, A045, A046, A047, A048, A049, A050

## Why this matters
Clocks, databases and event loops are shared state, and tests that touch them directly become order-dependent and flaky. The techniques here let you keep the red-green loop deterministic, which supports outcome O6.

## Prior knowledge check
1. Which fixture gives each test a temporary directory?
2. Why is an adapter useful for a third-party library?

<details><summary>Answers</summary>

1. `tmp_path` (A017).
2. It lets you own the API your code depends on (A037).
</details>

## Core idea
Time is global state. When you mock it, all concurrent threads or asynchronous functions are also affected (A042). That is why time libraries such as time-machine can make tests deterministic but also need care. Some code is not ready for time to move rapidly or backwards and may crash or produce unexpected results (A050). And freezing Python's clock does not change a database server's: if you call datetime functions on a database server, they will return the real time (A043). The most robust option is often to inject the clock as a parameter so the test supplies a fixed value.

Databases are shared state of another kind. In SQLAlchemy, a session context block commits at the end or rolls back if an exception is raised (A045). Rolling back cancels the transaction and also expunges all objects contained within the session's state (A044). In a test you can open a transaction, run the code under test, and roll back at teardown so every test starts clean. Note that this fixture is an inference from the documented rollback semantics rather than an official recipe.

For code you do not want to call at all, monkeypatch an API call or database connection you will not make for a test when you know what output to expect (A046).

Async tests add a loop. pytest-asyncio provides one asyncio event loop for each pytest collector (A047). By default, each test runs in the event loop provided by the function collector, meaning tests use the loop with the narrowest scope, which gives the highest level of isolation between tests (A048). In strict mode, pytest-asyncio only runs tests that have the asyncio marker and only evaluates async fixtures decorated with `@pytest_asyncio.fixture` (A049). Check the documentation of the version you use, because defaults can change.

## Worked example
We test-drive `is_expired(token, now)` and then an async fetch. This example is illustrative.

Step 1: inject the clock instead of patching it (A042).

```python
from datetime import datetime, timedelta

def is_expired(issued_at, now, ttl=timedelta(minutes=30)):
    return now - issued_at > ttl

def test_expires_after_ttl():
    issued = datetime(2026, 1, 1, 12, 0)
    assert is_expired(issued, now=issued + timedelta(minutes=31))
    assert not is_expired(issued, now=issued + timedelta(minutes=29))
```

No patching is needed, and no database clock is involved (A043).

Step 2: a transaction-per-test fixture sketch (A044, A045):

```python
import pytest

@pytest.fixture
def session(engine):
    connection = engine.connect()
    transaction = connection.begin()
    session = Session(bind=connection)
    yield session
    session.close()
    transaction.rollback()
    connection.close()
```

Step 3: an async test in strict mode (A047, A049):

```python
import pytest
import pytest_asyncio

@pytest_asyncio.fixture
async def client():
    return FakeClient()

@pytest.mark.asyncio
async def test_fetch_returns_payload(client):
    assert await fetch(client, "x") == "payload-x"
```

Step 4: each test runs in its own function-scoped loop by default (A048).

## Try it
1. One blank. A function uses `datetime.now()` inside. Make it testable by adding a ____ parameter.
2. Two blanks. In strict mode a coroutine fixture needs `@pytest_asyncio.____` and each coroutine test needs the ____ marker.
3. Fresh problem. A test freezes Python time but the SQL uses `NOW()`. Explain what goes wrong and propose a fix.

<details><summary>Solutions</summary>

1. `now` (or `clock`) (A042).
2. `fixture`; `asyncio` (A049).
3. The database returns the real time (A043). Pass the timestamp from Python as a query parameter or inject the clock.
</details>

## Common mistakes
- **"Freezing time makes everything deterministic."** The database clock still returns real time (A043).
- **"Time travel only affects my test."** Time is global state, so threads and async functions are affected too (A042).
- **"Jumping time backwards is harmless."** Code may crash or produce unexpected results (A050).

## Retrieval practice
1. (Recall) What does pytest-asyncio provide for each pytest collector?
2. (Why) Why does the default function-scoped loop give the best isolation?
3. (Apply) You need a clean database state for each test. Which SQLAlchemy behaviour lets you discard changes at teardown?

<details><summary>Answers</summary>

1. One asyncio event loop (A047).
2. It is the narrowest scope, so tests do not share a loop (A048).
3. Rolling back the transaction cancels it and expunges the session's objects (A044).
</details>

## Summary & links
- Time is global state; inject clocks and respect concurrency (A042, A043, A050).
- Session rollback discards test changes (A044, A045); monkeypatch avoids unwanted calls (A046).
- pytest-asyncio gives one loop per collector (A047), function scope by default (A048), strict mode needs explicit markers (A049).

**Atoms**: A042, A043, A044, A045, A046, A047, A048, A049, A050 · ← [Previous](./L07-own-the-boundary-adapters-and-verified-fakes.md) · [Next](./L09-legacy-code-and-characterization-tests.md) →

Go deeper: [S019 time-machine](../../research/test-driven-development-in-python/01-sources/web/S019-time-machine.md) · [S018 SQLAlchemy](../../research/test-driven-development-in-python/01-sources/web/S018-sqlalchemy-test-transactions.md) · [S017 pytest-asyncio](../../research/test-driven-development-in-python/01-sources/web/S017-pytest-asyncio-concepts.md)

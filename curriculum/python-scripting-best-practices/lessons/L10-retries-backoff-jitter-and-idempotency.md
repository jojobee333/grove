# Retries, Backoff, Jitter and Idempotency

**Module**: M05 · Failing Safely · **Type**: applied · **Estimated time**: 35 min
**Outcomes**: O5, O9 · **Atoms**: A108, A109, A110, A111, A112, A113, A114, A115, A116, A117, A118, A119, A120, A121, A122

## Why this matters
A retry is the most tempting fix for a flaky call, and the easiest way to turn a small outage into a big one. Done well it hides transient faults. Done badly it doubles load on a struggling service and repeats side effects. This lesson continues outcome O5 and begins the trade-off thinking of outcome O9.

## Prior knowledge check
1. What does a timeout protect you from?
2. Which exception does a subprocess timeout raise?

<details><summary>Answers</summary>

1. Waiting indefinitely on a call that never completes (A103).
2. `TimeoutExpired` (A107).
</details>

## Core idea
Retries let clients survive random partial failures and short-lived transient failures by sending the same request again (A108). Retrying immediately and repeatedly is not enough. **Backoff** increases the time between retries, which keeps load on the backend even (A109). **Jitter** adds a random delay before a request or retry so arrivals spread out instead of forming bursts (A110). If errors are caused by load, retries are ineffective when all clients retry at the same time (A111).

The Amazon simulation makes the point sharply. Capped exponential backoff multiplies the delay after each attempt up to a maximum (A114), yet on its own it reduces client work only slightly, because clients still retry in synchronized rounds (A112). Adding randomness is what makes the contention case work well (A113).

In Python, tenacity expresses these rules declaratively. `stop_after_attempt(7)` limits attempts (A115), and `wait_exponential(multiplier=1, min=4, max=10)` gives exponentially growing waits within bounds (A116). But tenacity retries on any exception by default, so you must narrow it to the expected transient errors (A117). A retry that catches `ValueError` from your own bug will just repeat the bug.

Retrying is only safe if repeating the work is safe. A timeout does not prove a request had no side effects, because the work may have finished before the response was lost (A118). That is **idempotency**: running a step twice has the same effect as once. You build it in with deterministic output (for example `sort_keys=True` makes the same data produce the same JSON every run (A119)), upserts instead of inserts, and write-then-replace files.

For scripts that run on a schedule, idempotency also means overlap protection. A `flock` lock is released when the holding file descriptor closes, including when the process exits (A120), and `flock -E` sets the exit status used when `-n` finds a conflicting lock or `-w` times out (A121). A systemd timer never starts a second instance of a service that is already active (A122).

## Worked example
A bounded, jittered retry written by hand:

```python
import random
import time

def retry(func, attempts=5, base=0.5, cap=8.0, retry_on=(TimeoutError, ConnectionError)):
    for attempt in range(1, attempts + 1):
        try:
            return func()
        except retry_on:
            if attempt == attempts:
                raise
            delay = min(cap, base * 2 ** (attempt - 1))
            time.sleep(random.uniform(0, delay))   # full jitter
```

`attempts` is the stop condition (A115). The delay doubles each time up to `cap` (A114, A116). `random.uniform(0, delay)` is jitter, spreading retries so clients do not hit the server together (A110, A113). `retry_on` names the transient errors only, avoiding tenacity's retry-everything default (A117). The final failure is re-raised, so the caller still sees an error.

Use it only on idempotent work. `retry(lambda: client.get(url))` is safe. `retry(lambda: client.create_invoice(data))` could create two invoices if a timeout hid a success (A118), so pass an idempotency key or check before creating. The same thinking applies to scheduled scripts: `flock -n -E 75 /tmp/job.lock python job.py` exits immediately with status 75 if another run holds the lock (A121), and the lock vanishes automatically when that run exits (A120).

## Try it
1. One blank. ____ increases the time between retries to keep load even (A109).
2. Two blanks. Backoff alone helps only slightly because clients still retry in ____ rounds; ____ spreads them (A112, A113).
3. Fresh problem. A script retries "create user" on timeout and sometimes makes duplicates. Why, and what do you change?

<details><summary>Solutions</summary>

1. Backoff.
2. Synchronized; jitter.
3. A timeout does not prove no side effects (A118). Make the operation idempotent, for example with an idempotency key or an existence check, before retrying.
</details>

## Common mistakes
- **Retrying forever.** Always add a stop condition (A115, A117).
- **Retrying every exception.** Narrow to transient errors (A117).
- **Backoff without jitter.** Clients stay synchronized (A112, A113).
- **Retrying non-idempotent calls.** Repeated side effects follow a lost response (A118).
- **Retrying under overload.** If errors come from load, simultaneous retries make it worse (A111).

## Retrieval practice
1. (Recall) What does jitter add to a retry delay?
2. (Why) Why is a timeout not proof of failure?
3. (Apply) Which settings would you give a retry for a flaky GET request?

<details><summary>Answers</summary>

1. A random amount of time (A110).
2. The work may have completed before the response was lost (A118).
3. A small capped attempt count, exponential waits with jitter, and only transient exception types (A115, A116, A117, A113).
</details>

## Summary & links
- Retries need backoff, jitter and a stop (A108–A117).
- Only retry idempotent operations (A118, A119); locks and timers prevent overlap (A120–A122).
- The numbers are illustrative; tune to the service.

**Atoms**: A108–A122 · ← [Previous](./L09-error-handling-and-timeouts.md) · [Next](./L11-running-subprocesses-safely.md) →

Go deeper: [S019 AWS retries](../../research/python-scripting-best-practices/01-sources/web/S019-aws-timeouts-retries-backoff.md) · [S020 backoff and jitter](../../research/python-scripting-best-practices/01-sources/web/S020-aws-exponential-backoff-jitter.md) · [S023 tenacity](../../research/python-scripting-best-practices/01-sources/web/S023-tenacity-docs.md)

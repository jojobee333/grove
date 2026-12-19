# Error Handling and Timeouts

**Module**: M05 · Failing Safely · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O5 · **Atoms**: A098, A099, A100, A101, A102, A103, A104, A105, A106, A107

## Why this matters
Scripts spend most of their lives talking to things that can fail: servers, disks, other programs. Two habits separate a fragile script from a dependable one: bounding every wait with a timeout, and handling errors deliberately instead of swallowing them. This starts outcome O5.

## Prior knowledge check
1. What exit status should a failed script return?
2. Which stream do error messages go to?

<details><summary>Answers</summary>

1. A non-zero status (A065).
2. stderr (A064).
</details>

## Core idea
When an exception other than `SystemExit` is raised and not caught, the interpreter calls `sys.excepthook` with the class, instance and traceback (A098). The default hook prints the traceback and exception to `sys.stderr` (A099). That behaviour is a safety net, not a design. Catch the exceptions you can handle, let the rest surface, and turn failures into clear messages and non-zero exit codes at the edge in `main()`.

Libraries give you ways to turn a bad outcome into an exception. With `subprocess.run(..., check=True)`, a non-zero child exit status raises `CalledProcessError`, which carries the `returncode` (A100). With `requests`, `Response.raise_for_status()` raises for a 4XX client error or 5XX server error (A101). Even a successful-looking response can be unusable: a 204 No Content response or invalid JSON makes `r.json()` raise `JSONDecodeError` (A102).

Every wait needs a bound. A timeout should cover both the connection and the request time (A103). Pick it deliberately: too high wastes resources while waiting, and too low causes extra traffic because requests are retried (A104). Know the limits of the mechanism too. The requests timeout limits how long the server may stay silent, not the whole download (A106), and some timeout mechanisms do not cover every phase of a remote call, such as DNS lookup or the TLS handshake (A105). For child processes, a `timeout` in seconds kills the child on expiry and raises `TimeoutExpired` (A107).

The rule: catch narrowly, name the failure, and always set a timeout.

## Worked example
A function that downloads JSON and a `main()` that turns failures into exit codes:

```python
import logging
import sys
import requests

log = logging.getLogger(__name__)

def fetch(url: str) -> dict:
    resp = requests.get(url, timeout=(3.05, 10))   # connect, read
    resp.raise_for_status()
    return resp.json()

def main() -> int:
    try:
        data = fetch("https://api.example.com/items")
    except requests.Timeout:
        log.error("timed out talking to the API")
        return 75
    except requests.HTTPError as exc:
        log.error("API returned an error: %s", exc)
        return 69
    except ValueError:
        log.error("API returned invalid JSON")
        return 65
    print(len(data))
    return 0
```

`timeout=(3.05, 10)` bounds the connection and the wait for data (A103). `raise_for_status()` converts 4XX and 5XX into an exception (A101), and `r.json()` raising a `JSONDecodeError` is caught as a `ValueError` (A102). Each case logs to stderr and returns a distinct status. A bare `except Exception:` would have hidden which case occurred. The read timeout still does not limit the total download time (A106). For a local command, `subprocess.run(cmd, check=True, timeout=30)` raises `CalledProcessError` on failure (A100) and `TimeoutExpired` when it hangs (A107).

## Try it
1. One blank. `check=True` makes `subprocess.run` raise ____ on a non-zero exit (A100).
2. Two blanks. A requests timeout limits how long the ____ may stay silent, not the whole ____ (A106).
3. Fresh problem. A script hangs forever calling an API that never replies. What two lines would you add?

<details><summary>Solutions</summary>

1. `CalledProcessError`.
2. Server; download.
3. A `timeout=` argument on the call (A103, A106) and a handler for the timeout exception that logs and returns a non-zero status.
</details>

## Common mistakes
- **No timeout on network calls.** The call can wait indefinitely (A103).
- **Setting the timeout without thinking.** Too high wastes time and too low causes retries (A104).
- **Assuming a timeout covers DNS and TLS.** Some mechanisms do not (A105).
- **Catching `Exception` and continuing.** The real failure disappears; see A098 and A099 for what the default does.
- **Ignoring status codes.** Call `raise_for_status()` (A101).

## Retrieval practice
1. (Recall) What exception does a subprocess timeout raise?
2. (Why) Why is a timeout that is too low harmful?
3. (Apply) Which three exceptions would you catch around an HTTP JSON call?

<details><summary>Answers</summary>

1. `TimeoutExpired` (A107).
2. It causes extra traffic and latency because requests are retried (A104).
3. A timeout exception, an HTTP error from `raise_for_status()`, and a JSON decode error (A101, A102, A106).
</details>

## Summary & links
- Uncaught exceptions go to `excepthook` and stderr (A098, A099); catch deliberately and map to exit codes.
- Convert bad results to exceptions with `check=True` and `raise_for_status()` (A100–A102).
- Bound every wait, knowing the limits of each timeout (A103–A107).

**Atoms**: A098–A107 · ← [Previous](./L08-logging-for-scripts.md) · [Next](./L10-retries-backoff-jitter-and-idempotency.md) →

Go deeper: [S019 AWS timeouts and retries](../../research/python-scripting-best-practices/01-sources/web/S019-aws-timeouts-retries-backoff.md) · [S024 requests](../../research/python-scripting-best-practices/01-sources/web/S024-requests-quickstart.md) · [S013 sys.exit](../../research/python-scripting-best-practices/01-sources/web/S013-sys-exit.md)

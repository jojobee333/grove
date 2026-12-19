# Logging for Scripts

**Module**: M04 · Configuration, Secrets and Logging · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O4 · **Atoms**: A090, A091, A092, A093, A094, A095, A096, A097

## Why this matters
When an unattended script fails at 3 a.m., the log is all you have. `print` statements cannot be filtered, redirected or silenced by level, and they mix with real output. The `logging` module gives you levels and destinations. This finishes outcome O4.

## Prior knowledge check
1. Which stream carries diagnostics?
2. Why should a secret never be written to a log?

<details><summary>Answers</summary>

1. stderr (A064).
2. Logs are copied, shipped and read by many people, so the secret would leak (A085).
</details>

## Core idea
Use the right tool for the right message. For ordinary console output of a command-line script, `print()` is the best tool (A090). To report events during normal operation, use `logger.info()` or `logger.debug()` (A091). The levels, in increasing severity, are DEBUG, INFO, WARNING, ERROR and CRITICAL (A092).

The default threshold is WARNING, so `logging.warning('Watch out!')` prints `WARNING:root:Watch out!` while `logging.info('I told you so')` prints nothing (A093). That surprises people who expect info messages to appear. Raise verbosity with a flag that sets the level.

Create a logger per module with `logging.getLogger(__name__)`. That builds a hierarchy you can configure in one place (A094). Handlers decide where records go. One logger can feed a file handler that records DEBUG messages and a console handler that shows only ERROR and above (A095), each with its own formatter. Adding a handler changes where log records go but not the code that emits them (A096), and changing the logger or handler level to DEBUG is the only change needed to get more detail while diagnosing (A097).

For scripts, the pattern is: `print` the result, log everything else, configure once in `main()`, and map `-v` flags to levels.

## Worked example
A script with `-v` and an optional log file:

```python
import argparse
import logging
import sys

log = logging.getLogger(__name__)

def setup_logging(verbose: bool, logfile: str | None) -> None:
    root = logging.getLogger()
    root.setLevel(logging.DEBUG)
    console = logging.StreamHandler(sys.stderr)
    console.setLevel(logging.DEBUG if verbose else logging.WARNING)
    root.addHandler(console)
    if logfile:
        fh = logging.FileHandler(logfile, encoding="utf-8")
        fh.setLevel(logging.DEBUG)
        fh.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s %(message)s"))
        root.addHandler(fh)

def main(argv=None) -> int:
    p = argparse.ArgumentParser()
    p.add_argument("-v", "--verbose", action="store_true")
    p.add_argument("--log-file")
    args = p.parse_args(argv)
    setup_logging(args.verbose, args.log_file)
    log.info("starting")
    print("result: 42")
    return 0
```

`print` carries the result to stdout (A090). `log.info("starting")` appears only with `-v` on the console but always in the file (A091, A095). The module logger uses `__name__` (A094). Because handlers carry their own levels, the emitting code never changes when a handler is added (A096). Without `-v` the console threshold is WARNING, matching the default behaviour (A093).

## Try it
1. One blank. The five levels from least to most severe are DEBUG, INFO, WARNING, ERROR and ____ (A092).
2. Two blanks. By default `logging.info()` prints ____ because the threshold is ____ (A093).
3. Fresh problem. You need verbose detail in a file but quiet console output. How do you configure handlers?

<details><summary>Solutions</summary>

1. CRITICAL.
2. Nothing; WARNING.
3. Set the logger to DEBUG, a file handler at DEBUG and a console handler at ERROR or WARNING (A095, A097).
</details>

## Common mistakes
- **Using `print` for diagnostics.** You cannot filter or redirect it by level (A090, A091).
- **Expecting INFO to show by default.** The default threshold is WARNING (A093).
- **Using the root logger everywhere.** Per-module loggers give you a configurable hierarchy (A094).
- **Rewriting log calls to add a destination.** Add a handler instead (A096).
- **Configuring logging inside library modules.** Configure once in `main()`.

## Retrieval practice
1. (Recall) What does `getLogger(__name__)` give you?
2. (Why) Why can a script log DEBUG to a file and WARNING to the console?
3. (Apply) Map `-v` and `-vv` to log levels.

<details><summary>Answers</summary>

1. A per-module logger in a hierarchy configurable in one place (A094).
2. Handlers have their own levels independent of the code that logs (A095, A096).
3. No flag: WARNING; `-v`: INFO; `-vv`: DEBUG, by setting the handler level (A092, A097).
</details>

## Summary & links
- `print` for output (A090), loggers for events (A091), five ordered levels (A092), default WARNING (A093).
- Per-module loggers and separate handlers (A094–A096).
- Change levels, not call sites, to get detail (A097).

**Atoms**: A090–A097 · ← [Previous](./L07-configuration-and-secrets.md) · [Next](./L09-error-handling-and-timeouts.md) →

Go deeper: [S009 Logging HOWTO](../../research/python-scripting-best-practices/01-sources/web/S009-logging-howto.md) · [S010 Logging cookbook](../../research/python-scripting-best-practices/01-sources/web/S010-logging-cookbook.md)

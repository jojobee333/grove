# Output Streams, Exit Codes and Typer

**Module**: M03 · The Command-Line Interface · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O3 · **Atoms**: A058, A059, A060, A061, A062, A063, A064, A065, A066, A067, A068, A069, A070, A071, A072, A073, A074

## Why this matters
A script rarely runs alone. Cron, CI and other programs read its output and its exit status to decide what to do next. Mixed-up streams and always-zero exits make failures invisible. This lesson finishes outcome O3 and introduces Typer as the type-hint alternative to argparse.

## Prior knowledge check
1. What does argparse do when an argument has the wrong type?
2. What value does `main()` return on success?

<details><summary>Answers</summary>

1. It prints usage to stderr and exits with status 2 (A057).
2. `0` (A068).
</details>

## Core idea
Programs have two output streams. Machine-readable output belongs on stdout, because that is where piping sends output by default (A064). Diagnostics, progress and errors belong on stderr, so they do not corrupt a pipeline.

The exit code is the program's verdict. Exit codes tell calling scripts whether a program succeeded, so they must be reported correctly (A065). Non-zero codes should be mapped to the most important failure modes (A066). Shells and schedulers read the status to decide whether a step succeeded (A070).

In Python, `sys.exit()` works by raising a `SystemExit` exception, not by killing the process outright (A067). The default status is zero (A068). Passing a non-integer such as a string prints it to stderr and exits with code 1 (A069). The `os` module defines conventional names: `os.EX_USAGE` for incorrect use (A071) and `os.EX_DATAERR` for incorrect input data (A072). These codes are only a convention a script may adopt, and Python does not require them (A073).

**Typer** is the other way to build a CLI. It provides automatic help and shell completion for programs written with type hints (A058). A missing required argument gives a usage error rather than a traceback (A059). Raising `typer.Exit()` stops execution without signalling an error (A060), and a non-zero `code` signals failure to the calling shell (A061). argparse is the standard-library alternative with no extra dependency (A062), and the Command Line Interface Guidelines list argparse, Click and Typer as the main Python options (A063). Typer's trade is a dependency for less boilerplate; argparse's trade is more code for none.

One small logging note belongs here: module-level `logging` functions use the root logger and call `basicConfig()` first if it has not been called (A074), which is why a stray `logging.info` can change global output setup.

## Worked example
A checker that reads a file of numbers and reports a summary:

```python
import sys
from pathlib import Path

EX_OK, EX_USAGE, EX_DATAERR = 0, 64, 65

def main(argv=None) -> int:
    args = sys.argv[1:] if argv is None else argv
    if len(args) != 1:
        print("usage: summarize FILE", file=sys.stderr)
        return EX_USAGE
    try:
        values = [float(x) for x in Path(args[0]).read_text().split()]
    except ValueError as exc:
        print(f"bad data: {exc}", file=sys.stderr)
        return EX_DATAERR
    print(sum(values) / len(values))
    return EX_OK

if __name__ == "__main__":
    sys.exit(main())
```

The average goes to stdout, so `summarize data.txt | tee out.txt` captures only the result (A064). Problems go to stderr and map to distinct codes (A066). The numbers 64 and 65 match `os.EX_USAGE` and `os.EX_DATAERR` on Unix (A071, A072), though the convention is optional (A073). A scheduler reading status `65` knows the data was wrong, not that the script crashed (A070).

In Typer the same function would be `def main(path: Path)` run through `typer.run(main)`, and a failure would be `raise typer.Exit(code=65)` (A061).

## Try it
1. One blank. Results go to ____ and diagnostics go to stderr (A064).
2. Two blanks. `sys.exit("failed")` prints the text to stderr and exits with code ____ (A069).
3. Fresh problem. Your cron job always shows success even when the script fails. What is the likely cause?

<details><summary>Answers</summary>

1. stdout.
2. 1.
3. The script returns or exits with `0` after catching an error. Return non-zero so the scheduler sees the failure (A065, A070).
</details>

## Common mistakes
- **Printing errors to stdout.** They end up in piped data (A064).
- **Exiting 0 after catching an exception.** Callers read the status (A065, A070).
- **Treating `os.EX_*` as required.** They are a convention (A073).
- **Assuming `sys.exit` skips cleanup.** It raises `SystemExit`, so `finally` blocks run (A067).
- **Choosing Typer or argparse by habit.** Weigh the dependency against the boilerplate (A062, A063).

## Retrieval practice
1. (Recall) What exception does `sys.exit()` raise?
2. (Why) Why should diagnostics not go to stdout?
3. (Apply) Which exit status and stream would you use for a missing input file?

<details><summary>Answers</summary>

1. `SystemExit` (A067).
2. Stdout may be piped as data, and diagnostics would corrupt it (A064).
3. A non-zero status such as `os.EX_NOINPUT` or 1, and a message on stderr (A066, A073).
</details>

## Summary & links
- Results to stdout, diagnostics to stderr (A064); exit codes report success or failure (A065, A066, A070).
- `sys.exit` raises `SystemExit` (A067) with defaults of zero and 1 (A068, A069); `os.EX_*` is optional (A071–A073).
- Typer is the type-hint option with a dependency (A058–A061); argparse needs none (A062, A063).

**Atoms**: A058–A074 · ← [Previous](./L05-designing-a-command-line-with-argparse.md) · [Next](./L07-configuration-and-secrets.md) →

Go deeper: [S037 CLI Guidelines](../../research/python-scripting-best-practices/01-sources/web/S037-clig-dev.md) · [S013 sys.exit](../../research/python-scripting-best-practices/01-sources/web/S013-sys-exit.md) · [S012 Typer](../../research/python-scripting-best-practices/01-sources/web/S012-typer-docs.md)

# Designing a Command Line with argparse

**Module**: M03 · The Command-Line Interface · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O3 · **Atoms**: A048, A049, A050, A051, A052, A053, A054, A055, A056, A057

## Why this matters
The command line is your script's user interface. Hand-rolled `sys.argv` parsing breaks on the first unexpected input. A parser gives you validation, usage errors and `--help` for free. This starts outcome O3.

## Prior knowledge check
1. Why should `main()` accept an optional list of arguments?
2. What do you return from `main()` to signal success?

<details><summary>Answers</summary>

1. So a test or another caller can pass arguments without touching `sys.argv` (L01).
2. `0`, which `sys.exit(main())` turns into the exit status (A005).
</details>

## Core idea
Command-line support in argparse is built around an `ArgumentParser`, created with arguments such as `prog`, `description` and `epilog` (A048). Its defaults include `add_help=True`, `allow_abbrev=True` and `exit_on_error=True` (A054), which is why `-h` works with no extra code and why a unique prefix such as `--verb` can match `--verbose` unless you turn abbreviations off.

Arguments come in two kinds. A positional argument is required and identified by its position; an optional argument is introduced by a flag (A055). A flag that is just on or off is `add_argument('-v', '--verbose', action='store_true')` (A049). `nargs='?'` takes zero or one value, `'*'` zero or more and `'+'` one or more (A052). Subcommands such as `tool fetch` and `tool report` are added with `add_subparsers`, each with its own parser (A053).

Validation is the main benefit. `type=int` converts the argument and rejects text that is not an integer before the program runs (A050, A057). Without it, a positional argument arrives as a string and arithmetic on it fails later, deeper in your code (A056). `choices=[...]` restricts allowed values and the error message lists the permitted choices (A051). When parsing fails, argparse prints usage to stderr and exits with status 2, so the failure cannot be mistaken for a result.

Design rule: let the parser reject bad input at the edge so the rest of the script can trust its inputs.

## Worked example
A small file-size reporter:

```python
import argparse
from pathlib import Path

def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="sizes", description="Report file sizes.")
    p.add_argument("directory", type=Path, help="folder to scan")
    p.add_argument("--min-bytes", type=int, default=0, help="skip smaller files")
    p.add_argument("--unit", choices=["b", "kb", "mb"], default="kb")
    p.add_argument("-v", "--verbose", action="store_true")
    return p

def main(argv=None) -> int:
    args = build_parser().parse_args(argv)
    ...
    return 0
```

`directory` is positional and required (A055). `--min-bytes` uses `type=int`, so `--min-bytes abc` is rejected before any scanning happens (A050, A057). `--unit` uses `choices`, so `--unit tb` prints an error that lists `b, kb, mb` (A051). `-v` is a boolean flag (A049). `build_parser()` is separate from `main` so tests can call it directly. Running `sizes -h` works with no extra code (A054). Passing `--min-bytes abc` writes a usage error to stderr and exits with status 2.

If you later add `sizes scan` and `sizes summary` as subcommands, you would use `add_subparsers` (A053).

## Try it
1. One blank. `type=int` makes argparse ____ non-integer text (A050).
2. Two blanks. `nargs='?'` takes ____ or ____ values (A052).
3. Fresh problem. A script takes `--retries` and does `range(args.retries)`, but users report a `TypeError`. What is missing and where does the failure belong?

<details><summary>Solutions</summary>

1. Reject.
2. Zero; one.
3. `type=int` is missing, so the value is a string (A056). The failure belongs at parse time, with a usage error (A057).
</details>

## Common mistakes
- **Skipping `type=`.** Values stay strings and fail later (A056).
- **Skipping `help=`.** Users see the option but nothing explains it (L14).
- **Leaving `allow_abbrev` on for destructive commands.** A prefix may match an option the user did not intend (A054).
- **Building the parser at module top level.** Put it in a function so importing does not parse (A054, L01).
- **Calling `sys.exit` inside validators.** Let argparse produce the usage error (A057).

## Retrieval practice
1. (Recall) Which argparse option restricts an argument to fixed values?
2. (Why) Why is `type=int` better than converting later in the code?
3. (Apply) Design the arguments for `backup SRC DEST --keep N --dry-run`.

<details><summary>Answers</summary>

1. `choices=[...]` (A051).
2. Illegal input is rejected before the program does any work (A057).
3. Positional `src` and `dest`, `--keep` with `type=int`, and `--dry-run` with `action='store_true'` (A049, A050, A055).
</details>

## Summary & links
- An `ArgumentParser` is configured with name, description and epilog (A048); defaults include help and abbreviations (A054).
- Positionals, flags, `nargs` and subcommands cover most interfaces (A049, A052, A053, A055).
- `type` and `choices` reject bad input at the edge (A050, A051, A056, A057).

**Atoms**: A048–A057 · ← [Previous](./L04-pyproject-uv-and-lock-files.md) · [Next](./L06-output-streams-exit-codes-and-typer.md) →

Go deeper: [S007 argparse reference](../../research/python-scripting-best-practices/01-sources/web/S007-argparse-reference.md) · [S008 argparse HOWTO](../../research/python-scripting-best-practices/01-sources/web/S008-argparse-howto.md)

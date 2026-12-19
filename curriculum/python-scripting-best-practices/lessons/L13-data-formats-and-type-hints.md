# Data Formats and Type Hints

**Module**: M06 · Files and Data · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O7 · **Atoms**: A141, A142, A143, A144, A145, A146, A147, A148, A149, A150, A151

## Why this matters
Most scripts read CSV or JSON, transform it and write it back. Small details such as newline handling or NaN cause silent corruption. Type hints document intent and let a checker catch mistakes before the script runs. This completes outcome O7.

## Prior knowledge check
1. How do you write a file atomically?
2. Which exception does bad TOML raise?

<details><summary>Answers</summary>

1. Temp file in the same directory, then rename over the target (A137).
2. `TOMLDecodeError`, a `ValueError` subclass (A082).
</details>

## Core idea
Open CSV files with `newline=""` so the csv module handles embedded newlines itself (A141). Its quoting rules let fields that contain delimiters or quotes round-trip correctly (A142). For JSON, `json.dump` writes to a file object while `json.dumps` returns a string (A143). By default JSON output can contain `NaN` and `Infinity`, which are not valid JSON (A144). Tuples are written as lists, so a round trip does not preserve them (A145). Invalid input raises `JSONDecodeError`, a subclass of `ValueError` (A146).

Type hints for scripts: use lowercase built-in generics such as `list[str]` and `dict[str, int]` (A147), and `Callable[[int, float], float]` for function parameters (A148). Checkers narrow types: an `assert x is not None` removes `None` from the type (A149). Remember that mypy skips the bodies of unannotated functions by default, so a function with no annotations is not checked (A150). Typer goes further and builds a command-line interface from a type-hinted function (A151).

## Worked example
```python
import csv
import json
from collections.abc import Callable
from pathlib import Path

def load_rows(path: Path) -> list[dict[str, str]]:
    with path.open(newline="", encoding="utf-8") as fh:   # A141
        return list(csv.DictReader(fh))

def transform(rows: list[dict[str, str]], key: Callable[[dict[str, str]], float]) -> list[float]:
    return [key(r) for r in rows]

def dump(values: list[float], path: Path) -> None:
    with path.open("w", encoding="utf-8") as fh:
        json.dump(values, fh, allow_nan=False)           # A143, A144
```

`newline=""` lets csv handle quoted newlines (A141, A142). `Callable[[dict[str, str]], float]` types the function argument (A148) and the built-in generics need no `typing` import (A147). `allow_nan=False` rejects NaN so the output is valid JSON (A144). All three functions are annotated, so mypy checks their bodies (A150).

## Try it
1. One blank. Open CSV files with `newline=____` (A141).
2. Two blanks. `json.____` returns a string and `json.____` writes to a file (A143).
3. Fresh problem. After `json.loads(json.dumps((1, 2)))` what type do you get?

<details><summary>Solutions</summary>

1. `""`.
2. `dumps`; `dump`.
3. A list `[1, 2]` (A145).
</details>

## Common mistakes
- **Opening CSV without `newline=""`.** Embedded newlines break (A141).
- **Assuming JSON preserves tuples.** They become lists (A145).
- **Letting NaN into JSON.** Not valid JSON (A144).
- **Leaving functions unannotated.** mypy skips their bodies (A150).
- **Using `Optional` without narrowing.** Add a check or assert (A149).

## Retrieval practice
1. (Recall) What does `Callable[[int, float], float]` describe?
2. (Why) Why does annotating a function matter to mypy?
3. (Apply) Which exception covers bad JSON input?

<details><summary>Answers</summary>

1. A function taking an int and a float and returning a float (A148).
2. Unannotated bodies are skipped by default (A150).
3. `JSONDecodeError`, a `ValueError` (A146).
</details>

## Summary & links
- CSV needs `newline=""` (A141, A142); JSON has traps (A143–A146).
- Annotate scripts with built-in generics and Callable (A147–A150); Typer uses hints (A151).

**Atoms**: A141–A151 · ← [Previous](./L12-paths-and-atomic-file-writes.md) · [Next](./L14-packaging-a-script-as-a-tool.md) →

Go deeper: [S025 csv](../../research/python-scripting-best-practices/01-sources/web/S025-csv-docs.md) · [S026 json](../../research/python-scripting-best-practices/01-sources/web/S026-json-docs.md) · [S036 mypy](../../research/python-scripting-best-practices/01-sources/web/S036-mypy-cheat-sheet.md)

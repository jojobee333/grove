# Paths and Atomic File Writes

**Module**: M06 · Files and Data · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O7 · **Atoms**: A132, A133, A134, A135, A136, A137, A138, A139, A140

## Why this matters
Scripts live on the filesystem. String-built paths break across operating systems, and a crash halfway through writing a file can leave it corrupt. `pathlib` and atomic replacement solve both. This starts outcome O7.

## Prior knowledge check
1. Why should a script pass subprocess arguments as a list?
2. What does idempotent mean?

<details><summary>Answers</summary>

1. So values cannot be split or start new commands (A123).
2. Running twice has the same effect as once (A118).
</details>

## Core idea
`pathlib` offers pure paths, which only do computation without touching the filesystem, and concrete paths, which also do I/O (A132). The `/` operator joins path segments, so `Path("data") / "in" / "a.csv"` works on any platform (A133). `Path.glob("**/*.py")` finds files recursively (A134), and `resolve()` makes a path absolute and follows symlinks (A135). A `PureWindowsPath` can be instantiated on Unix, but a concrete `WindowsPath` cannot (A136).

For writes, the danger is a partial file. On POSIX, a rename that replaces a file is atomic, so readers see either the old file or the new one (A137). The pattern: write to a temporary file in the same directory, then rename it over the target. The `tempfile.NamedTemporaryFile` has a visible name in the filesystem (A138). To reopen it by name while it is open, you need `delete=False` or, on newer Pythons, `delete_on_close=False` (A139). The tempfile interfaces are context managers, so cleanup is automatic on error (A140).

## Worked example
```python
import json
import os
import tempfile
from pathlib import Path

def write_json_atomic(target: Path, data: dict) -> None:
    target = target.resolve()
    with tempfile.NamedTemporaryFile(
        "w", dir=target.parent, delete=False, encoding="utf-8"
    ) as tmp:
        json.dump(data, tmp, sort_keys=True)
        tmp_name = tmp.name
    os.replace(tmp_name, target)
```

`resolve()` gives an absolute path (A135) so the temp file lands in the same directory, which keeps the rename on one filesystem. `delete=False` lets us rename the file after closing it (A139). The `with` block closes it reliably (A140). `os.replace` swaps it in atomically (A137). A crash before that line leaves the old file intact. To find inputs, `Path("in").glob("**/*.json")` (A134) with `/` joins (A133).

## Try it
1. One blank. `Path("a") ____ "b"` joins segments (A133).
2. Two blanks. A ____ path does I/O; a ____ path only computes (A132).
3. Fresh problem. Your script crashes mid-write and leaves a truncated report. What fix?

<details><summary>Solutions</summary>

1. `/`.
2. Concrete; pure.
3. Write to a temp file in the same directory, then rename over the target (A137, A138).
</details>

## Common mistakes
- **Joining paths with string concatenation.** Use `/` (A133).
- **Instantiating `WindowsPath` on Unix.** Use a pure path (A136).
- **Writing straight to the target.** A crash leaves a partial file (A137).
- **Temp file in another filesystem.** The rename may not be atomic.
- **Reopening a temp file without `delete=False`.** It may fail (A139).

## Retrieval practice
1. (Recall) What does `resolve()` do?
2. (Why) Why does rename give atomic replacement?
3. (Apply) How do you find every `.py` file under a folder?

<details><summary>Answers</summary>

1. Makes the path absolute and resolves symlinks (A135).
2. POSIX rename is atomic, so readers never see partial content (A137).
3. `Path(folder).glob("**/*.py")` (A134).
</details>

## Summary & links
- Use `pathlib` for portable paths (A132–A136).
- Replace files atomically via a temp file (A137–A140).

**Atoms**: A132–A140 · ← [Previous](./L11-running-subprocesses-safely.md) · [Next](./L13-data-formats-and-type-hints.md) →

Go deeper: [S018 pathlib](../../research/python-scripting-best-practices/01-sources/web/S018-pathlib-docs.md) · [S022 tempfile](../../research/python-scripting-best-practices/01-sources/web/S022-tempfile-docs.md) · [S014 rename](../../research/python-scripting-best-practices/01-sources/web/S014-os-exit-codes-and-rename.md)

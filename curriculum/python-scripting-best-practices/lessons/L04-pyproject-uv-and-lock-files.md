# pyproject.toml, uv and Lock Files

**Module**: M02 · Environments and Dependencies · **Type**: core · **Estimated time**: 35 min
**Outcomes**: O2 · **Atoms**: A024, A025, A026, A027, A028, A029, A030, A031, A032, A033, A034, A035, A036, A037, A038, A039, A040, A041, A042, A043, A044, A045, A046, A047

## Why this matters
An environment tells you where packages go. It does not record which packages your script needs or which exact versions worked. This lesson covers the three places that information lives, so another machine, or you in six months, can rebuild it. It completes outcome O2.

## Prior knowledge check
1. What does `python -m venv .venv` give you?
2. Why is `.venv/` kept out of version control?

<details><summary>Answers</summary>

1. An isolated environment for one project (A012, A013).
2. It can be recreated, so only the recipe for recreating it is stored (A019).
</details>

## Core idea
**pyproject.toml** is the standard file for project metadata. The `[build-system]` table should always be present, whichever backend you use (A024). `requires-python` states supported Python versions (A025). Runtime dependencies go in `[project] dependencies` as specifier strings, which may carry environment markers (A026). Optional dependencies live in `[project.optional-dependencies]` and each key becomes an extra installed as `pip install name[extra]` (A027). Tools such as test runners belong in `[dependency-groups]`, not in runtime dependencies (A028). Names compare case-insensitively and treat runs of hyphens, underscores and periods as equal (A029).

**Inline script metadata (PEP 723)** does the same for a single file. A block starts with `# /// script` and ends with `# ///`, every line between starting with `#` (A030). The content is TOML with `dependencies`, `requires-python` and an optional `[tool]` table (A031). Several blocks of the same type are an error (A032), and only top-level comment blocks count, so lookalike text in a string must not be relied on (A033).

**uv** runs both. `uv run example.py` runs a script with no third-party dependencies (A034). Inside a directory with a `pyproject.toml`, `uv run` installs the current project first (A035); `--no-project`, placed before the script name, skips that (A036). `--with` adds a dependency for one run (A037), and `uv init --script example.py --python 3.12` creates a script that already has a metadata block (A038). uv creates and manages the virtual environments itself (A039).

**Lock files** record exact versions of every direct and indirect dependency. A requirements file records installed packages so another machine can reproduce them (A047), and was the closest thing to a standard before PEP 751 (A046). `pip freeze` and pip-tools produce single-use lock files for the current environment (A045). With uv, `--locked` errors if the lockfile is outdated (A040), `--frozen` uses it without checking (A041), and `uv lock --check` verifies it (A044). Adding a dependency makes the lockfile outdated (A042), but changing a constraint while the locked version stays inside it does not (A043).

The working split is: ranges in `pyproject.toml` say what is compatible; the lock file says what was actually tested.

## Worked example
A single-file report script with one dependency:

```python
# /// script
# requires-python = ">=3.11"
# dependencies = ["requests"]
# ///
import requests

print(requests.get("https://example.com", timeout=10).status_code)
```

`uv run report.py` reads the block (A030, A031), builds a managed environment (A039) and runs the script. To try another library for one run, `uv run --with rich report.py` adds it without editing the file (A037).

When the script grows into a project, `pyproject.toml` takes over:

```toml
[project]
name = "report-tool"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = ["requests>=2.31"]

[dependency-groups]
dev = ["mypy"]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"
```

`mypy` is a development tool, so it sits in a dependency group (A028). `uv lock` writes the lockfile; in CI, `uv sync --locked` fails if someone changed `dependencies` without re-locking (A040, A042). If you only loosen `requests>=2.31` to `requests>=2.30` while the locked version still satisfies it, the lockfile stays current (A043).

## Try it
1. One blank. A PEP 723 block starts with `# /// ____` and ends with `# ///` (A030).
2. Two blanks. `uv ... --____` errors on an outdated lockfile; `--____` uses it without checking (A040, A041).
3. Fresh problem. Your CI should fail if `pyproject.toml` and the lockfile disagree. Which flag do you use and why would adding a dependency trigger it?

<details><summary>Solutions</summary>

1. `script`.
2. `locked`; `frozen`.
3. `--locked` (or `uv lock --check`), because adding a dependency makes the lockfile outdated (A040, A042, A044).
</details>

## Common mistakes
- **Putting `pytest` or `mypy` in runtime dependencies.** Use a dependency group (A028).
- **Assuming a lockfile is always stale after an edit.** Changes that keep the locked version valid leave it current (A043).
- **Using `--frozen` in CI and expecting drift detection.** It does no freshness check (A041).
- **Treating `pip freeze` as a portable lock for all platforms.** It is single-use for one environment (A045).
- **Writing two inline metadata blocks of one type.** Tools must raise an error (A032).

## Retrieval practice
1. (Recall) Which table must always be present in `pyproject.toml`?
2. (Why) Why do lookalike metadata comments inside a string not count?
3. (Apply) You want to run a script once with an extra library without changing the file. What command?

<details><summary>Answers</summary>

1. `[build-system]` (A024).
2. Only top-level comment blocks are recognised, and string contents are tool dependent (A033).
3. `uv run --with <package> script.py` (A037).
</details>

## Summary & links
- pyproject holds metadata and dependencies (A024–A029); inline blocks do it for one file (A030–A033).
- uv runs scripts and manages environments (A034–A039).
- Lock files give repeatable installs and have explicit freshness checks (A040–A047).

**Atoms**: A024–A047 · ← [Previous](./L03-virtual-environments-and-pep-668.md) · [Next](./L05-designing-a-command-line-with-argparse.md) →

Go deeper: [S003 pyproject](../../research/python-scripting-best-practices/01-sources/web/S003-pypa-pyproject-toml.md) · [S005 PEP 723](../../research/python-scripting-best-practices/01-sources/web/S005-inline-script-metadata.md) · [S004 uv scripts](../../research/python-scripting-best-practices/01-sources/web/S004-uv-scripts-guide.md) · [S032 uv locking](../../research/python-scripting-best-practices/01-sources/web/S032-uv-locking-syncing.md)

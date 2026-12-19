# Project Layout: Flat or src

**Module**: M01 · Structure of a Script · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O1 · **Atoms**: A006, A007, A008, A009, A010, A011

## Why this matters
A one-file script needs no layout. The moment it grows a second module, a configuration file or a test folder, where things live decides whether imports behave the same on your machine and on a server. This lesson finishes outcome O1 by choosing a layout on purpose.

## Prior knowledge check
1. What does `python -m venv .venv` create, and why does it matter for imports?
2. What does `__main__.py` do in a package?

<details><summary>Answers</summary>

1. A per-project environment with its own `site-packages`, so installed libraries are isolated (see L03).
2. It lets `python -m package` run the package's command line (A004).
</details>

## Core idea
Two layouts dominate. In a **flat layout** the importable package sits next to `pyproject.toml` at the project root. In a **src layout** the package lives under a subdirectory, usually `src/` (A010 notes that helper scripts such as a `tools` directory stay outside the package in both). Both keep `README.md`, `pyproject.toml` and tooling files at the root.

The difference comes from how Python finds imports. The interpreter puts the current working directory first on the import path (A006). In a flat layout a package in that directory therefore shadows an installed package of the same name. The src layout keeps importable code in a separate directory, so the installed copy is the one that gets imported (A007). The packaging guide also points to a subtle trap: in a flat layout an editable install can make imports succeed that then fail once the package is properly installed, because other project files sit on the import path (A009).

The trade-off is friction. A src layout adds a step to development, usually an editable install, before imports work (A008). With a flat layout, `python -m greetings` works immediately; with a src layout the package must be installed first (A011).

So the rule is about intent. For a single file or a throwaway script, flat is fine. For something you will install, test against an installed copy or ship as a tool, the src layout protects you from importing the wrong thing.

## Worked example
A flat project:

```
fetcher/
  pyproject.toml
  README.md
  fetcher/
    __init__.py
    __main__.py
    cli.py
  tools/
    release_notes.py
```

and the same project in src layout:

```
fetcher/
  pyproject.toml
  README.md
  src/
    fetcher/
      __init__.py
      __main__.py
      cli.py
  tools/
    release_notes.py
```

In the flat tree, running `python -m fetcher` from the project root works at once, but it also works against whatever is in the working directory, even if the installed copy is different (A006). In the src tree, `python -m fetcher` from the root fails until you run `pip install -e .` or `uv sync` (A008, A011), which is the point: you test the package as users will receive it (A007). The `tools/release_notes.py` helper is outside the package in both layouts and is never shipped (A010).

## Try it
1. One blank. Python puts the ____ directory first on the import path (A006).
2. Two blanks. A src layout costs an extra ____ step but ensures the ____ copy is imported (A007, A008).
3. Fresh problem. Your team has a flat-layout package, and tests pass locally but the installed wheel fails on import. Which layout risk is this, and what do you change?

<details><summary>Solutions</summary>

1. Current working.
2. Install (editable install); installed.
3. Editable or working-directory imports hid a missing file (A009). Move to a src layout and test against an installed copy (A007).
</details>

## Common mistakes
- **Assuming src layout is mandatory.** Single-file scripts and quick tools are fine flat; the guide describes trade-offs, not a mandate (A008).
- **Putting helper scripts inside the package.** Tools such as a `tools/` folder stay outside it (A010).
- **Testing from the project root with a flat layout and trusting the result.** The working directory can mask packaging mistakes (A006, A009).
- **Expecting `python -m pkg` to work immediately in a src layout.** Install first (A011).

## Retrieval practice
1. (Recall) Which directory comes first on the import path?
2. (Why) Why does a src layout reduce accidental imports?
3. (Apply) You have one 80-line script. Which layout do you pick, and when would you change?

<details><summary>Answers</summary>

1. The current working directory (A006).
2. Importable code is kept in a separate directory, so the installed copy is the one imported (A007).
3. Flat, or just a single file. Move to src when you package it as an installable tool and want to test the installed copy (A007, A008).
</details>

## Summary & links
- The working directory is first on the import path, so flat layouts can shadow installed packages (A006, A007).
- Src layout costs an install step (A008, A011) and prevents misleading editable-install imports (A009).
- Helper scripts stay outside the package (A010).

**Atoms**: A006, A007, A008, A009, A010, A011 · ← [Previous](./L01-entry-points-and-the-main-guard.md) · [Next](./L03-virtual-environments-and-pep-668.md) →

Go deeper: [S027 src vs flat layout](../../research/python-scripting-best-practices/01-sources/web/S027-src-vs-flat-layout.md) · [S029 Creating CLI tools](../../research/python-scripting-best-practices/01-sources/web/S029-pypa-creating-cli-tools.md)

# Packaging a Script as a Tool

**Module**: M07 · Shipping and Scheduling · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O8 · **Atoms**: A152, A153, A154, A155, A156, A164, A165, A166, A167, A168, A169

## Why this matters
A script that only runs as `python path/to/file.py` is hard to share. Declaring an entry point turns it into a command on the PATH, and good help text makes it usable without reading the source. This delivers outcome O8.

## Prior knowledge check
1. What does `if __name__ == "__main__"` protect?
2. Where does a `main()` return value go?

<details><summary>Answers</summary>

1. Code that should run only when executed as a script (A001).
2. Through `sys.exit` to the exit status (A065).
</details>

## Core idea
In `pyproject.toml`, the `[project.scripts]` table maps a command name to `module:function` (A152). Install the package with pipx to get the command on your PATH in its own isolated environment (A153). Under the hood this creates an entry in the `console_scripts` group (A154), and the entry name becomes the command (A155). If two packages declare the same entry point name, the consumer decides which to use (A156), so pick distinctive names.

Documentation for a tool lives first in its `--help`. Every subcommand should answer `-h` and `--help` (A164). Lead with examples, since users read those first (A165). Include a support path such as an issues URL (A166). Running the tool with no arguments should show concise help (A167). An argument declared without `help=` is unexplained to users (A168). Good help lets users understand the tool without reading the source (A169).

## Worked example
```toml
[project]
name = "fetchtool"
version = "0.1.0"
requires-python = ">=3.11"

[project.scripts]
fetch = "fetchtool.cli:main"
```

```python
parser = argparse.ArgumentParser(
    prog="fetch",
    description="Download a URL list.",
    epilog="Example: fetch urls.txt --out data/\nIssues: https://example.com/issues",
)
parser.add_argument("urls", help="file with one URL per line")
```

`fetch = "fetchtool.cli:main"` maps the command to the function (A152). `pipx install .` puts `fetch` on PATH (A153, A155). The epilog gives an example and a support path (A165, A166), and the argument has `help=` (A168). Pair `main()` with `sys.exit(main())` so the exit status is correct.

## Try it
1. One blank. Commands are declared in `[project.____]` (A152).
2. Two blanks. Install with ____ to isolate the tool; the entry group is `____` (A153, A154).
3. Fresh problem. Users keep asking how to run your tool. Which help features do you add?

<details><summary>Solutions</summary>

1. `scripts`.
2. pipx; `console_scripts`.
3. Examples first (A165), help for every argument (A168), concise help with no args (A167), support path (A166).
</details>

## Common mistakes
- **Pointing the entry at a module, not a function.** Use `module:function` (A152).
- **Generic command names.** Collisions are resolved by the consumer (A156).
- **No `help=` text.** Arguments are unexplained (A168).
- **Hiding examples at the end.** Lead with them (A165).
- **No support path.** Users cannot report problems (A166).

## Retrieval practice
1. (Recall) What does `[project.scripts]` map?
2. (Why) Why install a tool with pipx?
3. (Apply) What should running the tool with no arguments do?

<details><summary>Answers</summary>

1. A command name to `module:function` (A152).
2. It gives the tool its own isolated environment on PATH (A153).
3. Show concise help (A167).
</details>

## Summary & links
- Entry points turn functions into commands (A152–A156).
- Help text is the primary documentation (A164–A169).

**Atoms**: A152–A156, A164–A169 · ← [Previous](./L13-data-formats-and-type-hints.md) · [Next](./L15-scheduling-and-overlap-control.md) →

Go deeper: [S029 creating CLI tools](../../research/python-scripting-best-practices/01-sources/web/S029-pypa-creating-cli-tools.md) · [S030 entry points](../../research/python-scripting-best-practices/01-sources/web/S030-entry-points-spec.md) · [S037 CLI guidelines](../../research/python-scripting-best-practices/01-sources/web/S037-clig-dev.md)

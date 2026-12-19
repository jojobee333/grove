# Entry Points and the Main Guard

**Module**: M01 · Structure of a Script · **Type**: foundational · **Estimated time**: 25 min
**Outcomes**: O1 · **Atoms**: A001, A002, A003, A004, A005

## Why this matters
A script that does its work the moment Python reads the file cannot be reused, imported or tested. Every other practice in this course, from packaging to scheduling, assumes that your code has one clear entry point. Getting this right is the first step of outcome O1.

## Prior knowledge check
1. What happens when you write `import mymodule` and the module prints something at its top level?
2. What does `python script.py` do that `import script` does not?

<details><summary>Answers</summary>

1. The print runs at import time, because Python executes the module body once on first import.
2. It runs the file as the top-level program rather than loading it as a library module.
</details>

## Core idea
When a file is run as a script, or with `-m`, Python sets that top-level module's `__name__` to the string `__main__` (A003). A module that is imported normally gets its own dotted name instead. The idiom `if __name__ == "__main__":` therefore runs code only when the file is executed directly and not when it is imported (A001).

This matters because many scripts contain script-only code: parsing command-line arguments, reading standard input, or starting the real work. Without the guard, importing such a file runs all of that as a side effect (A002). Another module, or a test, that only wanted one helper function would trigger argument parsing and possibly exit.

The practical pattern has three parts. First, put the work in functions. Second, define one `main()` function that parses arguments and calls those functions, and have it return an integer exit status. Third, call `sys.exit(main())` under the guard. A package follows the same idea: it becomes runnable with `python -m package` when it contains a `__main__.py` file (A004), and that file can import `main` from the CLI module and call `sys.exit(main())`, so the return value becomes the process exit status (A005).

The guard is not ceremony. It is the seam that lets the same file be a program and a library.

## Worked example
Start with an unguarded script:

```python
import sys

name = sys.argv[1]
print(f"Hello, {name}")
```

Importing this from another file raises `IndexError` because `sys.argv[1]` does not exist, and a test cannot call it at all (A002). Restructure it:

```python
import sys

def greeting(name: str) -> str:
    return f"Hello, {name}"

def main(argv: list[str] | None = None) -> int:
    args = sys.argv[1:] if argv is None else argv
    if not args:
        print("usage: hello NAME", file=sys.stderr)
        return 2
    print(greeting(args[0]))
    return 0

if __name__ == "__main__":
    sys.exit(main())
```

`greeting` can now be imported and called freely (A001). `main` accepts an optional list so a test can pass arguments without touching `sys.argv`. Running `python hello.py Ada` prints the greeting, and its status is `0`. Running it with no argument prints usage to stderr and exits with `2`. In a package, `__main__.py` would contain `from .cli import main` and `sys.exit(main())` (A005), making `python -m hello Ada` work (A004).

## Try it
1. One blank. Under `if __name__ == "__main__":` code runs only when the file is ____ (A001).
2. Two blanks. When a file is run as a script its `__name__` is `____`; when imported it gets its ____ name (A003).
3. Fresh problem. A file calls `parse_args()` and `run()` at top level, and a teammate wants to import one helper from it. What do you change?

<details><summary>Solutions</summary>

1. Executed directly (not imported).
2. `__main__`; own dotted module name.
3. Move the work into functions, add `main()`, and call it from under the guard so import has no side effects (A001, A002).
</details>

## Common mistakes
- **Leaving argument parsing at module top level.** Importing the file then parses the importer's arguments (A002).
- **Calling `sys.exit()` inside helper functions.** Return values or raise exceptions and let only `main()` choose the exit status (A005).
- **Believing the guard is only for big programs.** It is cheap and lets even tiny files be reused (A001).
- **Forgetting `__main__.py` in a package.** Without it `python -m package` fails (A004).

## Retrieval practice
1. (Recall) What value does `__name__` hold in a file run as a script?
2. (Why) Why does importing an unguarded script cause trouble?
3. (Apply) How would you make `python -m tools` run your package's CLI?

<details><summary>Answers</summary>

1. The string `__main__` (A003).
2. Script-only code such as argument parsing runs as a side effect of the import (A002).
3. Add `tools/__main__.py` that imports `main` and calls `sys.exit(main())` (A004, A005).
</details>

## Summary & links
- The guard runs code only on direct execution (A001), because `__name__` is `__main__` there (A003).
- Unguarded top-level work runs on import (A002).
- Packages gain `python -m` support through `__main__.py` (A004), which can pass `main()`'s return value to `sys.exit` (A005).

**Atoms**: A001, A002, A003, A004, A005 · Next → [L02](./L02-project-layout-flat-or-src.md)

Go deeper: [S028 Top-level code environment](../../research/python-scripting-best-practices/01-sources/web/S028-main-top-level-environment.md) · [S029 Creating CLI tools](../../research/python-scripting-best-practices/01-sources/web/S029-pypa-creating-cli-tools.md)

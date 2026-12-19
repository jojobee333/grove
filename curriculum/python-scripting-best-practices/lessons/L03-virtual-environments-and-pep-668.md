# Virtual Environments and PEP 668

**Module**: M02 · Environments and Dependencies · **Type**: foundational · **Estimated time**: 25 min
**Outcomes**: O2 · **Atoms**: A012, A013, A014, A016, A015, A017, A018, A019, A020, A021, A022, A023

## Why this matters
"It works on my machine" usually means a different set of installed packages. An isolated environment per project is the cheapest fix, and on many Linux systems it is now required. This lesson starts outcome O2.

## Prior knowledge check
1. What does `pip install requests` change on your machine?
2. Why might two scripts need different versions of the same library?

<details><summary>Answers</summary>

1. It installs into whichever Python environment pip belongs to, which may be the system one.
2. Each script was written against a specific version and a newer release can break the older script.
</details>

## Core idea
A virtual environment holds a specific Python interpreter plus the libraries and binaries for one project (A012). By default it is isolated from other environments and from libraries installed in the operating system (A013). It lives in a directory, conventionally `.venv` inside the project (A014).

You create it with the `venv` module: `python -m venv /path/to/env` (A014). On Unix and macOS the usual command is `python3 -m venv .venv`, and on Windows `py -m venv .venv` (A016). Creation writes a `pyvenv.cfg` file whose `home` key points at the Python installation that created it (A015). Activating the environment puts its `python` and `pip` on the shell PATH, and `deactivate` reverses that (A017). Closing the shell deactivates it, so a new shell must activate it again (A018). The directory can be recreated at any time, so it is excluded from version control (A019).

PEP 668 addresses the other side. A file named `EXTERNALLY-MANAGED` marks a Python whose packages are managed by the system package manager (A020). The risk is that `sudo pip install` can put an incompatible version system-wide and break operating-system tools (A021). Inside a virtual environment that risk does not exist, so pip works normally there (A022). The marker changes pip's default behaviour but the user can still override it deliberately (A023).

So the rule is simple: never install project dependencies into the system Python. Make an environment, install into it, and recreate it when it gets confusing.

## Worked example
A new project on Linux:

```bash
cd fetcher
python3 -m venv .venv
source .venv/bin/activate
python -m pip install requests
python -m pip freeze > requirements.txt
deactivate
echo ".venv/" >> .gitignore
```

`python3 -m venv .venv` creates the directory and writes `.venv/pyvenv.cfg` pointing at the base interpreter (A014, A015). After `source .venv/bin/activate`, `python` and `pip` resolve inside `.venv` (A017). Without activation, `pip install requests` on a Debian-style system would stop with an "externally managed environment" error, because the marker file is present (A020, A021). Inside the environment that error does not occur (A022). Adding `.venv/` to `.gitignore` keeps the environment out of version control (A019); the `requirements.txt` file is what lets another machine rebuild it.

A teammate on Windows would run `py -m venv .venv` (A016) and activate with `.venv\Scripts\activate`.

## Try it
1. One blank. A virtual environment directory is conventionally named ____ (A014).
2. Two blanks. The marker file ____ tells pip that the system package manager owns this Python, but a user can still ____ it (A020, A023).
3. Fresh problem. You open a new terminal tab and `pip install` fails with an externally-managed error. What happened and what do you do?

<details><summary>Solutions</summary>

1. `.venv` (or `venv`).
2. `EXTERNALLY-MANAGED`; override.
3. The tab is not activated, so pip targets the system Python (A018, A020). Activate the `.venv` and install there (A022).
</details>

## Common mistakes
- **Using `sudo pip install`.** It can install an incompatible version system-wide (A021).
- **Committing the environment directory.** It is recreatable and belongs in `.gitignore` (A019).
- **Forgetting to re-activate in a new shell.** Activation ends with the shell (A018).
- **Copying a `.venv` to another machine.** `pyvenv.cfg` points at the original interpreter (A015); recreate instead.
- **Overriding PEP 668 as a habit.** The override exists but defeats the protection (A023).

## Retrieval practice
1. (Recall) What command creates a virtual environment on Unix?
2. (Why) Why does PEP 668 not block installs inside a virtual environment?
3. (Apply) A CI job fails with "externally managed environment". What do you change?

<details><summary>Answers</summary>

1. `python3 -m venv .venv` (A016).
2. The environment is isolated, so system files cannot be damaged (A022).
3. Create and activate a virtual environment in the job and install there (A022).
</details>

## Summary & links
- An environment is an interpreter plus libraries for one project (A012), isolated by default (A013).
- Create with `python -m venv .venv` (A014, A016), activate per shell (A017, A018), keep it out of git (A019).
- PEP 668 protects system Pythons (A020, A021); environments are the sanctioned route (A022).

**Atoms**: A012, A013, A014, A016, A015, A017, A018, A019, A020, A021, A022, A023 · ← [Previous](./L02-project-layout-flat-or-src.md) · [Next](./L04-pyproject-uv-and-lock-files.md) →

Go deeper: [S001 venv](../../research/python-scripting-best-practices/01-sources/web/S001-venv-docs.md) · [S002 pip and venv](../../research/python-scripting-best-practices/01-sources/web/S002-pypa-pip-and-venv.md) · [S006 PEP 668](../../research/python-scripting-best-practices/01-sources/web/S006-pep668-externally-managed.md)

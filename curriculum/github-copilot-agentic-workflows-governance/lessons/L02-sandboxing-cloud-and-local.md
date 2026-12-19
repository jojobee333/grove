# Sandboxing: Cloud Sandboxes and Local Sandboxing

**M01 · Where Agents Run** · **core** · **25 minutes**
**Outcomes**: O1 · **Atoms**: A007, A008, A009, A105, A106, A107

---

## Why this matters

The word "sandbox" appears twice in the Copilot documentation and it means two different things. A cloud sandbox is a place where a session runs. Local sandboxing is a restriction on a process on your own machine. Teams that merge the two ideas assume that a developer running the CLI is protected the way a cloud session is. In practice local shell commands run with the user's full account access until someone turns sandboxing on.

You will leave able to separate the two technologies, state their cost model, say what local sandboxing does and does not isolate, and write the commands to enable it.

## Prior knowledge check

1. What does "isolation" buy you when an agent runs commands?
2. Why might a virtual machine be stronger isolation than an operating-system permission rule?

<details><summary>Answers</summary>

1. It limits what a misbehaving or manipulated command can read, change or reach.
2. A virtual machine gives the process a separate system, while operating-system rules restrict a process that shares the host. This lesson shows which of the two local sandboxing uses.

</details>

## Core idea

A **cloud sandbox** is a GitHub-hosted isolated Linux environment that runs a whole Copilot session (A007). The unit of isolation is the session. **Local sandboxing** is different: it restricts what a process on the developer machine can read, write and reach on the network, but it does not run commands inside a separate virtual machine or container (A106).

The two are separate technologies with separate economics (A008). Local sandboxing has no extra charge. Cloud sandboxing is billed on usage. A policy that says "agents must run sandboxed" is ambiguous until it says which of these it means.

Local sandboxing in the Copilot CLI is off by default, so shell commands run with the user's full account access until sandboxing is enabled (A009). That default is the key governance fact. Enable it with `/sandbox enable` and disable it with `/sandbox disable` (A107).

Under the hood, Microsoft eXecution Container (MXC) is a cross-platform layer that applies a declared sandbox policy through the operating system's isolation backend (A105). The policy is declared once and the operating system enforces it. An enterprise can go further: managed settings can require sandboxing so that user settings and startup options cannot switch it off (see lesson L10).

Sources: [S002](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S002-cloud-sandboxes.md), [S008](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S008-local-sandboxing.md).

## Worked example

An engineer uses the CLI on a laptop with SSH keys and cloud credentials in her home directory. A teammate suggests "it's sandboxed, so it's fine".

1. Ask which sandbox. If it is a cloud sandbox, the session is not on the laptop at all (A007). If the engineer ran a local CLI session, the answer depends on a setting.
2. Check the default. Local sandboxing is off by default (A009), so commands run with her full account access.
3. Enable it: `/sandbox enable` (A107).
4. State the residual risk: the process is restricted, not placed in a separate machine (A106), so the sandbox policy must be written carefully.

Outcome: the team's wiki now says "local sandboxing must be enabled, and for managed machines it is required through managed settings", not "agents are sandboxed".

## Try it

a. Which of these has a usage-based charge: local sandboxing or cloud sandboxing?
b. Write the command that turns local sandboxing off.
c. A developer says local sandboxing means commands run in a container. Correct the statement in one sentence.

<details><summary>Answers</summary>

a. Cloud sandboxing (A008); local sandboxing has no extra charge.
b. `/sandbox disable` (A107).
c. Local sandboxing applies operating-system restrictions to a process on the machine; it does not run commands in a separate virtual machine or container (A106).

</details>

## Common mistakes

- **Saying "sandboxed" without naming which one.** Cloud and local sandboxing are different (A008).
- **Assuming local protection is on.** It is off by default (A009).
- **Equating local sandboxing with a virtual machine.** It restricts, it does not separate (A106).
- **Forgetting cost.** Cloud sandbox use is billed on usage, and compute is billed separately from model usage (see lesson L11).

## Retrieval practice

1. What is a cloud sandbox?
2. What is the default state of local sandboxing in the Copilot CLI?
3. What does MXC do?

<details><summary>Answers</summary>

1. A GitHub-hosted isolated Linux environment that runs a whole Copilot session (A007).
2. Off, so commands run with the user's full account access (A009).
3. It applies a declared sandbox policy through the operating system's isolation backend, across platforms (A105).

</details>

## Summary & links

- Cloud sandbox: GitHub-hosted isolated Linux session environment, billed on usage (A007, A008).
- Local sandboxing: operating-system restrictions, no extra charge, no virtual machine (A008, A106).
- Local sandboxing is off by default and toggled with `/sandbox enable|disable` (A009, A107).
- MXC applies a declared policy through the OS backend (A105).

Atoms: A007, A008, A009, A105, A106, A107

Previous: [L01](L01-client-session-environment.md) · Next: [L03 Instruction layers](L03-instruction-layers.md)

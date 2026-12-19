# Instruction Layers: What Copilot Reads and What Is Guidance Only

**M02 · The Customization Stack** · **core** · **25 minutes**
**Outcomes**: O2 · **Atoms**: A022, A023, A024, A025, A026, A017

---

## Why this matters

Instruction files are the cheapest way to shape Copilot and also the easiest to over-trust. They are read differently by different clients, they are not applied to every surface, and the models that read them do not always comply. A team that writes a rule in `.github/copilot-instructions.md` and calls it governance has written a request, not a control.

You will learn the three instruction forms, which clients read which, and the one-sentence test for deciding when a rule needs more than an instruction file.

## Prior knowledge check

1. Why can the same prompt produce different outputs on different runs?
2. Name one repository file that an AI tool might read for project guidance.

<details><summary>Answers</summary>

1. Large language models are non-deterministic; sampling and context cause variation.
2. Examples: README.md, `.github/copilot-instructions.md`, AGENTS.md.

</details>

## Core idea

Repository instructions come in three forms (A022):

- **Repository-wide**: `.github/copilot-instructions.md`.
- **Path-specific**: `.github/instructions/*.instructions.md`.
- **Agent files**: AGENTS.md, CLAUDE.md or GEMINI.md.

AGENTS.md is an instruction file; it is not the same as the custom agent profile files stored in `.github/agents` (A017). The names are close and the roles differ, so audit them separately.

Support differs by client. VS Code Chat reads repo-wide, path-specific and AGENTS.md instructions, whereas Visual Studio reads only repo-wide and path-specific instructions (A024). The cloud agent on GitHub.com reads repo-wide, path-specific, agent and organization instructions, and Copilot code review reads the same set plus `REVIEW.md` (A025). Organization instructions are not delivered to local clients, so developers working only in an IDE will not see them (A026).

The most important rule: Copilot may not always follow custom instructions because large language models are non-deterministic (A023). Instructions are guidance rather than enforcement. This is why lesson L06 moves hard requirements into rulesets and hooks.

| Question | Where the answer lives |
|---|---|
| "How do we like code formatted?" | Instruction file (guidance) |
| "Nothing may be pushed without Code Owner review" | Ruleset (enforcement) |
| "Block any tool call that writes to `infra/`" | preToolUse hook (enforcement) |

Sources: [S012](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S012-custom-instructions.md), [S011](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S011-customization-cheat-sheet.md).

## Worked example

A company sets an organization instruction: "Never add new dependencies without a security review note in the pull request."

1. Where does it apply? To the cloud agent and code review, which read organization instructions (A025).
2. Where does it not apply? To local clients (A026), so an IDE-only developer never sees it.
3. How reliable is it? Guidance only (A023). The model may skip it.
4. Decision: keep the instruction for the cloud agent, copy the essential line into the repo-wide file for local clients, and add a required check for dependency changes.

## Try it

a. Which instruction forms does Visual Studio read?
b. A rule must apply in Visual Studio, VS Code and the cloud agent. Which file should hold it?
c. Is AGENTS.md the same as a file in `.github/agents`? Answer in one line.

<details><summary>Answers</summary>

a. Repo-wide and path-specific only (A024).
b. The repo-wide `.github/copilot-instructions.md`, because Visual Studio does not read AGENTS.md (A024) and local clients do not get organization instructions (A026).
c. No. AGENTS.md is an instruction file; `.github/agents` holds custom agent profiles (A017).

</details>

## Common mistakes

- **Treating an instruction as a control** (A023).
- **Relying on organization instructions for IDE users** (A026).
- **Mixing up AGENTS.md and agent profiles** (A017).
- **Putting one-off task prompts in instruction files** instead of prompt files (see L04).

## Retrieval practice

1. List the three instruction forms.
2. Which extra file does code review read?
3. Why is an instruction not enforcement?

<details><summary>Answers</summary>

1. Repo-wide, path-specific and agent files (A022).
2. `REVIEW.md` (A025).
3. Models are non-deterministic and may not follow it (A023).

</details>

## Summary & links

- Three instruction forms exist and they are read differently per client (A022, A024, A025).
- Organization instructions skip local clients (A026).
- AGENTS.md is not an agent profile (A017).
- Instructions are guidance, not enforcement (A023).

Atoms: A017, A022, A023, A024, A025, A026

Previous: [L02](L02-sandboxing-cloud-and-local.md) · Next: [L04 Agents, skills, prompt files and hooks](L04-agents-skills-prompts-hooks.md)

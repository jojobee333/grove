# Agents, Skills, Prompt Files and Hooks: Where Each Artifact Lives

**M02 · The Customization Stack** · **applied** · **30 minutes**
**Outcomes**: O2 · **Atoms**: A010, A011, A012, A013, A014, A015, A016, A018, A019, A020, A021, A027, A028, A029, A030

---

## Why this matters

Beyond instructions, Copilot has four more customization artifacts, each with a fixed location, a different trigger and a different risk. Hooks run code. Skills can bundle scripts. Organization-level agents live in a shared repository. If you do not know where each artifact sits, you cannot review it, and an unreviewed artifact is a way for someone to change agent behavior silently.

You will place each artifact, write valid skill metadata, and choose the one artifact that suits a given job.

## Prior knowledge check

1. What is the difference between guidance and enforcement?
2. Why is code that runs automatically riskier to review than text?

<details><summary>Answers</summary>

1. Guidance asks a model to behave; enforcement stops an action regardless of the model.
2. Code executes with real permissions and can have side effects, while text only influences a model.

</details>

## Core idea

**Locations** (A010, A011, A012, A013):

| Artifact | Location |
|---|---|
| Prompt file | `.github/prompts/*.prompt.md` |
| Project skill | `.github/skills`, `.claude/skills` or `.agents/skills` |
| Personal skill | `~/.copilot/skills` or `~/.agents/skills` |
| Hook | `.github/hooks/*.json` |
| Custom agent (repo) | `.github/agents` |
| Custom agent (org or enterprise) | `.github-private` repository |

Organization agents sit in `.github-private`, so that repository needs its own review controls (A013).

**Agents and subagents.** A custom agent is a reusable definition; a subagent is delegated work that runs in a separate context window (A018). In the Copilot CLI repository instructions are not included for a custom subagent by default, so the profile must restate rules it depends on (A019). A documentation agent can be defined in `.github/agents/docs-writer.md` with a description, an allowed tool list and body text that sets tone and checks (A020).

**Skills.** A skill name is required, at most 64 characters of lowercase letters, numbers and hyphens, may not start or end with a hyphen or contain consecutive hyphens, and must match the parent directory name (A014). The description is required, runs 1 to 1024 characters and should say what the skill does and when to use it (A015). Copilot loads a skill only when its description matches the task, which keeps default context small (A016). Skills that bundle scripts should be handled like code dependencies: pin sources, review changes and prefer trusted publishers (A021).

**Hooks.** Hooks are commands that run at agent lifecycle events; unlike instructions they run code, and they run synchronously, so they block the agent until they finish (A027). A `preToolUse` hook runs before a tool call and can approve or deny it (A028). A hook file is JSON under `.github/hooks` with version 1, entries use keys such as `type`, `bash`, `powershell`, `cwd`, `env` and `timeoutSec`, and the default timeout is 30 seconds (A029). Availability varies: the Copilot app, Copilot CLI, the cloud agent with only a subset of events, and VS Code in public preview (A030).

Sources: [S011](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S011-customization-cheat-sheet.md), [S013](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S013-hooks.md), [S014](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S014-custom-agents.md), [S015](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S015-agent-skills.md).

## Worked example

Task: block any agent tool call that edits files under `infra/`.

1. Which artifact? An instruction would only ask nicely (L03). A hook can deny the call (A028).
2. File: `.github/hooks/protect-infra.json`, with `"version": 1` and a `preToolUse` entry using a `bash` command and `timeoutSec` of 10 (A012, A029).
3. Cloud caveat: the cloud agent supports only a subset of hook events, so confirm `preToolUse` is among them before relying on it there (A030).
4. Review: add `.github/hooks/` to CODEOWNERS (see L06).

A hook is the right tool; a skill or prompt file would not stop the action.

## Try it

a. A skill folder is named `Release_Notes`. Give a valid name and say what else must match.
b. Write a description for a skill that drafts release notes. Include the what and the when.
c. Where do organization-wide custom agents live?

<details><summary>Answers</summary>

a. `release-notes`; the name must match the parent directory name (A014).
b. Example: "Drafts release notes from merged pull requests. Use when preparing a release or when asked to summarize changes." (A015).
c. In the `.github-private` repository (A013).

</details>

## Common mistakes

- **Assuming hooks are equal on every surface** (A030).
- **Forgetting that hooks block the agent** and keeping them slow (A027, A029).
- **Trusting skill scripts** without review (A021).
- **Expecting a CLI subagent to inherit repository instructions** (A019).
- **Leaving `.github-private` unreviewed** (A013).

## Retrieval practice

1. Where do hook definitions live?
2. Which hook event can approve or deny a tool call?
3. What is the default hook timeout?

<details><summary>Answers</summary>

1. `.github/hooks/*.json` (A012).
2. `preToolUse` (A028).
3. 30 seconds (A029).

</details>

## Summary & links

- Each artifact has a fixed location, and org agents live in `.github-private` (A010–A013).
- Skill names and descriptions have format rules and load on match (A014–A016).
- Subagents run separately and need their own rules (A018, A019).
- Hooks run code, block the agent, and vary by surface (A027–A030).

Atoms: A010, A011, A012, A013, A014, A015, A016, A018, A019, A020, A021, A027, A028, A029, A030

Previous: [L03](L03-instruction-layers.md) · Next: [L05 Built-in guardrails](L05-cloud-agent-guardrails.md)

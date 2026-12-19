# Enforcing Policy in the Repository: Rulesets, CODEOWNERS and Tokens

**M03 · Bounding and Enforcing the Agent** · **applied** · **30 minutes**
**Outcomes**: O3 · **Atoms**: A031, A032, A040, A041, A044

---

## Why this matters

Built-in guardrails are generic. Your repositories have specific rules: which paths need security review, which checks must pass, which token permissions are allowed. Those rules must be enforced by mechanisms that do not depend on model compliance. Rulesets, CODEOWNERS and workflow permissions are such mechanisms.

You will design a ruleset for agent pull requests, protect the agent's own configuration with CODEOWNERS, and set a minimal token for setup steps.

## Prior knowledge check

1. What does a required status check do?
2. Why should a bot's configuration files be protected like production code?

<details><summary>Answers</summary>

1. It blocks merging until the named check passes.
2. Changing them can change what the bot is allowed to do, so they are a privilege escalation path.

</details>

## Core idea

**Enforce, not guide.** A rule that must hold on every surface should also be enforced by a ruleset, hook or required check, not only written in an instruction file (A031).

**CODEOWNERS.** Use CODEOWNERS together with the "Require review from Code Owners" rule to protect Copilot and MCP configuration files from silent edits (A032). The paths to protect include `.github/copilot-instructions.md`, `.github/instructions/`, `.github/agents/`, `.github/skills/`, `.github/hooks/`, `.github/workflows/` and MCP configuration.

**Ruleset targeting.** A ruleset can target repositories by a custom property such as `ai-agents=enabled` and require a pull request, one approval, passing checks and Code Owner review (A041). Targeting by property means new repositories pick up the policy when they are labeled.

**Token permissions.** The `copilot-setup-steps.yml` workflow runs with `GITHUB_TOKEN`, and the enterprise default workflow-permission policy does not change the token Copilot receives, so permissions must be set explicitly and kept minimal (A040).

**Runners.** GitHub-hosted runners provide a fresh virtual machine per job, and ephemeral self-hosted runners are the recommended alternative for agent work (A044).

Sources: [S005](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S005-build-guardrails.md).

## Worked example

Design for a platform team that labels agent-enabled repositories `ai-agents=enabled`:

```text
Ruleset: agent-pr-policy
Target: repositories where ai-agents = enabled
Rules: require pull request; 1 approval; Code Owner review;
       required checks: build, test, codeql
CODEOWNERS:
  /.github/agents/   @org/security
  /.github/hooks/    @org/security
  /.github/workflows/ @org/security
```

```yaml
# copilot-setup-steps.yml
permissions:
  contents: read
```

Walk-through: the ruleset applies by property (A041); CODEOWNERS makes security approve edits to guardrails (A032); the setup workflow gets read-only contents because the enterprise default does not change Copilot's token (A040). The rule is enforced independent of instruction compliance (A031).

## Try it

a. Add one path to the CODEOWNERS block that an MCP configuration might use. Why does it need an owner?
b. Your enterprise default workflow permission is read-only. Is `copilot-setup-steps.yml` therefore read-only? Explain.
c. Which runner type is recommended for agent work?

<details><summary>Answers</summary>

a. For example `/.vscode/mcp.json @org/security`; MCP configuration decides which tools the agent can reach, so a silent edit expands capability (A032).
b. Not necessarily; the default policy does not change the token Copilot receives, so set `permissions` explicitly (A040).
c. Ephemeral self-hosted runners (A044).

</details>

## Common mistakes

- **Relying on instructions for a hard rule** (A031).
- **Protecting code but not agent config** (A032).
- **Assuming the enterprise default sets the Copilot token** (A040).
- **Using long-lived self-hosted runners** instead of ephemeral ones (A044).

## Retrieval practice

1. Which rule pairs with CODEOWNERS to protect configuration files?
2. What can a ruleset target repositories by?
3. Which runner type does GitHub recommend?

<details><summary>Answers</summary>

1. Require review from Code Owners (A032).
2. A custom property such as `ai-agents=enabled` (A041).
3. Ephemeral self-hosted (A044).

</details>

## Summary & links

- Anything that must always hold needs enforcement, not an instruction (A031).
- CODEOWNERS plus Code Owner review protects agent and MCP configuration (A032).
- Rulesets can target by custom property (A041).
- Set setup-step token permissions explicitly (A040).

Atoms: A031, A032, A040, A041, A044

Previous: [L05](L05-cloud-agent-guardrails.md) · Next: [L07 Agentic workflows in Actions](L07-agentic-workflows-gh-aw.md)

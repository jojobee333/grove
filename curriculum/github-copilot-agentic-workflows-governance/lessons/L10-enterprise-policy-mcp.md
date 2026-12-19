# Enterprise Policy, Managed Settings and MCP Control

**M05 · Enterprise Policy and Cost** · **core** · **30 minutes**
**Outcomes**: O5 · **Atoms**: A054, A055, A056, A057, A058, A059, A060, A061, A062

---

## Why this matters

Individual repositories can enforce a lot, but an enterprise needs a single place to set who may use agents, which tools they may reach and which settings users cannot override. In late 2026 GitHub consolidated several policies, and administrators need to know what that consolidation changed and what it removed.

## Prior knowledge check

1. What does it mean that an enterprise setting "takes precedence"?
2. What is a stdio MCP server?

<details><summary>Answers</summary>

1. Lower-level settings cannot override it.
2. A tool server launched as a local command that talks over standard input and output.

</details>

## Core idea

**One cloud policy.** One Copilot in the cloud policy replaced the separate policies for chatting on GitHub.com, chatting on GitHub Mobile and assigning work to Copilot (A054). Repository access selections carry over, so a repository previously excluded from delegated work stays excluded (A056). The consequence: administrators cannot disable chat while leaving delegated work enabled, nor disable Actions sessions separately from cloud sandboxes (A057). A mobile child policy can be set to Let organizations decide, Enabled everywhere or Disabled everywhere, and restricts only GitHub Mobile (A055). Single sign-on is required for session data to be accessible (A062). Issue assignment still runs on Actions (A063 from L01).

**Managed settings.** Managed settings take precedence over user settings, so when enterprise settings require sandboxing, ordinary settings and startup options cannot turn it off (A061). Permission keys include `permissions.deny`, `ask`, `allow`, `defaultMode`, `disableBypassPermissionsMode` and `disableAssistedPermissionsMode` (A060).

**MCP.** The managed-settings MCP allowlist is generally available and matches servers by name, URL or stdio command, while the registry matches by name or ID only and users can bypass it by editing their own configuration (A058). The custom MCP registry is a public preview that is not prioritized for development, so the managed-settings allowlist is the recommended enforcement control (A059).

Sources: [S004](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S004-manage-cloud-enterprise.md), [S016](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S016-mcp-management.md), [S018](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S018-managed-settings.md).

## Worked example

Goal: only three approved MCP servers, no bypass mode, sandbox required.

1. Choose the control: allowlist in managed settings (A058, A059).
2. List servers by name, URL or stdio command (A058).
3. Set `disableBypassPermissionsMode` and require sandboxing (A060, A061).
4. Validate: a developer adds an unapproved server in their own settings; managed settings take precedence, so it is refused (A061).
5. Do not rely on the registry: users can bypass it (A058).

## Try it

a. Can you disable chat but leave issue assignment on?
b. Which MCP control matches by stdio command?
c. A repository was excluded from delegated work before the consolidation. Is it still excluded?

<details><summary>Answers</summary>

a. No (A057).
b. The managed-settings allowlist (A058).
c. Yes; access selections carry over (A056).

</details>

## Common mistakes

- **Choosing the registry for enforcement** (A058, A059).
- **Assuming separate chat and delegation switches still exist** (A057).
- **Forgetting managed settings beat user settings is a feature to rely on** (A061).
- **Ignoring SSO for session data** (A062).

## Retrieval practice

1. Which MCP control is recommended for enforcement?
2. What did the single cloud policy replace?
3. Which setting key disables bypass permissions mode?

<details><summary>Answers</summary>

1. The managed-settings allowlist (A059).
2. Separate policies for GitHub.com chat, GitHub Mobile chat and assigning work to Copilot (A054).
3. `disableBypassPermissionsMode` (A060).

</details>

## Summary & links

- One cloud policy replaced three, keeping repository access (A054, A056, A057).
- Managed settings override users (A061).
- Use the allowlist, not the registry, for enforcement (A058, A059).

Atoms: A054, A055, A056, A057, A058, A059, A060, A061, A062

Previous: [L09](L09-control-limits.md) · Next: [L11 AI credits and budgets](L11-ai-credits-budgets.md)

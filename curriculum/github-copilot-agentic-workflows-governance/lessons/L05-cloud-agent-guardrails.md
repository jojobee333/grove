# The Cloud Agent's Built-In Guardrails

**M03 · Bounding and Enforcing the Agent** · **core** · **30 minutes**
**Outcomes**: O3 · **Atoms**: A033, A034, A035, A036, A037, A038, A039, A042, A043

---

## Why this matters

Before adding your own controls you should know what GitHub already enforces. The cloud agent is bounded by design, and several of those bounds directly answer the first questions a security reviewer asks: who can trigger it, where can it push, can it merge its own work, and can its output run code without a human.

You will be able to list the built-in rules, explain what the hidden-character filter does and does not cover, and identify which gaps your own rulesets still need to close.

## Prior knowledge check

1. Why should the author of a change not be its only approver?
2. What risk does automated code execution on a pull request carry?

<details><summary>Answers</summary>

1. Independent review catches mistakes and misuse that the author is blind to.
2. A malicious or faulty change could run in a trusted workflow with access to secrets.

</details>

## Core idea

The cloud agent is limited in six ways:

1. **Writer-only trigger.** Only users with write access can trigger it, and comments from users without write access are never shown to it (A033).
2. **Single branch.** It pushes only to a `copilot/` branch or the existing pull request branch (A034).
3. **No merge or approval.** It cannot mark a pull request ready for review, approve it or merge it (A035).
4. **Workflow approval.** Workflows on agent pull requests need someone with write access to select Approve and run workflows (A036).
5. **Independent review.** The person who asked Copilot to create a pull request cannot approve it, and pull requests not attributed to a person need an extra approval, on by default in rulesets and always on in branch protection (A037).
6. **Attribution.** Commits are authored by Copilot with the requester as co-author, are signed, show as Verified and link to session logs (A039).

**Built-in validation** runs CodeQL, checks dependencies against the GitHub Advisory Database, runs secret scanning and asks Copilot code review for a second opinion, without requiring a GitHub Advanced Security license (A038).

**Hidden-character filtering** removes only one concealment technique; visible malicious text from a trusted writer still reaches the agent (A042). It is a partial mitigation, not a content-safety guarantee.

**Secrets.** Agent secrets and variables are available to sessions on GitHub Actions, while only secrets are available in cloud sandboxes (A043).

Sources: [S005](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S005-build-guardrails.md), [S006](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S006-risks-mitigations.md).

## Worked example

A reviewer asks: "Can the agent push to `main`?"

1. No: it pushes only to a `copilot/` branch or the existing pull request branch (A034).
2. "Can it merge?" No (A035).
3. "Can the engineer who prompted it approve the pull request?" No (A037).
4. "Could the agent's change run a workflow with secrets before review?" Only after someone with write access approves the run (A036).
5. "What does the audit trail show?" Signed commits by Copilot with the requester as co-author and a link to logs (A039).

Residual gap: a trusted writer's visible malicious text still reaches the agent (A042). That gap is addressed in M04.

## Try it

a. An outside contributor writes a comment on an issue. Does the agent see it?
b. Which control stops a pull request created by the agent from being approved by the person who requested it?
c. Which environment gets only secrets and not variables?

<details><summary>Answers</summary>

a. No; comments from users without write access are never shown to it (A033).
b. The independent-review rule (A037).
c. Cloud sandboxes (A043).

</details>

## Common mistakes

- **Assuming the built-ins replace rulesets.** They are built in; your policy still needs rulesets (L06).
- **Treating the hidden-character filter as complete** (A042).
- **Assuming an Advanced Security license is needed** for the built-in checks (A038).
- **Forgetting that workflow approval is a human step** (A036).

## Retrieval practice

1. Which branches can the agent push to?
2. Who must approve workflows on an agent pull request?
3. What does the hidden-character filter not cover?

<details><summary>Answers</summary>

1. A `copilot/` branch or the existing pull request branch (A034).
2. Someone with write access (A036).
3. Visible malicious text from a trusted writer (A042).

</details>

## Summary & links

- Writer-only trigger, single branch, no merge or approval, workflow approval, independent review and attribution are built in (A033–A039).
- Built-in validation needs no extra license (A038).
- The hidden-character filter is partial (A042).
- Secrets differ between Actions and sandboxes (A043).

Atoms: A033, A034, A035, A036, A037, A038, A039, A042, A043

Previous: [L04](L04-agents-skills-prompts-hooks.md) · Next: [L06 Enforcing it in the repository](L06-rulesets-codeowners-tokens.md)

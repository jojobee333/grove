# Prompt Injection and the Lethal Trifecta

**M04 · Security Reasoning** · **core** · **30 minutes**
**Outcomes**: O4 · **Atoms**: A079, A080, A081, A082, A083, A084, A085, A086

---

## Why this matters

Agent security is not a checklist of products; it is reasoning about what an agent can see, read and send. The lethal trifecta gives you a compact way to do that reasoning. Applied to a Copilot setup, it tells you which capability to remove, rather than which warning to add.

You will define the trifecta, explain why models cannot separate trusted from untrusted instructions, and test two real scenarios against it.

## Prior knowledge check

1. What is an HTTP request that exfiltrates data?
2. Who can write comments on a public repository's issues?

<details><summary>Answers</summary>

1. A request to an attacker-controlled address that carries private data in its URL or body.
2. Anyone with a GitHub account, unless interactions are limited.

</details>

## Core idea

The **lethal trifecta** is the combination of access to private data, exposure to untrusted content and the ability to communicate externally in one agent (A079). With all three, a manipulated agent can read secrets and send them out.

Why does manipulation work? Language models cannot reliably tell the importance of instructions by where they came from, because everything is concatenated into one token sequence (A080). So a malicious sentence in an issue body is, to the model, just more instructions.

Defense follows from the structure. Removing any one of the three capabilities breaks the exfiltration pattern (A081). Telling the model not to obey injected instructions reduces the risk but does not remove it because model behaviour is non-deterministic (A083). And exfiltration paths are broad: any tool that can make an HTTP request, load an image or present a link can serve (A084).

A coding agent with repository secrets that reads public issues and can call an arbitrary web API has all three capabilities (A082).

How does Copilot's design apply? Hidden instructions in an outside contributor's issue never reach the agent through the comment path because comments from users without write access are never shown to it (A085). But if a maintainer with write access assigns the issue to the agent, the issue body is in scope, so maintainers must read issues before assigning them (A086).

Sources: [S022](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S022-lethal-trifecta.md), [S006](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S006-risks-mitigations.md).

## Worked example

Audit a proposed setup: the agent reads issues, has `DEPLOY_TOKEN` in agent secrets, and an MCP server that can fetch any URL.

1. Private data: yes, the secret (A082).
2. Untrusted content: issue bodies once a maintainer assigns them (A086).
3. External communication: the fetch tool is an HTTP path (A084).
4. All three, so the setup is exposed.
5. Fix: remove one leg. Drop the secret from the agent, or restrict the fetch tool, or limit assignment to reviewed issues (A081). Do not rely on a "do not obey injections" instruction (A083).

## Try it

a. Which leg does the writer-only comment rule protect?
b. Name two tools that can be exfiltration paths besides a web request.
c. Why is "add a warning to the prompt" insufficient?

<details><summary>Answers</summary>

a. Untrusted content: outside comments never reach the agent (A085).
b. Loading an image and presenting a link (A084).
c. The model is non-deterministic and cannot reliably distinguish sources (A080, A083).

</details>

## Common mistakes

- **Counting products instead of capabilities.**
- **Believing the prompt can defend itself** (A083).
- **Forgetting maintainer assignment brings the issue body into scope** (A086).
- **Ignoring image and link paths** (A084).

## Retrieval practice

1. State the three legs.
2. What breaks the attack pattern?
3. When does an outside contributor's issue body reach the agent?

<details><summary>Answers</summary>

1. Private data, untrusted content, external communication (A079).
2. Removing any one leg (A081).
3. When a maintainer with write access assigns the issue (A086).

</details>

## Summary & links

- Trifecta: private data + untrusted content + external communication (A079).
- Models cannot separate instruction sources (A080).
- Remove one leg; do not rely on prompts (A081, A083).
- Maintainer assignment is the gate for issue content (A085, A086).

Atoms: A079, A080, A081, A082, A083, A084, A085, A086

Previous: [L07](L07-agentic-workflows-gh-aw.md) · Next: [L09 What the controls do not cover](L09-control-limits.md)

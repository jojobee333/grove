# Client, Session, Environment: Where Copilot Agent Work Actually Runs

**M01 · Where Agents Run** · **core** · **25 minutes**
**Outcomes**: O1 · **Atoms**: A001, A002, A003, A004, A005, A006, A063

---

## Why this matters

Every governance decision about a Copilot agent starts with one question: where does the work execute? The answer decides which repositories the agent can touch, how long its data is kept, which secrets it sees, and what the organization is billed for. Teams that skip this question end up debating policy in the abstract while engineers use three different execution paths.

By the end of this lesson you can describe a task as client plus session plus environment, choose between a cloud sandbox and a GitHub Actions environment for a given job, and say what cannot be changed once a session has started. These facts are current as of 2026-12-19 and the cloud documentation changed several times in the preceding two months, so treat the dates as part of the content.

## Prior knowledge check

1. Name one place where a developer can start an AI-assisted coding task today (for example an editor or a terminal).
2. What is the difference between a conversation and the machine that runs commands for it?

<details><summary>Answers</summary>

1. Examples: the web interface on GitHub.com, an IDE, GitHub Mobile, the Copilot CLI, or the Copilot app.
2. The conversation is the record of requests and replies. The machine is the isolated or shared environment where commands, builds and tests actually execute. The lesson formalizes this split.

</details>

## Core idea

GitHub describes every agent task with three parts (A001). The **client** is where the task starts: the web, the Copilot app, an IDE, GitHub Mobile or the Copilot CLI. The **session** holds the conversation and activity. The **environment** is where work executes. Keeping these three apart avoids a common confusion: changing the client does not change the environment.

Copilot in the cloud offers three environment choices (A002): a cloud sandbox, a GitHub Actions-based environment, and a remote connection to a custom environment. Two of them matter most for governance, and they differ in specific ways (A003):

| Property | Cloud sandbox | GitHub Actions |
|---|---|---|
| Repositories per session | Can span repositories in one organization | One repository |
| Data retention | Life of the account | 28 days |
| Default | Yes, where both are offered | No |

Two rules follow. Where both are offered, the cloud sandbox is the default, and the environment must be chosen when the session starts because it cannot be changed afterward (A004). Also, some entry points are fixed: assigning an issue to Copilot or mentioning `@copilot` in a pull request always runs the session on GitHub Actions (A063). So a team that wants every agent session inside cloud sandboxes cannot reach that goal through issue assignment alone.

In the CLI, `copilot --cloud` starts an interactive session in a cloud sandbox, and it cannot be combined with the `-p` or `-i` options (A005). Finally, session context is not Copilot Memory (A006). A session is the working record of one task. Memory builds longer-term understanding of repositories and preferences across sessions. Governing one does not govern the other.

Sources: [S001](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S001-copilot-on-github.md), [S002](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S002-cloud-sandboxes.md).

## Worked example

A platform team must migrate a logging library across three repositories owned by one organization. The tasks are the same in each repository and the engineer wants one conversation.

1. Identify the constraint: three repositories in one session. Actions-based sessions are single-repository (A003), so Actions cannot hold a single cross-repository session.
2. Check the default: cloud sandbox is the default where offered (A004), which matches the need.
3. Decide how to start: from the CLI, run `copilot --cloud` for an interactive session in a sandbox (A005).
4. Record the consequence: session data is kept for the life of the account, not 28 days, so a retention review must cover it.

Result: the migration runs as one cloud sandbox session. Had the work been started by assigning an issue, the session would have run on Actions (A063) and been limited to one repository.

## Try it

A security lead asks you to document, for each of four common entry points, which environment applies. Fill in the table below, then check your answers.

a. Assigning an issue to Copilot: environment = ______
b. Mentioning `@copilot` on a pull request: environment = ______
c. Starting `copilot --cloud` in a terminal: environment = ______

<details><summary>Answers</summary>

a. GitHub Actions (A063). b. GitHub Actions (A063). c. A cloud sandbox (A005). A follow-up question to ask: does the task need more than one repository? If yes, only the sandbox path can serve it (A003).

</details>

## Common mistakes

- **Treating the client as the environment.** Starting in the web interface does not tell you which environment runs the work. Check the environment explicitly.
- **Assuming the environment can be switched mid-session.** It cannot (A004). Start a new session instead.
- **Confusing session data with Memory.** Retention rules for sessions (28 days on Actions) do not describe Memory (A006).
- **Assuming issue assignment uses sandboxes.** It always uses Actions (A063).

## Retrieval practice

1. What three parts make up a Copilot agent task?
2. Which environment can span repositories within one organization, and how long does it keep session data?
3. Can you move a running Actions session into a cloud sandbox?

<details><summary>Answers</summary>

1. Client, session and environment (A001).
2. A cloud sandbox; data is kept for the life of the account (A003).
3. No. The environment is chosen at session start and cannot be changed afterward (A004).

</details>

## Summary & links

- A task is client plus session plus environment (A001).
- Three environment choices exist: cloud sandbox, GitHub Actions, remote custom environment (A002).
- Sandboxes can span repositories and keep data for the account life; Actions is single-repository with 28-day retention (A003).
- The environment is fixed at session start, and issue assignment always uses Actions (A004, A063).

Atoms: A001, A002, A003, A004, A005, A006, A063

Previous: none · Next: [L02 Sandboxing](L02-sandboxing-cloud-and-local.md)

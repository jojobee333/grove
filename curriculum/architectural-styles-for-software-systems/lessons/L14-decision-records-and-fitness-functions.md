# Decision Records and Fitness Functions

**Module**: M06 · Evolving Architecture · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O6 · **Atoms**: A128, A129, A130, A131, A132, A133, A134, A135, A136, A137, A138, A139, A140, A141, A142, A143, A144, A145

## Why this matters
Architecture decays when its reasons are lost and when its rules are unchecked. ADRs preserve the why; fitness functions enforce the what. Together they let an architecture evolve safely, which is outcome O6.

## Prior knowledge check
1. Name one tension between qualities.
2. What is architectural drift?

<details><summary>Answers</summary>

1. Agility versus stability (A013).
2. Gradual divergence from the intended design; answers vary.
</details>

## Core idea
Nygard's ADR practice starts from a documentation problem: large documents are never kept up to date, whereas small modular documents at least have a chance (A128). Without rationale a newcomer can only blindly accept or blindly change a decision, and both are risky (A129). An ADR has five parts: title, context, decision, status and consequences (A130). Status is proposed, accepted, deprecated, or superseded with a reference to its replacement (A131). ADRs are numbered sequentially and the numbers are never reused (A132), kept in the repository as short Markdown files named like adr-NNN.md (A133), one or two pages long and written as a conversation with a future developer (A134). The decision is written in full sentences in active voice (A135), and the context describes forces, including technological, political, social and project-local ones, in value-neutral language (A137). Accepting many decisions without understanding them makes a team afraid to change anything (A136).

Fitness functions check qualities automatically. A fitness function describes an ility through an objective metric that is meaningful to stakeholders (A138). Test-driven development verifies feature behaviour, while fitness functions verify non-functional ilities such as scalability, reliability and observability (A139). An example pipeline checks code quality above 90 percent, no plaintext secrets, a security testing stage and two approvers before production (A140). To start, gather the top five or six attributes from business, compliance, operations, security, infrastructure and developers and group them by theme (A141). Running them in delivery pipelines helps avoid architectural drift and objectively measures technical debt (A142). Standards change over time, so the gates must evolve too (A143). Evolutionary architecture was described by Neal Ford, Rebecca Parsons and Pat Kua in 2017 (A144), and fitness functions apply to both monoliths and microservices (A145).

## Worked example
Illustrative: adopting a message broker.

Step 1: write `adr-007.md`. Title: "Use a message broker for order events" (A130, A133).
Step 2: context: events must survive restarts; the team is small; a vendor offers a managed broker; stated neutrally (A137).
Step 3: decision: "We will use the managed broker" in active voice (A135).
Step 4: status accepted; consequences: delivery, ordering and eventual consistency now need handling. Later, adr-019 supersedes it and adr-007 is marked superseded (A131, A132).
Step 5: add a fitness function in the pipeline that fails the build if a service calls another service's database (A138, A142). Revisit the threshold as standards change (A143).

## Try it
1. List the five parts of an ADR. ____
2. Rewrite as an ADR decision sentence: "Postgres is used".
3. Propose one fitness function for reliability.

<details><summary>Solutions</summary>

1. Title, context, decision, status, consequences (A130).
2. "We will use Postgres" in active voice (A135).
3. A pipeline check that a failover test passes within a defined recovery time (A138, A139).
</details>

## Common mistakes
- **"One big architecture document is enough."** Large documents are never kept up to date (A128).
- **"Reuse ADR numbers when one is dropped."** Numbers are never reused (A132).
- **"Fitness functions are only for microservices."** They apply to monoliths and microservices (A145).

## Retrieval practice
1. (Recall) What statuses can an ADR have?
2. (Why) Why record the context of a decision?
3. (Apply) Your team fears changing old decisions. Which atom describes the cause?

<details><summary>Answers</summary>

1. Proposed, accepted, deprecated or superseded with a reference (A131).
2. Without rationale newcomers blindly accept or change it (A129).
3. Accepting many decisions without understanding them (A136).
</details>

## Summary & links
- ADRs keep short rationale in the repository (A130, A133).
- Fitness functions check ilities objectively (A138, A139).
- Gates must evolve (A143).

**Atoms**: A128, A129, A130, A131, A132, A133, A134, A135, A136, A137, A138, A139, A140, A141, A142, A143, A144, A145 · ← [Previous](./L13-data-ownership-and-sagas.md) · [Next](./L15-strangler-fig-and-migration.md) →

Go deeper: [S011 Nygard on ADRs](../../research/architectural-styles-for-software-systems/01-sources/web/S011-nygard-adr.md) · [S026 Thoughtworks fitness functions](../../research/architectural-styles-for-software-systems/01-sources/web/S026-thoughtworks-fitness-functions.md)

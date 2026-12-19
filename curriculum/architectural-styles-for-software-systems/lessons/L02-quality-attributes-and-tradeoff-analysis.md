# Quality Attributes and Tradeoff Analysis

**Module**: M01 · Foundations of Architecture · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O1 · O8 · **Atoms**: A008, A009, A010, A011, A012, A013, A014, A015, A016, A017, A018, A019, A020

## Why this matters
Architectural styles are not good or bad; they trade one quality for another. If you cannot name the qualities at stake, you cannot choose. This lesson supplies the vocabulary and a structured method, ATAM, for evaluating a design against business goals, which supports outcomes O1 and O8.

## Prior knowledge check
1. Which would you sacrifice first in a prototype: speed of change or uptime? Why?
2. What did L01 say about when internal quality pays back?

<details><summary>Answers</summary>

1. Learner answers vary; the point is that the choice depends on stakeholder needs.
2. Within weeks, not months.
</details>

## Core idea
A software quality model decides which characteristics of a product are evaluated (A008). ISO 25010 is one such model, with nine product quality characteristics, each divided into sub-characteristics so evaluators can choose what to assess (A010). Performance efficiency, for example, covers time behaviour, resource utilization and capacity (A011), and resource utilization means the amounts and types of resources used, such as CPU, memory, storage, network devices and energy (A012).

The key move is that quality is defined relative to stakeholders and their needs, not as an absolute property of the software (A009). A batch report can be slow without being a failure; a payment API cannot.

Qualities also pull against each other. Agility and flexibility often conflict with stability and resiliency (A013). Stability is pursued by controlling change, while agility is pursued by reducing barriers to change (A014). Each architectural style in this course picks a point on these tensions.

ATAM, the Architecture Tradeoff Analysis Method, makes the tension explicit. An evaluation exposes architectural risks that could inhibit an organisation's business goals (A015). It runs nine steps, from presenting the method and business drivers through a utility tree and scenario analysis to presenting results (A016). The utility tree breaks quality factors such as performance and security down to concrete scenarios with stimuli and responses, then prioritises them (A017). Stakeholder scenarios are prioritised by voting and then used as test cases for analysing the architecture (A019). Step four identifies architectural approaches but does not analyse them until later steps (A020).

The output has a precise vocabulary: risks, non-risks, sensitivity points and tradeoff points, with risks grouped into themes tied to business drivers (A018).

## Worked example
Illustrative scenario: an online ticket shop weighs a single database against per-service stores.

Step 1: business driver. Sell out a concert in minutes without overselling. Step 2: a utility tree. Under "performance" a scenario: 10,000 buyers hit checkout in a minute (stimulus); 99% of requests complete within 2 seconds (response). Under "consistency" a scenario: two buyers click the last seat (stimulus); only one succeeds (response) (A017).

Step 3: vote on scenarios (A019). Step 4: the team names the approach, a single transactional store, but does not analyse it yet (A020). Step 5: analysis finds the single store is a sensitivity point for latency and a tradeoff point because adding replicas helps reads yet complicates the oversell rule (A018). The theme is "peak sale correctness", tied to revenue.

## Try it
1. Write one utility-tree scenario for security with a stimulus and a response.
2. Classify: "adding a cache makes reads faster but may show stale data". Risk, sensitivity point or tradeoff point? ____
3. Name two qualities that conflict, with the force behind each.

<details><summary>Solutions</summary>

1. For example: an attacker submits a stolen session token (stimulus); the system rejects it and logs the attempt within one second (response) (A017).
2. A tradeoff point: one decision affects two qualities in opposite ways (A018).
3. Agility (reduce barriers to change) versus stability (control change) (A013, A014).
</details>

## Common mistakes
- **"Best architecture" means best score on every quality.** It feels right because more is better. Qualities conflict, so you choose for stakeholders (A009, A013).
- **"Performance means speed."** It feels right because speed is visible. Performance efficiency also covers resource utilization and capacity (A011, A012).
- **"ATAM analyses approaches in step four."** Step four only identifies them; analysis comes later (A020).

## Retrieval practice
1. (Recall) What are the four outputs of ATAM analysis?
2. (Why) Why is quality defined relative to stakeholders?
3. (Apply) A team wants both fast release and strict stability. Which tension is that, and how is each side pursued?

<details><summary>Answers</summary>

1. Risks, non-risks, sensitivity points and tradeoff points (A018).
2. Because needs differ; there is no absolute quality of software (A009).
3. Agility versus stability; agility reduces barriers to change, stability controls change (A013, A014).
</details>

## Summary & links
- Quality is relative to stakeholders (A009) and ISO 25010 offers nine characteristics (A010).
- Qualities conflict, so styles are choices (A013, A014).
- ATAM uses a utility tree and scenarios to expose risks and tradeoffs (A015, A017, A018).

**Atoms**: A008, A009, A010, A011, A012, A013, A014, A015, A016, A017, A018, A019, A020 · ← [Previous](./L01-what-architecture-is-and-why-it-pays.md) · [Next](./L03-layered-and-n-tier-architecture.md) →

Go deeper: [S020 ISO 25010 quality model](../../research/architectural-styles-for-software-systems/01-sources/web/S020-iso25010-quality-model.md) · [S030 SEI ATAM](../../research/architectural-styles-for-software-systems/01-sources/web/S030-sei-atam.md) · [S026 Fitness functions](../../research/architectural-styles-for-software-systems/01-sources/web/S026-thoughtworks-fitness-functions.md)

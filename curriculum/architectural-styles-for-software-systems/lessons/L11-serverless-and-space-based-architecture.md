# Serverless and Space-Based Architecture

**Module**: M04 · Event and Data Styles · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O4 · **Atoms**: A098, A099, A100, A101, A102, A103, A104, A105

## Why this matters
Serverless and space-based styles optimise for elastic scale in opposite ways: one gives up state and control, the other keeps state in memory. Knowing both completes your map of deployment styles for outcome O4. These two rest on thinner sources than earlier lessons, so treat the claims as moderate in confidence.

## Prior knowledge check
1. What does CQRS split?
2. Why does state matter for scaling?

<details><summary>Answers</summary>

1. The command model from the query model (A085).
2. Stateless instances are easier to add; learner answers vary.
</details>

## Core idea
Serverless has two parts: Backend as a Service from third parties and Function as a Service running custom code in managed ephemeral containers (A098). Benefits include reduced operational and development cost, lower scaling costs, easier operations and faster time to market (A099). Inherent drawbacks are vendor control, vendor lock-in, multitenancy problems, security concerns and no in-server state (A100). Implementation drawbacks include startup latency, execution duration limits, testing, debugging, and monitoring and observability (A101).

Space-based architecture targets linear scalability of stateful, high-performance applications using a tuple space (A102). The processing unit is the scaling unit, so adding units scales the application (A103). Writing to a tuple space is generally unordered whereas a broker channel is generally ordered (A104). Designing with tuple spaces is less intuitive than with brokers and carries more cognitive load (A105).

Compare: serverless removes servers and state, space-based keeps hot state in the processing units. Choose by workload, not fashion.

## Worked example
Illustrative: image thumbnails versus an auction.

Step 1: thumbnails run on demand as functions in managed containers; no servers to run (A098, A099).
Step 2: the team notices cold-start delay and a function time limit, which suit background work but not a long job (A101).
Step 3: an auction needs stateful, high-throughput bids with linear scale. The team uses processing units sharing a tuple space (A102).
Step 4: to handle more bidders, they add processing units (A103).
Step 5: they discover bid order is not guaranteed by the space and must design for it (A104). New developers find it harder than a broker (A105).

## Try it
1. Name the two parts of serverless. ____
2. Give one serverless drawback that is inherent and one that is an implementation issue.
3. What scales a space-based system?

<details><summary>Solutions</summary>

1. Backend as a Service and Function as a Service (A098).
2. Inherent: vendor lock-in; implementation: startup latency (A100, A101).
3. Adding processing units (A103).
</details>

## Common mistakes
- **"Serverless has no servers."** It still has them; they are managed for you, and drawbacks include lock-in and duration limits (A098, A100, A101).
- **"Tuple spaces keep order."** Writes are generally unordered (A104).
- **"Serverless is cheaper always."** The benefits are real but trade against vendor control (A099, A100).

## Retrieval practice
1. (Recall) What is the scaling unit in space-based architecture?
2. (Why) Why is tuple-space design harder?
3. (Apply) A job runs for 45 minutes. Which serverless limit matters?

<details><summary>Answers</summary>

1. The processing unit (A103).
2. It is less intuitive than brokers and carries more cognitive load (A105).
3. Execution duration limits (A101).
</details>

## Summary & links
- Serverless is BaaS plus FaaS (A098).
- Space-based uses a tuple space and processing units (A102, A103).
- Both have real tradeoffs (A100, A105).

**Atoms**: A098, A099, A100, A101, A102, A103, A104, A105 · ← [Previous](./L10-cqrs-and-event-sourcing.md) · [Next](./L12-cap-and-consistency-models.md) →

Go deeper: [S027 Roberts on serverless](../../research/architectural-styles-for-software-systems/01-sources/web/S027-roberts-serverless.md) · [S031 Space-based architecture](../../research/architectural-styles-for-software-systems/01-sources/web/S031-wikipedia-space-based.md)

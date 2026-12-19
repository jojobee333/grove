# Pipes and Filters, Client-Server and REST

**Module**: M02 · Structural Styles · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O2 · **Atoms**: A047, A048, A049, A050, A051, A052, A053, A054, A055, A056, A057, A058, A059, A060, A061

## Why this matters
Not every system is a stack of layers. Data pipelines and web-facing systems get their structure from constraints on flow and interaction. Seeing styles as sets of constraints, and each constraint as a tradeoff, is outcome O2 and prepares you for the distributed styles in Module M03.

## Prior knowledge check
1. What does a hexagonal adapter do?
2. Name one cost of splitting a system into separate processes.

<details><summary>Answers</summary>

1. It converts between a port's API and a device's signals (A037).
2. Network calls, failures and consistency issues; answers vary.
</details>

## Core idea
Pipes and filters composes processing steps into a flow, with filters connected through defined input and output interfaces (A047). Loose coupling between filters lets teams build new pipelines from existing filters, replace logic, reorder steps and run stages in parallel (A053). Throughput is items completed in a given time, and the lowest-capacity element limits it (A048). Queues absorb temporary traffic spikes, and backpressure makes producers slow down when the pipeline cannot keep up (A050). Order matters: reordering filters must preserve data dependencies and business rules, because publishing before validating can expose invalid data (A049). A failed step is handled with compensating transactions that store completed steps and undo actions, not by rolling back the whole pipeline (A051). Filters in one process share its failure, and even separate hosts leave a failed filter able to block later steps (A052).

Client-server and REST show style as constraint. Fielding derives REST by adding constraints one at a time to a null style that has no boundaries between components (A054). Client-server separates user interface concerns from data storage concerns, improving UI portability and simplifying servers (A055). Stateless interaction keeps session state on the client, which makes requests easier to monitor, failures easier to recover from and servers more scalable (A056), at the cost of repetitive per-request data and less server control over behaviour across client versions (A057). A cache can reduce reliability when its stale data differs significantly from what the server would return (A058). The uniform interface improves simplicity and decouples implementations but costs efficiency because data moves in a standard form (A059).

A related Azure style is web-queue-worker: a web front end, a message queue and a back-end worker communicating through an asynchronous queue (A060). Its risk is that both the front end and the worker grow into large monoliths without careful design (A061).

## Worked example
Illustrative image-upload pipeline: Validate, Resize, Watermark, Publish.

Step 1: each filter reads from an input queue and writes to an output queue (A047, A050).
Step 2: Resize is slowest, so it limits throughput (A048); the team runs three Resize workers in parallel (A053).
Step 3: a traffic spike fills the Resize queue; backpressure slows uploads instead of dropping them (A050).
Step 4: a proposal moves Publish before Validate to save time; the team rejects it because invalid images would become visible (A049).
Step 5: Watermark fails after Resize. The pipeline records completed steps and runs an undo for them rather than rolling everything back (A051).

## Try it
1. A pipeline has stages handling 50, 20 and 80 items per minute. What is its throughput? ____
2. Name one benefit and one cost of stateless interaction.
3. Why can an HTTP cache hurt reliability?

<details><summary>Solutions</summary>

1. 20 items per minute; the lowest-capacity element limits it (A048).
2. Benefit: easier scaling and recovery; cost: repetitive per-request data (A056, A057).
3. Stale data may differ significantly from what the server would return (A058).
</details>

## Common mistakes
- **"Filters can be reordered freely."** They look independent, but data dependencies and business rules constrain order (A049).
- **"Rollback fixes a failed step."** The recovery is compensating transactions for completed steps (A051).
- **"Separate hosts remove shared failure."** A failed filter can still block later steps (A052).

## Retrieval practice
1. (Recall) What is the web-queue-worker style?
2. (Why) Why does the uniform interface cost efficiency?
3. (Apply) Producers outrun a pipeline stage. What mechanism protects the system?

<details><summary>Answers</summary>

1. A web front end, a message queue and a back-end worker communicating asynchronously (A060).
2. Data moves in a standard form instead of one tailored to the application (A059).
3. Queues absorb spikes and backpressure slows producers (A050).
</details>

## Summary & links
- Pipeline throughput is bounded by the slowest stage (A048).
- REST is built from constraints, each with a cost (A054, A057, A059).
- Web-queue-worker risks two monoliths (A061).

**Atoms**: A047, A048, A049, A050, A051, A052, A053, A054, A055, A056, A057, A058, A059, A060, A061 · ← [Previous](./L04-hexagonal-and-clean-architecture.md) · [Next](./L06-monolith-and-modular-monolith.md) →

Go deeper: [S022 Azure pipes and filters](../../research/architectural-styles-for-software-systems/01-sources/web/S022-azure-pipes-and-filters.md) · [S010 Fielding REST](../../research/architectural-styles-for-software-systems/01-sources/papers/S010-fielding-rest.md)

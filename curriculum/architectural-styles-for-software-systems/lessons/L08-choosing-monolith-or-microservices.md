# Choosing Between Monolith and Microservices

**Module**: M03 · From Monolith to Microservices · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O3 · O8 · **Atoms**: A188, A189, A190, A191, A192, A193, A194, A195, A196, A197, A198, A199

## Why this matters
This is the decision that most teams face and many get wrong in either direction. The lesson turns the previous two into a reusable decision rule, which supports outcomes O3 and O8.

## Prior knowledge check
1. Name a benefit of a monolith.
2. What does Conway's Law say about small teams?

<details><summary>Answers</summary>

1. One repository, one pipeline, direct calls (A066).
2. They produce a monolith, and that is fine (A023).
</details>

## Core idea
Fowler's advice is to start with a monolith because you do not yet know whether the application is useful, so feedback speed matters more than the microservice premium (A188). Services need good stable boundaries, and moving functionality between services is much harder than inside a monolith (A189). The microservice premium is extra complexity: automated deployment, monitoring, dealing with failure and eventual consistency (A190).

The fulcrum for choosing microservices is system complexity, since the approach handles complexity but brings its own (A191). Productivity falls behind a monolith for simple systems and rises above it for complex ones (A192). Complexity that justifies microservices comes from large teams, multi-tenancy, many interaction models, independent evolution and scaling, with sheer size the biggest factor (A199).

Reality is uneven. Service sizes vary widely, from a team of 60 with 20 services to a team of 4 with 200 services (A193). Facebook and Etsy achieve continuous delivery with a cookie-cutter monolith deployment approach (A198). Thoughtworks Radar called teams adopting microservices too eagerly Microservice Envy (A194).

There is a counter-argument: starting with microservices builds the right habits, but it takes discipline to build a monolith modular enough to split (A195). Two routes out of a monolith are peeling services off at its edges, leaving a quiescent monolith at the centre (A196), and the duolith, which starts with a few coarse-grained services and splits them further as boundaries stabilise (A197).

## Worked example
Illustrative decision for a new booking product with a team of 6.

Step 1: is the product proven useful? No, so feedback speed wins (A188).
Step 2: complexity drivers: team size 6, one tenant type, one interaction model, so complexity is low (A199, A192).
Step 3: decision: a modular monolith with clear boundaries so a later split is possible (A189, A195).
Step 4: re-check at 60 people with independent scaling needs: peel services from the edges (A196) or start a duolith split (A197).
Step 5: avoid the Microservice Envy trap of copying a large firm's approach (A194).

## Try it
1. State the fulcrum for choosing microservices in four words. ____
2. A team of 5 plans 50 services. Which atoms warn you?
3. Describe the duolith path.

<details><summary>Solutions</summary>

1. System complexity (A191).
2. Microservice premium (A190) and Microservice Envy (A194).
3. Start with a few coarse-grained services and split them further as boundaries stabilise (A197).
</details>

## Common mistakes
- **"Microservices are always more productive."** Productivity falls behind a monolith for simple systems (A192).
- **"We can fix boundaries later in services."** Moving functionality between services is much harder than inside a monolith (A189).
- **"Continuous delivery needs microservices."** Facebook and Etsy do it with a cookie-cutter monolith approach (A198).

## Retrieval practice
1. (Recall) What does the microservice premium consist of?
2. (Why) Why start with a monolith?
3. (Apply) Your system has 300 developers and independent scaling needs. What does the lesson suggest?

<details><summary>Answers</summary>

1. Automated deployment, monitoring, dealing with failure and eventual consistency (A190).
2. You do not yet know if the application is useful, so feedback speed matters most (A188).
3. Complexity justifies microservices; size is the biggest factor (A199).
</details>

## Summary & links
- Start monolith-first when value is unproven (A188).
- Complexity decides when microservices pay off (A191, A192).
- Beware Microservice Envy (A194).

**Atoms**: A188, A189, A190, A191, A192, A193, A194, A195, A196, A197, A198, A199 · ← [Previous](./L07-microservices-and-conways-law.md) · [Next](./L09-event-driven-architecture-patterns.md) →

Go deeper: [S002 Fowler on monolith first](../../research/architectural-styles-for-software-systems/01-sources/web/S002-fowler-monolith-first.md) · [S019 Microservice premium](../../research/architectural-styles-for-software-systems/01-sources/web/S019-fowler-microservice-premium.md)

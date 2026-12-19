# Strangler Fig and Incremental Migration

**Module**: M06 · Evolving Architecture · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O6 · **Atoms**: A146, A147, A148, A149, A150, A151, A152, A153, A154, A155, A156

## Why this matters
Most architecture work is migration, not greenfield. The strangler fig pattern replaces a system without a risky rewrite, which makes it central to outcome O6.

## Prior knowledge check
1. What does an anti-corruption layer do?
2. What did L08 say about moving functionality between services?

<details><summary>Answers</summary>

1. It translates between two systems so one model does not leak into the other.
2. It is much harder than inside a monolith (A189).
</details>

## Core idea
Big-bang rewrites fail because replacement takes long, users cannot wait for features, existing behaviour is hard to specify and much of it is unwanted (A146). The strangler fig avoids this in phases. Phase one places a facade between clients, the legacy system and the new system, initially routing most requests to legacy (A147). Phase two incrementally shifts requests to the new system as more functionality is implemented there (A148). In phase three the legacy system is decommissioned once nothing depends on it, and the facade routes everything to the new system (A149). In phase four the facade is removed and clients talk directly to the new system (A150).

During the migration both systems must coexist and call each other, translating between them with an anti-corruption layer (A151). Shared services and data stores must be accessible by both systems at the same time (A155). Legacy systems rarely have independently replaceable components, so migration work goes into finding seams to insert (A153). Small replaced components carry less risk and deliver earlier return on investment (A154).

Limits exist. The approach does not fit when requests cannot be intercepted or when neither the code nor another integration point can be changed (A152). And strangler migration needs organizational change, or the new system will end up in a similar mess (A156).

## Worked example
Illustrative: replacing a legacy billing module.

Step 1: place a facade in front of clients; all traffic goes to legacy (A147).
Step 2: find a seam: invoice PDF generation. Rebuild it and route only that path to the new system (A153, A154).
Step 3: both systems read the customer table; the new one uses an anti-corruption layer for the old data shape (A151, A155).
Step 4: shift more routes (A148). When nothing depends on legacy, retire it and route everything to the new system (A149).
Step 5: remove the facade (A150). Meanwhile, move the team boundary so the new system is not rebuilt as a tangle (A156).

## Try it
1. Order the four phases by keyword: remove facade, shift requests, add facade, decommission legacy.
2. Why do small increments help?
3. Name a case where strangler does not fit.

<details><summary>Solutions</summary>

1. Add facade, shift requests, decommission legacy, remove facade (A147-A150).
2. Less risk and earlier return on investment (A154).
3. When requests cannot be intercepted and no code or integration point can be changed (A152).
</details>

## Common mistakes
- **"A rewrite is faster."** Rewrites fail on duration, missing features and unclear behaviour (A146).
- **"Legacy has clean seams."** It rarely has independently replaceable components (A153).
- **"Technology alone fixes the mess."** Organizational change is also needed (A156).

## Retrieval practice
1. (Recall) What happens in phase one of strangler fig?
2. (Why) Why are shared data stores a concern?
3. (Apply) The legacy system has no interception point. What do you conclude?

<details><summary>Answers</summary>

1. A facade is placed between clients, legacy and new systems, routing most requests to legacy (A147).
2. Both systems must access them at the same time (A155).
3. Strangler fig may not fit (A152).
</details>

## Summary & links
- Strangler replaces incrementally behind a facade (A147-A150).
- Coexistence needs an anti-corruption layer (A151).
- Organisation must change too (A156).

**Atoms**: A146, A147, A148, A149, A150, A151, A152, A153, A154, A155, A156 · ← [Previous](./L14-decision-records-and-fitness-functions.md) · [Next](./L16-timeouts-retries-and-circuit-breakers.md) →

Go deeper: [S005 Fowler on strangler fig](../../research/architectural-styles-for-software-systems/01-sources/web/S005-fowler-strangler-fig.md) · [S007 Azure strangler fig](../../research/architectural-styles-for-software-systems/01-sources/web/S007-azure-strangler-fig.md)

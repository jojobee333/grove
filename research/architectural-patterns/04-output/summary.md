# Architectural Patterns — Summary

**Research question**: How do structural architectural patterns organize code, what are their tradeoffs, when should each be applied, and how can anti-patterns be recognized?

**Date completed**: 2026-07-09  
**Confidence**: high

---

## Bottom line

Architectural patterns are **pressure-driven separation strategies**, not universal best practices. The most dangerous mistake is applying complex patterns prematurely — before system pressures justify them. Every pattern examined (MVC, Hexagonal, CQRS, Pipeline, Repository, Gateway, Event Sourcing, Saga) is fundamentally a way to separate concerns, but the complexity cost is only justified when specific forces demand it.

## Key findings

- **Separation of concerns is universal** (C1): All patterns isolate different concerns (presentation/domain/data in MVC, core/dependencies in Hexagonal, reads/writes in CQRS) so they can change independently. The specific boundaries differ; the principle is constant.

- **Complex patterns require justification** (C2): CQRS adds "risky complexity" for most systems — only justified by complex domains OR high read/write disparity. Saga is necessary for distributed transactions without 2PC. Hexagonal primarily serves testability needs. Don't apply patterns speculatively.

- **Pattern combinations are necessary** (C3): Production systems combine patterns. CQRS pairs with Event Sourcing; Saga requires Event Sourcing OR Transactional Outbox; Repository builds on Data Mapper. Plan for combinations, not single-pattern deployments.

- **Testability drives architecture** (C4): Hexagonal Architecture and Repository patterns primarily enable isolated testing. Cockburn's Hexagonal explicitly targets "developed and tested in isolation from databases." If testability isn't a pressure, the complexity isn't justified.

- **Anti-patterns start as reasonable designs** (C5, C9): Premature optimization and pattern-without-pressure are recognizable anti-patterns. Azure's catalog shows "antipatterns often start as reasonable designs that work at low scale, but degrade as load increases." Continuous monitoring for scale transitions is necessary.

- **Distributed patterns trade consistency** (C6): Saga and CQRS trade consistency for availability. MVC, Hexagonal, Repository preserve strong consistency. Choose based on deployment model (microservices require the trade; monoliths don't).

- **Uniform interfaces enable independence** (C8): Gateway, Repository, Adapter patterns succeed when interfaces genuinely hide implementation details. Pipes and Filters' composability, Hexagonal's swappable adapters, Repository's collection abstraction all depend on interface quality.

## What we don't know

- **Performance benchmarking is sparse**: No quantitative thresholds for when pattern overhead matters (e.g., "Hexagonal adapter adds X% latency"). Performance is workload-dependent; profile your specific case.

- **Anti-pattern detection lacks code-review checklists**: Sources explain conceptual anti-patterns but not "if you see X code pattern, it's wrong." Recognizable code smells are missing for most patterns.

- **Pattern migration paths are shallow**: How to migrate layered architecture to hexagonal, or add CQRS to existing CRUD, isn't deeply covered. Refactoring strategies for evolving architectures need more research.

## Recommended next steps

**For practitioners:**
1. Match pattern to pressure: identify what concern needs separation and what force justifies complexity
2. Start simple: MVC + Repository covers most needs; add Hexagonal if testability matters; add CQRS/Saga only under microservice constraints
3. Monitor for scale transitions: reasonable designs become anti-patterns as load increases

**For Grove course generation:** This research provides strong foundation for lessons on "when to apply each pattern" (C2, C4), "pattern combinations" (C3), and "anti-pattern recognition" (C5, C9). Claims map to learning objectives; narrative provides coherent teaching arc.

---

*Full report: [report.md](./report.md)*  
*Sources: [index.md](../01-sources/index.md)*  
*Claims: [claims.md](../03-synthesis/claims.md)*

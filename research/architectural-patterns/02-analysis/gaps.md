# Gaps — Architectural Patterns Research

Gaps are questions the research plan aimed to answer but sources don't adequately address.

## Open Gaps

### G001: Limited "when NOT to use" criteria for most patterns
**Type**: sourcing
**Priority**: medium
**Related question**: Q3 (Application Criteria)
**What we have**: Strong negative guidance for CQRS (S007 Fowler warnings). Limited negative guidance for MVC (S010 controller anti-patterns). Azure antipatterns catalog (S006) shows general performance anti-patterns but not pattern-specific "don't use X when" rules.
**What's missing**: Explicit "when NOT to use" criteria for Hexagonal, Repository, Saga, Pipeline, Gateway, Event Sourcing patterns. CQRS is the exception with Fowler's strong warnings. Practitioners need both positive and negative selection criteria.
**Status**: open

---

### G002: Performance benchmarking data is sparse
**Type**: inherent
**Priority**: low
**Related question**: Q4 (Tradeoffs & Costs)
**What we have**: Qualitative tradeoff discussions (CQRS complexity vs performance gain, Saga isolation vs availability). Azure antipatterns show performance problems at scale. No quantitative benchmarks.
**What's missing**: Actual performance measurements: "Hexagonal adapter overhead: X% compared to direct access," "CQRS read-side latency: Y ms behind write-side," "Saga compensating transaction cost: Z operations per rollback." This data may not exist in published form because it's highly context-dependent.
**Status**: open — likely inherent limitation. Performance is workload-dependent. Synthesis should acknowledge this: "Pattern overhead varies by workload; profile your specific case."

---

### G003: Anti-pattern detection criteria for code review
**Type**: sourcing
**Priority**: medium
**Related question**: Q6 (Anti-pattern Recognition)
**What we have**: Azure antipatterns catalog (S006) with 10 performance anti-patterns and symptom descriptions. CQRS misuse warnings (S007). MVC controller bloat warning (S010). These describe the problem but not the detection method.
**What's missing**: Concrete code review checklist: "If you see X in the code, it's an anti-pattern." For example: "Repository anti-pattern: concrete SQL in domain model classes," "Hexagonal violation: domain logic in adapter code," "Saga anti-pattern: compensating transaction that can't actually reverse side effects." Practitioners need recognizable code smells, not just conceptual warnings.
**Status**: open

---

### G004: Pattern migration and evolution paths
**Type**: sourcing
**Priority**: low
**Related question**: Q2 (Implementation Guidance)
**What we have**: Implementation guidance for building patterns from scratch. Some pattern combination guidance (S002, S007, S008).
**What's missing**: Migration strategies: "How do I migrate a layered architecture to hexagonal?", "How do I introduce CQRS into an existing CRUD system?", "Can I add Saga to a monolith or must I decompose to microservices first?" Refactoring paths for evolving architectures.
**Status**: open

---

### G005: DDD Bounded Context integration depth
**Type**: sourcing
**Priority**: low
**Related question**: Q5 (Pattern Interactions)
**What we have**: CQRS sources (S007) mention Bounded Contexts. Repository (S005) references DDD book. Hexagonal (S004) aligns with DDD philosophy. But no source deeply explains how to apply patterns within Bounded Context boundaries.
**What's missing**: "Which patterns apply within a Bounded Context vs between Bounded Contexts?", "How do Bounded Context boundaries affect pattern choice?", "Can Repository span multiple Bounded Contexts?" DDD integration is implied but not detailed.
**Status**: open — likely requires dedicated DDD sources beyond scope of 60-minute research budget.

---

### G006: Real-world failure case studies beyond CQRS
**Type**: sourcing
**Priority**: low
**Related question**: Q7 (Practical Examples)
**What we have**: Excellent positive examples (S004 weather system, S008 e-commerce order, S010 ASP.NET apps). Fowler's CQRS failure anecdote (S007): "majority of cases... have not been so good." Azure antipatterns (S006) show performance problems.
**What's missing**: Documented postmortems for other patterns: "We implemented Hexagonal and it failed because...", "Saga pattern caused production incident when...", "Repository pattern became a bottleneck when..." Negative case studies are rare in published literature (confirmation bias: failures aren't written up).
**Status**: open — likely inherent limitation. May exist in conference talks or blog posts but not in canonical references.

---

### G007: Tooling and framework support landscape
**Type**: sourcing
**Priority**: low
**Related question**: Q2 (Implementation Guidance)
**What we have**: ASP.NET Core MVC specifics (S010). Eventuate framework for Saga (S008). FIT for Hexagonal testing (S004).
**What's missing**: Broader framework comparison: "Which Java frameworks support Hexagonal best?", "CQRS tooling for Python/Go/Rust?", "Message bus options for Pipes and Filters?", "ORM implications for Repository pattern?" Tool-specific guidance helps practitioners start faster.
**Status**: open — likely out of scope for pattern-focused research. Tooling changes faster than patterns.

---

## Closed Gaps

### G008: Pipeline pattern coverage (CLOSED)
**Related question**: Q1
**Resolution**: Added S009 (Hohpe Pipes and Filters) with canonical EIP definition and composability principles. Coverage now complete for all 8 target patterns.

### G009: MVC implementation depth (CLOSED)
**Related question**: Q2
**Resolution**: Added S010 (ASP.NET Core MVC) with dependency rules, responsibility definitions, and anti-pattern warnings. MVC now has 2 sources (S001 + S010).

---

**Gap analysis complete.** 7 open gaps (4 sourcing, 2 inherent, 1 out-of-scope), 2 closed gaps. Open gaps are peripheral — main research questions Q1-Q7 all have adequate coverage. Synthesis can proceed with acknowledgment of these limitations.

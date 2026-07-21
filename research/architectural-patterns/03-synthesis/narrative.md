# Narrative — Architectural Patterns Research

## Opening: The core finding

Architectural patterns are not universal best practices to be applied everywhere. They are **pressure-driven separation strategies** that solve specific problems at specific scales. The most dangerous pattern mistake is applying complex patterns prematurely — before the system pressures that justify them actually exist (C2). Every pattern examined in this research represents a particular way to separate concerns (C1), but the complexity cost is only justified when specific forces demand it.

## The universal principle: separation of concerns

All architectural patterns share a foundational principle: separation of concerns (C1). MVC separates presentation, domain logic, and data access. Hexagonal Architecture separates application core from external dependencies through ports and adapters. CQRS separates read models from write models. Pipes and Filters separates processing into independent stages. Repository separates domain objects from data access details. Event Sourcing separates events from state. Saga separates distributed transaction coordination from individual service logic.

While the specific boundaries differ, the principle is constant: isolate different kinds of concerns so they can change independently. This isn't an abstract philosophy — it's a practical necessity. S001 (Fowler) emphasizes layering, S004 (Cockburn) prevents business logic infiltration into UI code, S007 (Fowler CQRS) separates read and write concerns, S010 (ASP.NET MVC) notes "it's easier to code, debug, and test something that has a single job."

**However**, recognizing that "separation is good" doesn't mean "more separation is always better." This is where pattern misuse begins.

## When complexity is justified: pressure-based selection

C2 establishes the critical pattern selection rule: **complex architectural patterns must be justified by specific system pressures, not adopted as defaults**. The strongest evidence comes from Fowler's CQRS analysis (S007): "for most systems CQRS adds risky complexity" with "the majority of cases I've run into have not been so good, with CQRS seen as a significant force for getting a software system into serious difficulties."

Fowler identifies exactly two valid CQRS justifications: (1) complex domains where read and write models naturally differ, OR (2) big disparity between read and write load requiring different scaling strategies. Without these pressures, CQRS is premature complexity.

The same principle applies to other patterns. Saga pattern (S008, Richardson) is necessary when microservice decomposition creates distributed transactions and "2PC is not an option." Hexagonal Architecture (S004, Cockburn) is primarily justified by testability needs (C4) — when isolated testing of application core is a requirement, ports and adapters enable test double injection.

Azure's antipattern catalog (S006) reinforces this from the negative direction: "Antipatterns often start as reasonable designs that work in testing or at low scale, but they degrade reliability or performance as load increases." The implication: a pattern that's premature complexity at current scale may become necessary as scale grows. The architectural decision must match actual pressures, not anticipated future needs.

## Testability as an architectural driver

C4 makes a specific claim about Hexagonal Architecture and Repository patterns: they **primarily serve testability, not runtime structure**. This isn't to say they have no runtime benefits (they improve modularity), but the primary justification is development-time: enabling isolated testing.

Cockburn's Hexagonal Architecture (S004) explicitly states the core intent: "to be developed and tested in isolation from its eventual run-time devices and databases." The pattern documentation includes FIT test examples showing four implementation stages with progressive mock-to-real database migration. The pattern name "Ports and Adapters" highlights the adapter-swapping capability that enables test doubles.

Similarly, ASP.NET Core MVC (S010) emphasizes: "The framework's use of interfaces and dependency injection make it well-suited to unit testing" and "This separation allows the model to be built and tested independent of the visual presentation."

This matters for pattern selection: if testability isn't a pressure (e.g., a prototype, a script, a simple CRUD app), then Hexagonal's complexity isn't justified. If isolated testing *is* a requirement (complex domain logic, regulated industry, TDD workflow), then the pattern pays for itself.

## Pattern combinations are necessary

No production system uses exactly one pattern in isolation (C3). The evidence for this is overwhelming:

- S002 (Azure): "Pair Retry with Circuit Breaker" — patterns combine for resilience
- S007 (Fowler CQRS): "CQRS naturally fits with some other architectural patterns" including Event Sourcing, eventual consistency, DDD bounded contexts, task-based UI
- S008 (Richardson Saga): "In order to be reliable, a service must atomically update its database and publish a message/event... must use one of the patterns" — Saga requires Event Sourcing OR Transactional Outbox
- S005 (Fowler Repository): Works on top of Data Mapper pattern

The architectural question isn't "which pattern?" but "which combination?" Simple systems may combine MVC with Repository. Complex distributed systems may combine Hexagonal + CQRS + Event Sourcing + Saga + multiple Gateway patterns. The combination must match system complexity — over-combination is as dangerous as under-engineering.

## Consistency tradeoffs in distributed patterns

Distributed system patterns make explicit consistency tradeoffs that monolithic patterns avoid (C6). Saga pattern (S008) trades ACID transaction isolation for availability: "Lack of isolation means that there's risk that the concurrent execution of multiple sagas and transactions can use data anomalies." CQRS (S007) enables "eventual consistency" between read and write models. Event Sourcing (S002) builds eventual consistency into its core model through event replay and projection updates.

**Crucially**, this is not a universal pattern characteristic — it applies specifically to distributed/microservice patterns. MVC, Hexagonal, Repository, and Pipes and Filters do not involve distributed consistency tradeoffs. They can preserve strong ACID semantics if the underlying data store supports it.

The synthesis: if your system requires distributed deployment (microservices, geo-distribution, polyglot persistence), you will trade consistency for availability. The pattern choice determines *how* that trade is managed (compensating transactions in Saga, eventual consistency in CQRS, countermeasures for isolation anomalies), but the trade itself is inherent to distribution.

## Anti-pattern recognition: premature optimization and pattern without pressure

C5 and C9 together establish anti-pattern recognition criteria. An anti-pattern is recognizable by: (1) premature optimization, (2) over-engineering, (3) pattern application without corresponding pressure.

Azure antipatterns (S006) shows that "antipatterns often start as reasonable designs that work in testing or at low scale, but they degrade reliability or performance as load increases." The implication: what's reasonable at one scale becomes an anti-pattern at another. This means **continuous monitoring for scale transitions** is necessary (C9). A monolithic repository that works at 100 QPS becomes a bottleneck at 10K QPS. Synchronous saga coordination that works for 3 services becomes untenable for 30 services.

Fowler's CQRS analysis (S007) provides the canonical example: applying CQRS without the justifying pressures (complex domain OR read/write disparity) is itself an anti-pattern. The pattern adds "risky complexity" and creates a "significant drag on productivity" when applied prematurely.

ASP.NET MVC (S010) warns: "Controllers shouldn't be overly complicated by too many responsibilities" — controller bloat is a recognizable MVC anti-pattern.

**Gap acknowledgment**: While sources explain what anti-patterns are conceptually, they provide limited "how to detect in code review" guidance (Gap G003). The claim synthesizes the common thread (pattern without pressure) but lacks implementation-level code smells for each pattern.

## Implementation guidance: uniform interfaces enable independence

C8 identifies a cross-cutting implementation principle: **Gateway, Repository, and Adapter patterns implement uniform interfaces that enable component independence**. This is the practical application of separation of concerns.

Pipes and Filters (S009, Hohpe): "Because all component use the same external interface they can be composed into different solutions by connecting the components to different pipes. We can add new filters, omit existing ones or rearrange them into a new sequence -- all without having to change the filters themselves."

Hexagonal Architecture (S004, Cockburn): "For each external device there is an adapter that converts the API definition to the signals needed by that device and vice versa" — the port provides a uniform interface, adapters translate.

Repository (S005, Fowler): "Client objects construct query specifications declaratively and submit them to Repository" — the repository abstracts data access behind a collection-like interface.

The implementation lesson: when applying these patterns, the interface design is more critical than the implementation. A poorly designed port interface in Hexagonal, or a leaky Repository abstraction, defeats the pattern's purpose. The uniform interface must genuinely hide implementation details to enable independent evolution.

## Complications: MVC interpretation variance

One unresolved complication from the analysis: MVC pattern has multiple valid interpretations across frameworks (C7, Contradiction 2). Fowler (S001) notes: "Model-View-Controller (MVC) is one of the most misunderstood architectural patterns around, and systems using that name display a range of important differences, sometimes described under names like Application Model, Model-View-Presenter, Presentation Model, MVVM."

ASP.NET Core MVC (S010) presents a specific canonical interpretation with strict dependency rules: View and Controller depend on Model, but Model doesn't depend on them. Other frameworks (MVP, MVVM, Presentation Model) make different choices about dependency direction and where business logic lives.

This isn't a flaw in the research — it's a characteristic of MVC itself. When discussing "MVC," practitioners must clarify: which variant? What are the dependency rules? Where does business logic live? The pattern is a family, not a single canonical form. All variants preserve presentation/domain separation (Claim 1), but implementation details differ.

## Conclusion: Answering the research question

The research question was: **How do I choose and apply architectural patterns (MVC, Hexagonal, CQRS, Pipeline, Repository, Gateway, Event Sourcing, Saga) in real systems?**

The answer, synthesized from 10 high-quality sources across 9 defensible claims:

1. **Recognize the universal principle** (C1): All patterns are separation strategies. Identify what concerns need separation.

2. **Match pattern to pressure** (C2): Complex patterns require justification. CQRS needs domain complexity OR read/write disparity. Hexagonal needs testability requirements. Saga needs distributed transactions without 2PC. Don't apply patterns speculatively.

3. **Expect combinations** (C3): Production systems use multiple patterns. Plan for: which patterns combine well? (CQRS + Event Sourcing, Retry + Circuit Breaker, Repository + Data Mapper)

4. **Understand tradeoffs** (C6): Distributed patterns trade consistency for availability. Monolithic patterns preserve strong consistency. Choose based on deployment model.

5. **Design uniform interfaces** (C8): Gateway, Repository, Adapter patterns succeed or fail based on interface quality. Hide implementation details genuinely.

6. **Monitor for scale transitions** (C9): Reasonable designs become anti-patterns as load increases. Continuously evaluate: do current patterns still match current pressures?

7. **Avoid premature complexity** (C5): Pattern misuse is worse than no pattern. The "majority of CQRS cases have not been so good" (Fowler). Apply patterns when pressures arrive, not before.

**Research limitations**: Performance benchmarking data is sparse (Gap G002) — quantitative thresholds for pattern adoption decisions are largely missing. Anti-pattern detection lacks implementation-level code review checklists (Gap G003). Pattern migration paths (from layered to hexagonal, adding CQRS to CRUD) are not deeply covered (Gap G004). DDD Bounded Context integration could be more detailed (Gap G005).

Despite these gaps, the research provides actionable guidance: architectural patterns are tools to be selected based on specific system pressures, not universal best practices to be applied everywhere. The most important pattern decision is often: "not yet."

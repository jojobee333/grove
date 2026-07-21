# Claims — Architectural Patterns Research

Defensible conclusions drawn from evidence collected and analyzed for this research.

## Claim 1: Separation of concerns is the foundational principle underlying all architectural patterns

**Confidence**: strong
**Supported by**: 
- S001 (Fowler Architecture Guide): "One of the most common ways to modularize an information-rich program is to separate it into three broad layers: presentation (UI), domain logic (aka business logic), and data access"
- S004 (Cockburn Hexagonal): Core intent is preventing "infiltration of business logic into the user interface code" through inside/outside boundary
- S007 (Fowler CQRS): "use a different model to update information than the model you use to read information"
- S010 (ASP.NET MVC): "This pattern helps to achieve separation of concerns... it's easier to code, debug, and test something (model, view, or controller) that has a single job"
- Theme 1: Separation of concerns appears across every pattern examined (4 sources)

**Contradicted by**: none

**Caveats**: While separation of concerns is universal, the specific boundaries drawn differ by pattern. MVC separates presentation/domain/data. Hexagonal separates application core from external dependencies. CQRS separates reads from writes. Pipes and Filters separates processing stages. The principle is constant; the application varies.

**Answers**: Q1 (Pattern descriptions)

---

## Claim 2: Complex architectural patterns must be justified by specific system pressures, not adopted as defaults

**Confidence**: strong
**Supported by**:
- S007 (Fowler CQRS): "for most systems CQRS adds risky complexity" — justified only by "complex domains" OR "big disparity between reads and writes." "CQRS should only be used on specific portions of a system (a BoundedContext in DDD lingo) and not the system as a whole"
- S008 (Richardson Saga): Necessary when "Database per Service pattern" is in use and "2PC is not an option"
- S006 (Azure Antipatterns): "Antipatterns often start as reasonable designs that work in testing or at low scale, but they degrade reliability or performance as load increases"
- Theme 8: Implementation complexity must be justified by specific pressures (3 sources)

**Contradicted by**: S002 (Azure catalog) presents CQRS with neutral tone alongside other patterns, without strong warnings. This is addressed in Contradiction 1 — Azure targets architects already at scale where pressures exist; Fowler advises decision-makers choosing patterns initially.

**Caveats**: Identifying the "specific pressure" requires experience — junior teams may not recognize when complexity is justified. Synthesis should provide concrete pressure indicators.

**Answers**: Q3 (Application criteria), Q7 (Practical considerations)

---

## Claim 3: Pattern combinations are necessary for production systems; no pattern works in complete isolation

**Confidence**: strong
**Supported by**:
- S002 (Azure patterns): "Pair Retry with Circuit Breaker so that an application retries transient faults but stops retrying when a fault persists"
- S007 (Fowler CQRS): "CQRS naturally fits with some other architectural patterns" — task-based UI, event-based programming, Event Sourcing, eventual consistency, DDD
- S008 (Richardson Saga): "In order to be reliable, a service must atomically update its database and publish a message/event... must use one of the patterns" (Event Sourcing or Transactional Outbox)
- S005 (Fowler Repository): "Works on top of Data Mapper pattern"
- Theme 4: Patterns frequently require combination (4 sources)

**Contradicted by**: none

**Caveats**: Some patterns (MVC, Hexagonal) can function independently for simple systems. Complexity drives combination necessity — microservices require more pattern combinations than monoliths.

**Answers**: Q5 (Pattern interactions and combinations)

---

## Claim 4: Hexagonal Architecture and Repository patterns primarily serve testability, not runtime structure

**Confidence**: strong
**Supported by**:
- S004 (Cockburn Hexagonal): Explicit core intent "to be developed and tested in isolation from its eventual run-time devices and databases." Pattern name "Ports and Adapters" highlights test adapter swapping. FIT test examples show four implementation stages with mock database progression.
- S010 (ASP.NET MVC): "The framework's use of interfaces and dependency injection make it well-suited to unit testing" and "This separation allows the model to be built and tested independent of the visual presentation"
- S005 (Fowler Repository): Abstracts data access behind collection-like interface enabling repository mock for tests
- Theme 3: Testability is a primary driver of architectural decisions (3 sources)

**Contradicted by**: none

**Caveats**: While testability is the primary driver, these patterns also improve modularity and maintainability at runtime. The claim emphasizes the *primary* justification (testability) over secondary benefits.

**Answers**: Q3 (Application criteria — when testability is the pressure)

---

## Claim 5: Anti-patterns are recognizable by premature optimization, over-engineering, and pattern application without corresponding pressure

**Confidence**: moderate
**Supported by**:
- S006 (Azure Antipatterns): "Antipatterns often start as reasonable designs that work in testing or at low scale, but they degrade reliability or performance as load increases" — 10 cataloged performance antipatterns
- S007 (Fowler CQRS): "the majority of cases I've run into have not been so good, with CQRS seen as a significant force for getting a software system into serious difficulties" — pattern applied without justifying pressure
- S010 (ASP.NET MVC): "Controllers shouldn't be overly complicated by too many responsibilities" — over-engineering the controller
- Theme 2: Pattern misuse causes productivity drag (3 sources)

**Contradicted by**: none, but sources focus on describing the problem, not providing concrete detection checklist (Gap G003)

**Caveats**: Gap G003 notes limited "how to detect in code review" guidance. Sources explain what anti-patterns are but not always how to recognize them early. Claim synthesizes the common thread (premature optimization, over-engineering, pattern without pressure) but lacks implementation-level code smells.

**Answers**: Q6 (Anti-pattern recognition)

---

## Claim 6: CQRS and Saga patterns accept consistency tradeoffs for availability and scalability; other patterns preserve strong consistency

**Confidence**: moderate
**Supported by**:
- S008 (Richardson Saga): "Lack of isolation means that there's risk that the concurrent execution of multiple sagas and transactions can use data anomalies. Consequently, a saga developer must typical use countermeasures"
- S007 (Fowler CQRS): Pattern enables "eventual consistency" between read and write models
- S002 (Azure Event Sourcing): Append-only event store implies eventual consistency in projections
- Theme 7: Distributed system patterns trade consistency for availability (3 sources)

**Contradicted by**: none

**Caveats**: Theme 7 notes this applies specifically to distributed/microservice patterns. MVC, Hexagonal, Repository, Pipeline don't involve distributed consistency. The claim must be scoped to distributed patterns only.

**Answers**: Q4 (Tradeoffs — consistency vs availability)

---

## Claim 7: MVC pattern has multiple valid interpretations across frameworks; practitioners must verify dependency rules and responsibility boundaries

**Confidence**: strong
**Supported by**:
- S001 (Fowler Architecture Guide): "Model-View-Controller (MVC) is one of the most misunderstood architectural patterns around, and systems using that name display a range of important differences, sometimes described under names like Application Model, Model-View-Presenter, Presentation Model, MVVM"
- S010 (ASP.NET Core MVC): Presents specific interpretation with strict dependency rule (View and Controller depend on Model, Model doesn't depend on them)
- Contradiction 2: Resolves that "MVC" is a family of patterns, not one canonical form

**Contradicted by**: none — sources agree MVC varies

**Caveats**: While MVC varies, all variants preserve some form of presentation/domain separation. The core principle (Claim 1) remains; implementation details differ.

**Answers**: Q1 (Pattern descriptions — clarifying MVC ambiguity)

---

## Claim 8: Gateway, Repository, and Adapter patterns implement uniform interfaces that enable component independence

**Confidence**: strong
**Supported by**:
- S009 (Hohpe Pipes and Filters): "Because all component use the same external interface they can be composed into different solutions by connecting the components to different pipes. We can add new filters, omit existing ones or rearrange them into a new sequence -- all without having to change the filters themselves"
- S004 (Cockburn Hexagonal): "For each external device there is an adapter that converts the API definition to the signals needed by that device and vice versa"
- S005 (Fowler Repository): "Client objects construct query specifications declaratively and submit them to Repository" — abstracts data access behind collection-like interface
- Theme 6: Uniform interfaces enable independent component evolution (3 sources)

**Contradicted by**: none

**Caveats**: "Uniform interface" doesn't mean identical implementation — it means consistent contract. Repository isn't the same interface as Hexagonal port, but both provide consistent contracts that hide implementation details.

**Answers**: Q2 (Implementation guidance — uniform interface principle)

---

## Claim 9: Successful pattern implementation requires continuous monitoring for scale transitions where reasonable designs become anti-patterns

**Confidence**: strong
**Supported by**:
- S006 (Azure Antipatterns): "Antipatterns often start as reasonable designs that work in testing or at low scale, but they degrade reliability or performance as load increases"
- S007 (Fowler CQRS): "for most systems CQRS adds risky complexity" — premature adoption is an anti-pattern; delayed adoption when pressure exists is the right move
- Theme 8: Implementation complexity must be justified by specific pressures — implies pressures change over time as scale increases

**Contradicted by**: none

**Caveats**: Sources don't provide specific monitoring thresholds (e.g., "when request rate exceeds X, reconsider architecture"). Gap G002 notes performance benchmarking is sparse. Claim synthesizes the principle but lacks quantitative guidance.

**Answers**: Q7 (Practical considerations — when to refactor)

---

## Claims map

| Research question | Claims | Confidence | Notes |
|-------------------|--------|------------|-------|
| Q1: What are the 8 patterns? | C1, C7 | strong | All 8 covered in sources; MVC ambiguity clarified |
| Q2: How to implement each? | C8 | strong | Uniform interface principle; detailed in sources S001-S010 |
| Q3: When to apply each? | C2, C4 | strong | Pressure-based selection; testability driver |
| Q4: What are the tradeoffs? | C6 | moderate | Consistency/availability well-covered; performance gaps (G002) |
| Q5: How do patterns combine? | C3 | strong | Combination necessity established |
| Q6: What are anti-patterns? | C5, C9 | moderate/strong | Conceptual understanding strong; detection gaps (G003) |
| Q7: Practical guidance? | C2, C9 | strong | Pressure justification and monitoring covered |

**All Q-numbers answered.** No unanswered questions. Confidence moderate or better on all claims.

---

**Synthesis phase complete.** 9 claims written (7 strong confidence, 2 moderate confidence). All 7 research questions answered. Ready for narrative and output phase.

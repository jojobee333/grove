# Themes — Architectural Patterns Research

Themes are patterns that emerge across multiple independent sources. Single-source observations stay in source notes.

## Theme 1: Separation of concerns is the foundational architectural principle

**Confidence**: high
**Supported by**: 
- S001 (Fowler Architecture Guide): "One of the most common ways to modularize an information-rich program is to separate it into three broad layers: presentation (UI), domain logic (aka business logic), and data access"
- S004 (Cockburn Hexagonal): "One of the great bugaboos of software applications over the years has been infiltration of business logic into the user interface code" — the inside/outside boundary prevents this
- S007 (Fowler CQRS): "use a different model to update information than the model you use to read information" — separation of command and query responsibilities
- S010 (ASP.NET MVC): "This pattern helps to achieve separation of concerns... it's easier to code, debug, and test something (model, view, or controller) that has a single job"

Every major pattern examined is fundamentally a strategy for separating concerns — whether that's MVC separating presentation from domain logic, Hexagonal separating application core from external dependencies, CQRS separating reads from writes, or Pipes and Filters separating processing steps. The specific boundaries differ, but the principle is universal.

---

## Theme 2: Pattern misuse causes productivity drag and project risk

**Confidence**: high
**Supported by**:
- S006 (Azure Antipatterns): "Antipatterns often start as reasonable designs that work in testing or at low scale, but they degrade reliability or performance as load increases"
- S007 (Fowler CQRS): "While I have come across successful uses of CQRS, so far the majority of cases I've run into have not been so good, with CQRS seen as a significant force for getting a software system into serious difficulties"
- S010 (ASP.NET MVC): "Controllers shouldn't be overly complicated by too many responsibilities" — warns against anti-pattern of bloated controllers

Multiple sources emphasize that applying patterns incorrectly or prematurely is worse than not using them. Fowler's CQRS warning is particularly stark: "majority of cases... have not been so good" with "significant drag on productivity, adding an unwarranted amount of risk to the project." Azure's antipattern catalog shows how patterns degrade when misapplied at scale.

---

## Theme 3: Testability is a primary driver of architectural decisions

**Confidence**: high
**Supported by**:
- S004 (Cockburn Hexagonal): Core intent includes "to be developed and tested in isolation from its eventual run-time devices and databases" — testability is explicit in pattern name "Ports and Adapters" where adapters can be swapped for test doubles
- S010 (ASP.NET MVC): "The framework's use of interfaces and dependency injection make it well-suited to unit testing" and "This separation allows the model to be built and tested independent of the visual presentation"
- S008 (Richardson Saga): Implementation examples include extensive test adapter discussion

Hexagonal Architecture's FIT test examples and mock database stages show testability as a first-class design goal. MVC's dependency injection and model independence enable isolated testing. The pattern choices aren't just about runtime structure — they're about development-time verification.

---

## Theme 4: Patterns frequently require combination, not isolation

**Confidence**: high
**Supported by**:
- S002 (Azure patterns): "Pair Retry with Circuit Breaker so that an application retries transient faults but stops retrying when a fault persists"
- S007 (Fowler CQRS): "CQRS naturally fits with some other architectural patterns" — task-based UI, event-based programming, Event Sourcing, eventual consistency, DDD
- S008 (Richardson Saga): "In order to be reliable, a service must atomically update its database and publish a message/event... must use one of the patterns" (Event Sourcing or Transactional Outbox)
- S005 (Fowler Repository): "Works on top of Data Mapper pattern — Repository is the query interface, Data Mapper handles the actual persistence mechanics"

Real systems rarely implement a single pattern. Saga pattern *requires* Event Sourcing or Transactional Outbox for atomicity. CQRS pairs with Event Sourcing for write-side modeling. Repository builds on Data Mapper. Azure explicitly documents pattern pairing strategies. The architectural question isn't "which pattern?" but "which combination?"

---

## Theme 5: Bounded context application prevents system-wide over-engineering

**Confidence**: medium
**Supported by**:
- S007 (Fowler CQRS): "CQRS should only be used on specific portions of a system (a BoundedContext in DDD lingo) and not the system as a whole"
- S004 (Cockburn Hexagonal): Weather system example shows four natural ports — suggests patterns emerge from specific subsystem needs, not universal application

Fowler's CQRS bounded context warning is explicit: don't apply system-wide. Hexagonal's port count guidance ("My selection tends to favor a small number, two, three or four ports") suggests patterns should fit the specific subsystem's external interactions, not be imposed uniformly. **Complicated by**: Only two sources directly address this (medium confidence), though the principle is implied in others. More evidence would strengthen this theme.

---

## Theme 6: Uniform interfaces enable independent component evolution

**Confidence**: high
**Supported by**:
- S009 (Hohpe Pipes and Filters): "Because all component use the same external interface they can be composed into different solutions by connecting the components to different pipes. We can add new filters, omit existing ones or rearrange them into a new sequence -- all without having to change the filters themselves"
- S004 (Cockburn Hexagonal): "For each external device there is an adapter that converts the API definition to the signals needed by that device and vice versa" — uniform port interface allows adapter swapping
- S005 (Fowler Repository): "Client objects construct query specifications declaratively and submit them to Repository" — repository abstracts data access behind uniform collection-like interface

Pipes and Filters' composability through identical input/output interfaces, Hexagonal's swappable adapters through ports, and Repository's collection-like abstraction all demonstrate the same principle: uniform interfaces decouple components and enable independent evolution. The filter, adapter, or data mapper can change implementation without affecting clients.

---

## Theme 7: Distributed system patterns trade consistency for availability

**Confidence**: medium
**Supported by**:
- S008 (Richardson Saga): "Lack of isolation means that there's risk that the concurrent execution of multiple sagas and transactions can use data anomalies. Consequently, a saga developer must typical use countermeasures"
- S007 (Fowler CQRS): Pattern enables "eventual consistency" as a pattern combination
- S002 (Azure Event Sourcing): "Use an append-only store to record a full series of events" — implies eventual consistency model

Saga pattern explicitly trades ACID transaction isolation for availability through compensating transactions. CQRS read-side is eventually consistent. Event Sourcing builds eventual consistency into its core model. **Complicated by**: Not all patterns make this trade (MVC, Repository, Pipeline don't involve distributed consistency). This theme applies specifically to distributed/microservice patterns.

---

## Theme 8: Implementation complexity must be justified by specific pressures

**Confidence**: high
**Supported by**:
- S007 (Fowler CQRS): "for most systems CQRS adds risky complexity" — only justified by "complex domains" OR "big disparity between reads and writes"
- S008 (Richardson Saga): Necessary when "Database per Service pattern" is in use and "2PC is not an option" — complexity justified by microservice constraints
- S006 (Azure Antipatterns): "Sometimes an application inherits a design that worked on-premises, but doesn't scale in the cloud" — pattern choice changes with pressures

Patterns aren't universally good — they're responses to specific forces. CQRS complexity is only justified by domain complexity or read/write disparity. Saga complexity is only justified by microservice decomposition. Azure's antipattern catalog shows patterns that work in one context fail in another (on-prem vs cloud). The architectural decision must match the actual system pressures, not abstract "best practices."

---

**Analysis complete.** 8 high-confidence themes, covering pattern principles (separation, testability, composability), application guidance (bounded contexts, justified complexity, pattern combinations), and distributed system tradeoffs.

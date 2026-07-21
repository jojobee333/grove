## Citation block
- **ID**: S007
- **Title**: CQRS (Command Query Responsibility Segregation)
- **Author / org**: Martin Fowler
- **URL**: https://martinfowler.com/bliki/CQRS.html
- **Date published**: 2011-07-14
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Martin Fowler is a recognized authority on software architecture patterns
- **Publication credibility**: high — Widely cited foundational article on CQRS pattern
- **Methodology disclosed**: yes — Pattern first described by Greg Young, Fowler's analysis based on observed implementations
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
Definitive article on CQRS pattern with strong cautionary guidance. Core concept: "use a different model to update information than the model you use to read information" by splitting into Command and Query sides. **Critical warning**: "for most systems CQRS adds risky complexity" and should only be applied to specific bounded contexts, not system-wide. Identifies two valid use cases (complex domains, high read/write disparity) but emphasizes that misuse causes productivity drag and risk.

## Key points
- **Pattern definition**: "Split that conceptual model into separate models for update and display, which it refers to as Command and Query respectively"
- **Strong warning against overuse**: "Like any pattern, CQRS is useful in some places, but not in others... CQRS is a significant mental leap for all concerned, so shouldn't be tackled unless the benefit is worth the jump"
- **Failure cases common**: "While I have come across successful uses of CQRS, so far the majority of cases I've run into have not been so good, with CQRS seen as a significant force for getting a software system into serious difficulties"
- **Bounded context application**: "CQRS should only be used on specific portions of a system (a BoundedContext in DDD lingo) and not the system as a whole"
- **Valid use case 1 (complex domains)**: "A few complex domains may be easier to tackle by using CQRS... such suitability for CQRS is very much the minority case. Usually there's enough overlap between the command and query sides that sharing a model is easier"
- **Valid use case 2 (performance)**: "CQRS allows you to separate the load from reads and writes allowing you to scale each independently. If your application sees a big disparity between reads and writes this is very handy"
- **Pattern combinations**: "CQRS naturally fits with some other architectural patterns" — task-based UI, event-based programming, Event Sourcing, eventual consistency, EagerReadDerivation, EventPosters, Domain-Driven Design
- **Risk assessment**: "You can easily chop off important bits if you mishandle it... I've certainly seen cases where it's made a significant drag on productivity, adding an unwarranted amount of risk to the project"

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Success rate observation | "majority of cases... have not been so good" | Fowler's empirical observation across multiple projects |
| Suitability | "very much the minority case" | CQRS-suitable domains are rare |

## Questions this source addresses
- Q1: Pattern Structure & Intent (CQRS command/query separation with diagrams)
- Q3: Application Criteria (two specific valid use cases: complex domains OR high read/write disparity — with strong warnings that most systems don't qualify)
- Q4: Tradeoffs & Costs (mental leap, complexity increase, productivity drag in majority of cases, risk of serious difficulties)
- Q5: Pattern Interactions (pairs well with Event Sourcing, task-based UI, DDD, eventual consistency, event collaboration)
- Q6: Anti-pattern Recognition (applying CQRS to CRUD-suited systems, applying system-wide instead of bounded context, premature optimization)

## Connections to other sources
- Originated by: Greg Young (referenced)
- Pairs with: S002 (Azure) Event Sourcing pattern
- Context: Should be used within DDD Bounded Contexts (S005 Repository often used in same DDD systems)

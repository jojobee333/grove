## Citation block
- **ID**: S018
- **Title**: CQRS (Command Query Responsibility Segregation)
- **Author / org**: Martin Fowler
- **URL**: https://martinfowler.com/bliki/CQRS.html
- **Date published**: 2011-07-14
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Martin Fowler, renowned software architect
- **Publication credibility**: high — authoritative architecture patterns reference
- **Methodology disclosed**: yes — clear explanation with diagrams and tradeoff analysis
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
CQRS pattern separates the conceptual model into distinct Command (update) and Query (read) models when CRUD approach becomes limiting. Addresses pressure of complex domains where single model serves neither reads nor writes well. Warns this is risky complexity that should only be applied to specific bounded contexts, not whole systems — "the majority of cases I've run into have not been so good, with CQRS seen as a significant force for getting a software system into serious difficulties." Fits naturally with Event Sourcing, eventual consistency, task-based UI, and Event Collaboration.

## Key points
- **Core pressure**: "For many problems, particularly in more complicated domains, having the same conceptual model for commands and queries leads to a more complex model that does neither well"
- **Separate models**: "Different object models, probably running in different logical processes, perhaps on separate hardware"
- **Database options**: Shared database OR separate databases (query-side becomes ReportingDatabase)
- **Natural fits**: Task-based UI, Event Sourcing, Event Collaboration, Eventual Consistency, EagerReadDerivation, EventPosters/MemoryImages, Domain-Driven Design
- **When to use**: "Only on specific portions of a system (BoundedContext) not the system as a whole"
- **Two benefits**: 1) Few complex domains easier with CQRS (minority case), 2) High performance with read/write disparity (scale independently)
- **Warning**: "Should be very cautious... many information systems fit well with CRUD... adding CQRS can add significant complexity, drag on productivity, unwarranted risk"
- **Originated by**: Greg Young (first described the approach)
- **Alternative**: For demanding queries without full CQRS, use ReportingDatabase instead

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Success rate | Minority | "Majority of cases... not been so good" |
| Applicability | Bounded Contexts only | "Should only be used on specific portions of a system" |

## Questions this source addresses
- Q5: What are critical distributed systems patterns and what failure modes/scale pressures do they address?
- Meta: Pattern overuse — explicit warning about applying patterns inappropriately
- Meta: Pressure-first analysis — only justified when CRUD model insufficient for complex domain OR read/write scale disparity

## Connections to other sources
- Complements: S003 (Azure Cloud Design Patterns) — CQRS appears there
- Supports: Pressure-first lens — clear justification threshold (complex domain OR performance) and warning against overuse
- References: Greg Young (originator), Udi Dahan, Domain-Driven Design
- Foundation for: Understanding when NOT to apply a pattern

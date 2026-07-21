## Citation block
- **ID**: S005
- **Title**: Repository Pattern
- **Author / org**: Edward Hieatt and Rob Mee (documented by Martin Fowler)
- **URL**: https://martinfowler.com/eaaCatalog/repository.html
- **Date published**: 2003-03-05
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Part of Patterns of Enterprise Application Architecture by Martin Fowler, pattern documented by Edward Hieatt and Rob Mee
- **Publication credibility**: high — PoEAA is a widely-cited reference work for enterprise patterns
- **Methodology disclosed**: yes — Pattern harvested from enterprise applications with complex domain models
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
The Repository pattern "mediates between the domain and data mapping layers using a collection-like interface for accessing domain objects." Provides an abstraction layer over data mapping to minimize duplicate query logic and achieve clean separation between domain and data layers. Treats persistence as an in-memory collection from the domain's perspective, with the Repository handling database operations behind the scenes.

## Key points
- **Pattern intent**: "Mediates between the domain and data mapping layers... acting like an in-memory domain object collection"
- **When to use**: "A system with a complex domain model often benefits from a layer... that isolates domain objects from details of the database access code... becomes more important when there are a large number of domain classes or heavy querying"
- **Query construction**: "Client objects construct query specifications declaratively and submit them to Repository for satisfaction" — moves query logic out of domain objects
- **Clean separation**: "Repository also supports the objective of achieving a clean separation and one-way dependency between the domain and data mapping layers"
- **Complementary pattern**: Works on top of Data Mapper pattern — Repository is the query interface, Data Mapper handles the actual persistence mechanics
- **DDD connection**: "You can also find a good write-up of this pattern in Domain Driven Design" — Eric Evans' book provides expanded treatment

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Pattern publication year | 2003 | Patterns of Enterprise Application Architecture |

## Questions this source addresses
- Q1: Pattern Structure & Intent (Repository pattern core structure)
- Q2: Implementation Guidance (brief — full details in PoEAA Chapter 13)
- Q3: Application Criteria (complex domain models, large number of domain classes, heavy querying)
- Q4: Tradeoffs & Costs (abstraction layer overhead vs query logic consolidation benefit)
- Q5: Pattern Interactions (builds on Data Mapper pattern, commonly used with DDD patterns)

## Connections to other sources
- Builds on: S001 (Fowler) Data Mapper pattern
- Related to: S004 (Cockburn) Hexagonal — Repository is often a secondary port adapter in hexagonal architecture
- Extended in: Domain Driven Design by Eric Evans (referenced but not yet sourced)

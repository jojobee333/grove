## Citation block
- **ID**: S002
- **Title**: Cloud Design Patterns
- **Author / org**: Microsoft Azure Architecture Center
- **URL**: https://learn.microsoft.com/en-us/azure/architecture/patterns/
- **Date published**: Updated 2026-06-03
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Microsoft Azure Architecture Center maintained by Microsoft architects and engineers
- **Publication credibility**: high — Official Microsoft documentation, updated regularly, used by enterprise architects globally
- **Methodology disclosed**: yes — patterns harvested from Azure production systems and Well-Architected Framework
- **Conflicts of interest**: possible — Azure-oriented examples, but patterns are technology-agnostic
- **Overall credibility**: high

## Summary
Comprehensive catalog of 40+ cloud design patterns covering reliability, security, cost optimization, operational excellence, and performance. Includes detailed coverage of CQRS, Event Sourcing, Saga, Gateway patterns (Routing, Aggregation, Offloading), Repository pattern implications, and anti-pattern recognition. Each pattern includes problem statement, solution, implementation considerations, and Azure-specific examples.

## Key points
- **CQRS pattern**: "Separate operations that read data from those that update data by using distinct interfaces" — optimizes for Performance Efficiency pillar
- **Event Sourcing**: "Use an append-only store to record a full series of events that describe actions taken on data in a domain" — supports Reliability and Performance Efficiency
- **Saga pattern**: "Manage data consistency across microservices in distributed transaction scenarios" — builds on Compensating Transaction pattern for distributed reliability
- **Gateway patterns** (three variants): Gateway Routing ("Route requests to multiple services by using a single endpoint"), Gateway Aggregation ("aggregate multiple individual requests into a single request"), Gateway Offloading ("Offload shared or specialized service functionality to a gateway proxy")
- **Combining patterns**: "Pair Retry with Circuit Breaker so that an application retries transient faults but stops retrying when a fault persists"
- **Anti-patterns catalog**: "Antipatterns often start as reasonable designs that work in testing or at low scale, but they degrade reliability or performance as load increases" — includes link to full anti-patterns catalog

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Pattern count | 40+ patterns | Full catalog covering distributed system concerns |
| Pillar coverage | 5 pillars | Reliability, Security, Cost Optimization, Operational Excellence, Performance Efficiency |

## Questions this source addresses
- Q1: Pattern Structure & Intent (CQRS, Event Sourcing, Saga, Gateway patterns)
- Q2: Implementation Guidance (detailed implementation sections for each pattern)
- Q3: Application Criteria (each pattern lists when to use it and problem it solves)
- Q4: Tradeoffs & Costs (each pattern includes considerations and trade-offs)
- Q5: Pattern Interactions (explicit guidance on combining patterns, e.g., Retry + Circuit Breaker, Gateway layering)
- Q6: Anti-pattern Recognition (dedicated anti-patterns catalog linked)

## Connections to other sources
- Agrees with: S001 (Fowler) on layering and separation of concerns
- Complements: S003 for messaging patterns (Enterprise Integration Patterns)
- Extends: Fowler's work with cloud-specific pattern implementations

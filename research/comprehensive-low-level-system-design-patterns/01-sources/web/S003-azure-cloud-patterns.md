## Citation block
- **ID**: S003
- **Title**: Cloud Design Patterns - Azure Architecture Center
- **Author / org**: Microsoft Learn / Azure Architecture Center
- **URL**: https://learn.microsoft.com/en-us/azure/architecture/patterns/
- **Date published**: Continuously updated (last updated 2026-06-03)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: High — Microsoft Azure Architecture team with production cloud experience
- **Publication credibility**: High — Official Microsoft documentation, used in production at scale
- **Methodology disclosed**: Yes — Each pattern linked to Well-Architected Framework pillars with explicit tradeoffs
- **Conflicts of interest**: Low — While Microsoft-authored, patterns are technology-agnostic and widely applicable
- **Overall credibility**: High

## Summary
Comprehensive catalog of cloud design patterns organized by Well-Architected Framework pillars (Reliability, Security, Cost Optimization, Operational Excellence, Performance Efficiency). Patterns address distributed system challenges with emphasis on when to apply each pattern, composition strategies, and tradeoff analysis. Includes specific distributed systems and resilience patterns crucial for the research scope.

## Key points
- **Circuit Breaker** — "Handle faults that might take a variable amount of time to fix when connecting to remote service or resource" — Reliability + Performance
- **Bulkhead** — "Isolate elements of an application into pools so that if one fails, the others continue to function" — Reliability + Security + Performance
- **Retry** — "Enable applications to handle anticipated temporary failures by retrying failed operations" — Reliability
- **Cache-Aside** — "Load data on demand into a cache from a data store" — Reliability + Performance
- **Event Sourcing** — "Use an append-only store to record full series of events that describe actions taken on data in a domain" — Reliability + Performance
- **CQRS** — "Separate operations that read data from those that update data by using distinct interfaces" — Performance Efficiency
- **Saga** — "Manage data consistency across microservices in distributed transaction scenarios" — Reliability
- **Compensating Transaction** — "Undo work performed by a sequence of steps that collectively form an eventually consistent operation" — Reliability
- Pattern catalog explicitly emphasizes **tradeoffs** and **when to apply** each pattern
- **Combining patterns** section shows composition strategies (e.g., Retry + Circuit Breaker)
- Anti-patterns documented separately — practices to avoid

## Data and statistics
| Pattern | Well-Architected Pillars | Distributed Systems Scope |
|---------|-------------------------|---------------------------|
| Circuit Breaker | Reliability, Performance | Failure handling in service calls |
| Bulkhead | Reliability, Security, Performance | Isolation and fault containment |
| Retry | Reliability | Transient fault recovery |
| Cache-Aside | Reliability, Performance | Data access optimization |
| Event Sourcing | Reliability, Performance | Event-driven state management |
| CQRS | Performance | Read/write separation at scale |
| Saga | Reliability | Distributed transaction coordination |
| Compensating Transaction | Reliability | Rollback in distributed operations |

## Questions this source addresses
- Q5: Distributed systems patterns — covers Circuit Breaker, Bulkhead, Retry (Retry/Backoff), Cache-Aside, Event Sourcing, CQRS, Saga directly (7 of 8 patterns)
- Provides pressure-first lens: each pattern labeled with specific pressures it addresses
- Addresses pattern composition explicitly
- CAP implications discussed through consistency patterns

## Connections to other sources
- Builds on foundational patterns from Fowler's distributed systems catalog
- Complements with cloud-native implementation context
- Provides modern production usage examples

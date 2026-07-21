## Citation block
- **ID**: S005
- **Title**: Event-driven architecture style - Azure Architecture Center
- **Author / org**: Microsoft
- **URL**: https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven
- **Date published**: Last updated 2025-03-07
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Microsoft Azure architecture team
- **Publication credibility**: high — official Microsoft documentation
- **Methodology disclosed**: yes — references specific Azure services, patterns
- **Conflicts of interest**: possible (Microsoft cloud vendor) — but content appears technology-agnostic in principles
- **Overall credibility**: high

## Summary
Comprehensive guide to event-driven architecture covering two primary topologies (broker and mediator), two models (publish-subscribe and event streaming), four consumer patterns (simple processing, correlation, complex event processing, stream processing), and eight major challenges (delivery guarantees, eventual consistency, ordering, coordination, error handling, data loss, observability, event schema evolution).

## Key points
- **Definition**: "Events are delivered in near real time. Producers are decoupled from consumers. Consumers are also decoupled from each other."
- **Publish-subscribe model**: "Infrastructure tracks subscriptions. Events are sent to subscribers but not stored in durable log. New subscribers don't see past events."
- **Event streaming model**: "Events written to log. Events strictly ordered within partition, durable. Clients can read from any part of stream, can join at any time, can replay events."
- **Consumer patterns**: Simple event processing (immediate action), Basic correlation (track discrete events), Complex event processing (analyze series, identify patterns), Event stream processing (pipeline with stream processors)
- **Broker topology**: "Components broadcast events to entire system. Others act on or ignore events. No central coordination. Highly decoupled, scalable, responsive, but risky for distributed transactions and data inconsistency."
- **Mediator topology**: "Event mediator manages and controls flow. Maintains state, manages error handling, restart capabilities. More control, better error handling, potentially better consistency. Increased coupling, mediator can become bottleneck."
- **Key challenges**: Guaranteed delivery (especially IoT), Eventual consistency (different parts of system have different view during window), Processing in order/exactly once (multiple instances), Message coordination across services, Asynchronous error handling, Data loss prevention, Observability across decoupled components, Request-response pattern implementation
- **When to use**: Multiple subsystems process same events, Real-time processing with minimum lag, Complex event processing (pattern matching, aggregation over time windows), High volume/velocity (IoT)
- **When NOT to use**: Simple request-response workflows meet latency/throughput, Strong consistency required across services, Team lacks distributed asynchronous systems experience

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Deployment models | 2 main models | Publish-subscribe and Event streaming |
| Consumer patterns | 4 patterns | Simple, correlation, complex, stream processing |
| Topologies | 2 primary | Broker and mediator |

## Questions this source addresses
- Q3: What are the defining characteristics and core principles of event-driven architecture, and what are its benefits and challenges?
- Q6: What are the key decision criteria for selecting event-driven architecture?

## Connections to other sources
- Agrees with: S002 (event-driven as pub-sub for real-time processing)
- Agrees with: S003 (Martin Fowler on event patterns)
- Contradicts: (none yet)
- Extends: Provides comprehensive operational details on topologies, consumer patterns, challenges
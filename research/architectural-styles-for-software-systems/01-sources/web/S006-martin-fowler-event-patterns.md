## Citation block
- **ID**: S006
- **Title**: What do you mean by "Event-Driven"?
- **Author / org**: Martin Fowler
- **URL**: https://martinfowler.com/articles/201701-event-driven.html
- **Date published**: 2017-02-07
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Martin Fowler (same as S003)
- **Publication credibility**: high — martinfowler.com
- **Methodology disclosed**: yes — references ThoughtWorks summit, IEEE columns, Ralph Johnson
- **Conflicts of interest**: none identified
- **Overall credibility**: high

## Summary
Foundational article differentiating four distinct event patterns that are often conflated: Event Notification (notify of state change, low coupling), Event-Carried State Transfer (push state copies to consumers, resilience but complexity), Event Sourcing (record state changes as events, rebuild state by replay), and CQRS (separate read/write models). Warns against confusing these patterns and emphasizes each has specific use cases and tradeoffs.

## Key points
- **Event Notification**: "System sends event messages to notify other systems of change. Source doesn't care about response. Low coupling. Can become problematic if logical flow runs over various notifications — hard to see flow, hard to debug."
- **Passive-aggressive command trap**: "Event used as command. Source expects recipient to carry out action but styles message as event instead."
- **Event-Carried State Transfer**: "Update clients so they don't need to contact source system. Client updates own copy of data. Greater resilience (works if source unavailable), reduced latency (no remote call), reduced load. But more data schlepped, more copies, more complexity on receiver."
- **Event Sourcing**: "Record state change as event. Rebuild system state by reprocessing events. Event store becomes principal source of truth. System state is purely derived. NOT necessarily asynchronous (git is synchronous example)."
- **Common mistake**: "Assuming everyone using event-sourced system should understand and access event log. But knowledge can be limited — processing can use working copy. Multiple working copies with different schema possible. Clear separation between domain processing and deriving working copy."
- **CQRS**: "Separate data structures for reading and writing. NOT inherently about events. Often combined with event patterns. Justification: in complex domains, single model for reads and writes gets too complicated. Gain must balance against additional complexity of separate models."
- **Confusion warning**: "Core problem is confusing the different patterns. One project claimed event sourcing disaster — but actually confused event-sourcing with CQRS. Another blamed asynchronous communications (complexity-booster) — not necessary part of either pattern."

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Pattern count | 4 distinct patterns | Event Notification, Event-Carried State Transfer, Event Sourcing, CQRS |

## Questions this source addresses
- Q3: What are the defining characteristics of event-driven architecture (actually 4 separate patterns)?
- Q6: What are the key decision criteria (understanding which pattern you need)?

## Connections to other sources
- Agrees with: S005 (complexity of event-driven systems)
- Contradicts: Common misconception that all event patterns are the same thing
- Extends: S005 (provides pattern taxonomy and historical context from 2006-2017)
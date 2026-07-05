## Citation block
- **ID**: S013
- **Title**: Pattern: Saga
- **Author / org**: Chris Richardson (Microservices.io)
- **URL**: https://microservices.io/patterns/data/saga.html
- **Date published**: Ongoing (updated 2024-03-20)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Chris Richardson, creator of original CloudFoundry, author of Microservices Patterns book
- **Publication credibility**: high — authoritative microservices pattern catalog, referenced in industry  
- **Methodology disclosed**: yes — choreography vs. orchestration variants with detailed examples
- **Conflicts of interest**: none (offers consulting but documentation is openly available)
- **Overall credibility**: high

## Summary
Detailed explanation of the Saga pattern for maintaining data consistency across microservices without distributed transactions. Describes pressure-first motivation: Database per Service pattern creates need for cross-service transactions without 2PC. Saga implements business transactions as sequence of local transactions with compensating actions for rollback. Covers two coordination styles (choreography via events, orchestration via coordinator), drawbacks (lack of isolation, no automatic rollback), and countermeasures for concurrency anomalies.

## Key points
- **Core pressure**: "Database per Service — each service has its own database. Some business transactions span multiple services so you need a mechanism to implement transactions that span services"
- **Forces**: "2PC is not an option" — distributed transactions don't scale in microservices
- **Two coordination approaches**: Choreography (event-driven, decentralized) vs. Orchestration (central coordinator)
- **Lack of automatic rollback**: "A developer must design compensating transactions that explicitly undo changes made earlier" — contrasts with ACID rollback
- **Lack of isolation** (I in ACID): "Concurrent execution of multiple sagas can cause data anomalies... typical countermeasures are design techniques that implement isolation"
- **Atomicity challenge**: Service must atomically update database AND publish message/event — requires Transactional Outbox or Event Sourcing patterns
- **Client communication**: Service needs way to communicate saga outcome to initiating client (sync response, polling, websocket/webhook)
- **Related patterns**: Event Sourcing, Transactional Outbox, Command-side replica, Domain Events

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Coordination styles | 2 | Choreography (events) vs. Orchestration (central coordinator) |
| Key tradeoffs | 2 major drawbacks | No automatic rollback, No isolation |

## Questions this source addresses
- Q5: What are the critical distributed systems patterns and what failure modes do they mitigate?
- Meta: Pressure-first analysis — pattern addresses specific distributed transaction pressure (maintaining consistency without 2PC)

## Connections to other sources
- Complements: S003 (Azure Cloud Design Patterns) — distributed transactions concern
- Complements: S012 (Enterprise Integration Patterns) — distributed coordination
- Supports: Pressure-first lens — clearly documents force (cross-service consistency) and constraints (no 2PC)
- References: Microservices Patterns book (Chris Richardson) for comprehensive treatment

## Citation block
- **ID**: S008
- **Title**: Pattern: Saga
- **Author / org**: Chris Richardson (Microservices.io)
- **URL**: https://microservices.io/patterns/data/saga.html
- **Date published**: Updated 2025-06-26 (Microservices Patterns 2nd edition context)
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Chris Richardson is creator of microservices.io, author of Microservices Patterns book, original CloudFoundry.com architect
- **Publication credibility**: high — Microservices.io is widely referenced authoritative source for microservice patterns
- **Methodology disclosed**: yes — Pattern harvested from microservices implementations, book includes example applications and frameworks (Eventuate Tram Sagas)
- **Conflicts of interest**: possible — Chris Richardson is founder of Eventuate.io platform that implements Saga pattern
- **Overall credibility**: high

## Summary
Comprehensive treatment of Saga pattern for managing distributed transactions across microservices. Core problem: "Database per Service pattern" makes ACID transactions impossible. Solution: "A saga is a sequence of local transactions. Each local transaction updates the database and publishes a message or event to trigger the next local transaction... If a local transaction fails... the saga executes a series of compensating transactions." Details two coordination approaches (Choreography vs Orchestration) with complete examples, trade-offs, and implementation guidance using Eventuate framework.

## Key points
- **Problem context**: "Each service has its own database. Some business transactions, however, span multiple service so you need a mechanism to implement transactions that span services... 2PC is not an option"
- **Saga definition**: "A saga is a sequence of local transactions" with compensating transactions for rollback
- **Choreography approach**: "Each local transaction publishes domain events that trigger local transactions in other services" — decentralized, event-driven
- **Orchestration approach**: "An orchestrator (object) tells the participants what local transactions to execute" — centralized coordinator
- **Example scenario**: E-commerce order creation spanning Order Service and Customer Service (credit reservation)
- **Key tradeoff - lack of rollback**: "Lack of automatic rollback - a developer must design compensating transactions that explicitly undo changes made earlier in a saga"
- **Key tradeoff - lack of isolation**: "The lack of isolation means that there's risk that the concurrent execution of multiple sagas and transactions can use data anomalies. Consequently, a saga developer must typical use countermeasures, which are design techniques that implement isolation. Moreover, careful analysis is needed to select and correctly implement the countermeasures"
- **Atomicity challenge**: "In order to be reliable, a service must atomically update its database and publish a message/event. It cannot use the traditional mechanism of a distributed transaction... must use one of the patterns" (Event Sourcing or Transactional Outbox)
- **Client communication patterns**: Three options for handling asynchronous saga outcomes: wait for completion event, polling, or async notification (websocket/webhook)

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Example implementations | 3 reference implementations | Choreography-based, Orchestration-based, Choreography+Event Sourcing variants using Eventuate frameworks |
| Book treatment | Chapter 4/section 4.3 | Microservices Patterns book deep-dive on countermeasures for isolation |

## Questions this source addresses
- Q1: Pattern Structure & Intent (Saga pattern with choreography vs orchestration variants, detailed diagrams)
- Q2: Implementation Guidance (complete e-commerce order example, Eventuate framework usage, three reference implementations on GitHub)
- Q3: Application Criteria (when Database per Service pattern is in use and cross-service transactions needed, when 2PC is not an option)
- Q4: Tradeoffs & Costs (lack of automatic rollback requires compensating transaction design, lack of isolation requires countermeasures and careful analysis, atomicity challenges require Event Sourcing or Transactional Outbox)
- Q5: Pattern Interactions (requires Event Sourcing or Transactional Outbox for atomicity, pairs with Aggregates and Domain Events for choreography, Command-side replica as alternative, links to CQRS)
- Q7: Practical Examples (complete e-commerce order creation scenario with Order Service and Customer Service interaction, three GitHub reference implementations)

## Connections to other sources
- Depends on: S002 (Azure) Event Sourcing pattern for atomicity
- Complements: S007 (Fowler) CQRS — Richardson's virtual bootcamp teaches Saga + CQRS together
- Related to: S002 (Azure) Compensating Transaction pattern (foundation for Saga rollback)

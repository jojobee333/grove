## Citation block
- **ID**: S002
- **Title**: Architecture styles - Azure Architecture Center
- **Author / org**: Microsoft
- **URL**: https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/
- **Date published**: Unknown (last updated 2025-10-14)
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Microsoft Azure architecture team
- **Publication credibility**: high — official Microsoft documentation, part of Azure Architecture Center
- **Methodology disclosed**: yes — references Azure Well-Architected Framework, Cloud Adoption Framework
- **Conflicts of interest**: possible (Microsoft cloud vendor) — but content appears balanced and technology-agnostic in principles
- **Overall credibility**: high

## Summary
Comprehensive guide covering seven major architecture styles (N-tier, Web-Queue-Worker, Microservices, Event-driven, Big data, Big compute) with visual diagrams, benefits/drawbacks, and decision criteria. Defines architecture style as "family of architectures sharing specific characteristics" and emphasizes that styles impose constraints that guide design. Includes comparison matrix showing how each style manages dependencies and suitable domain types.

## Key points
- **Architecture definition**: "Family of architectures that share specific characteristics. Styles place constraints on design that guide the 'shape' of an architecture."
- **N-tier**: "Traditional architecture for enterprise applications. Divides application into logical layers and physical tiers. Each layer has specific responsibility. Well-suited for migrating existing layered applications."
- **Web-Queue-Worker**: "Web front end handles HTTP requests, worker performs resource-intensive tasks, queue provides asynchronous decoupling. Ideal for relatively simple domains with resource-intensive processing."
- **Microservices**: "Decomposes applications into small, autonomous services. Each service implements single business capability, is self-contained with own data storage. Enables team autonomy and frequent updates but introduces complexity."
- **Event-driven**: "Uses publish-subscribe model. Event producers generate streams, consumers respond in near real-time. Producers and consumers decoupled through event brokers. Excels in real-time processing scenarios (IoT, financial trading)."
- **Big data**: "Handles data too large/complex for traditional databases. Components for data storage (data lakes), batch processing, stream processing, analytical stores. Essential for massive datasets and predictive analytics."
- **Big compute**: "Large-scale workloads requiring hundreds/thousands of cores. Work split into discrete tasks (embarrassingly parallel) or tightly coupled requiring high-speed interconnects. Used for simulations, modeling, rendering."
- **Constraints create benefits**: "When you adhere to constraints, you gain desirable properties (e.g., independent deployment, fault isolation in microservices)"
- **Trade-offs**: "Each style has trade-offs. No single style is best for all scenarios. Common challenges: complexity, asynchronous messaging, eventual consistency, interservice communication, manageability."
- **Selection criteria**: "Start by identifying business drivers and architecture characteristics (nonfunctional requirements). Prioritize: time to market → maintainability, testability, reliability. Budget constraints → feasibility, simplicity."

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Architecture style count | 7 major styles | Commonly found in cloud applications |

## Questions this source addresses
- Q1: What are the defining characteristics and core principles of monolithic architecture (N-tier variant)?
- Q2: What are the defining characteristics of microservices?
- Q3: What are the defining characteristics of event-driven architecture?
- Q4: What are layered (n-tier) architectures?
- Q6: What are the key decision criteria for selecting between different architectural styles?

## Connections to other sources
- Agrees with: S001 (microservices benefits/challenges)
- Contradicts: (none yet)
- Extends: S001 (provides broader style comparison and visual diagrams)

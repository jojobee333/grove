## Citation block
- **ID**: S003
- **Title**: Enterprise Integration Patterns
- **Author / org**: Gregor Hohpe and Bobby Woolf
- **URL**: https://www.enterpriseintegrationpatterns.com/
- **Date published**: 2003 (book), site maintained ongoing
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Gregor Hohpe is recognized authority on enterprise integration, former Google architect, author of multiple pattern books
- **Publication credibility**: high — The book "Enterprise Integration Patterns" is considered the definitive work on integration patterns, widely cited and taught
- **Methodology disclosed**: yes — Patterns harvested from proven solutions in messaging systems, ESB implementations, and distributed architectures
- **Conflicts of interest**: none — Technology-independent pattern language
- **Overall credibility**: high

## Summary
Definitive pattern language of 65 integration patterns for asynchronous messaging and distributed systems. Provides technology-independent vocabulary and visual notation for integration solutions. Covers messaging patterns, pipeline architectures, and orchestration patterns. Site includes modern examples for serverless (AWS Step Functions, GCP Workflows) and microservices architectures, demonstrating pattern applicability across 20 years of technology evolution.

## Key points
- **Pattern catalog scope**: "pattern language consisting of 65 integration patterns helps developers design and build distributed applications or integrate existing ones"
- **Technology independence**: "patterns provide a technology-independent vocabulary and visual notation harvested from proven solutions to recurring problems"
- **Modern relevance**: "Cloud platforms and deployment automation have laid the foundation for a new generation of distributed systems: microservices and serverless architectures... we find the same integration patterns in those systems!"
- **Pipeline pattern foundation**: Site includes serverless Loan Broker implementations demonstrating Pipeline and Message Channel patterns in modern cloud orchestrators
- **Asynchronous messaging architecture**: "Asynchronous messaging architectures have proven to be the best strategy for enterprise integration because they allow for a loosely coupled solution that overcomes the limitations of remote communication"
- **Conversation Patterns** (work in progress): New pattern category for stateful exchanges between systems extending beyond single messages

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Pattern count | 65 integration patterns | Core catalog from original book |
| Technology longevity | 20+ years | Patterns still applicable from JMS/SOAP era to serverless/microservices |
| ESB implementations influenced | Multiple open-source projects | Apache Camel, Mule, WSO2, Oracle Service Bus, Fuse ServiceMix cited |

## Questions this source addresses
- Q1: Pattern Structure & Intent (Pipeline pattern, Message Channel, integration patterns that underpin modern architectures)
- Q2: Implementation Guidance (visual notation, modern serverless examples on AWS and GCP)
- Q3: Application Criteria (when asynchronous messaging patterns apply vs synchronous approaches)
- Q4: Tradeoffs & Costs ("asynchronous messaging is not without pitfalls... assumptions that hold true when developing single, synchronous applications are no longer valid")
- Q5: Pattern Interactions (Conversation Patterns show how messaging patterns compose for stateful exchanges)
- Q7: Practical Examples (Loan Broker serverless implementations, microservices examples)

## Connections to other sources
- Complements: S001 (Fowler) and S002 (Azure) — focuses on messaging/integration layer while those focus on application structure
- Foundation for: Many patterns in S002 (Azure) build on messaging concepts from this source

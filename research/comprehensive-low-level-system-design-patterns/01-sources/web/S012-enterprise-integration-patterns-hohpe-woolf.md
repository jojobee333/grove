## Citation block
- **ID**: S012
- **Title**: Enterprise Integration Patterns: Designing, Building, and Deploying Messaging Solutions
- **Author / org**: Gregor Hohpe and Bobby Woolf
- **URL**: https://www.enterpriseintegrationpatterns.com/
- **Date published**: 2003 (book), site continuously updated
- **Date accessed**: 2026-06-22
- **Status**: active

## Summary
Canonical reference for integration and messaging patterns, defining 65 integration patterns with technology-independent vocabulary and visual notation. Addresses asynchronous messaging architectures for enterprise integration, covering distributed communication challenges (latency, partial failure, incompatible data models, API drift). Patterns have influenced entire generations of ESB implementations (Apache Camel, Mule, WSO2, Oracle Service Bus, Fuse ServiceMix). Site includes modern examples for microservices, serverless, and cloud platforms.

## Key points
- **65 integration patterns**: Technology-independent vocabulary for distributed application design
- **Pressure-first framing**: "Asynchronous messaging architectures have proven to be the best strategy for enterprise integration because they allow for a loosely coupled solution that overcomes the limitations of remote communication"
- **Distributed challenges addressed**: Latency, partial failures, incompatible data models, API drift, unreliability
- **Pattern influence**: "Spurred the development of a whole generation of open source Enterprise Service Bus (ESB) implementations"
- **Modern relevance**: Patterns still apply to microservices, serverless, service meshes, event buses — "Amazingly, we find the same integration patterns in those systems!"
- **Conversation patterns (work-in-progress)**: Extending to stateful exchanges, requests/responses, handshakes, authentication
- **Asynchronous messaging tradeoffs**: "Unfortunately, asynchronous messaging is not without pitfalls. Many of the assumptions that hold true when developing single, synchronous applications are no longer valid."

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Total integration patterns | 65 | Technology-independent messaging patterns |
| Pattern age | 20+ years | Still relevant in modern cloud/microservices |
| Implementation influence | Apache Camel, Mule, WSO2, etc. | Open-source ESB ecosystem |

## Questions this source addresses
- Q5: What are the critical distributed systems patterns (messaging, integration, async communication)?
- Meta: Pattern longevity — same patterns apply across technology generations (JMS/SOAP → microservices/serverless)

## Connections to other sources
- Complements: S002 (Unmesh Joshi distributed patterns) — overlapping distributed systems concern
- Complements: S011 (Circuit Breaker) — integration pattern for failure handling
- Foundation for: Understanding distributed communication pressures and messaging-based solutions

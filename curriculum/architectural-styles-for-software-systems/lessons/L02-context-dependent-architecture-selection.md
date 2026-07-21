# Context-Dependent Architecture Selection

**Module**: M01 · Foundations: Architectural Thinking
**Type**: applied
**Estimated time**: 30 minutes
**Claim**: C5 from Strata synthesis

---

## The core idea

No architectural style is universally "best." Each style optimizes for different operational characteristics (scalability, consistency, deployment independence, operational complexity) and organizational contexts (team size, maturity, domain complexity).

The "best" architecture for your system depends on **matching style tradeoffs to your specific requirements**—not following industry trends, not mimicking successful companies at different scales, and not selecting based on abstract architectural purity.

Chris Richardson's "forces" framework categorizes pressures on architecture decisions:

- **Dark Energy Forces** (favor distributed architectures): team autonomy, fast deployment, technology diversity, independent scaling
- **Dark Matter Forces** (favor monolithic architectures): simple interactions, ACID consistency, low runtime coupling, operational simplicity

Different contexts weight these forces differently, leading to different optimal architectures.

## Why it matters

This framework **prevents architectural dogmatism** ("everyone must do microservices!") and **premature complexity**. Many organizations adopt microservices because Netflix does, ignoring that Netflix operates at 1 billion+ API calls per day with hundreds of services and massive operational sophistication. Your 5-person team building a CRUD application doesn't have Netflix's scale or organizational maturity.

Context-dependent thinking empowers you to:
- **Defend simpler architectures** when appropriate (monolithic for small teams, simple domains)
- **Justify distributed architectures** when needed (microservices for large teams needing deployment independence)
- **Evolve architecture incrementally** (start monolithic, migrate to microservices when team coordination becomes a bottleneck)

## A concrete example

**Scenario 1: Small startup (5 developers, MVP product, uncertain product-market fit)**

**Context assessment**:
- Team size: 5 developers (all can understand the whole system)
- Update frequency: Daily deployments acceptable (not blocking on other teams)
- Domain complexity: Moderate (CRUD operations, some business logic)
- Scalability needs: Unknown (product unproven)
- Organizational maturity: No dedicated DevOps, limited monitoring infrastructure

**Forces analysis**:
- Dark Energy Forces (favoring distributed): Low (team is small, doesn't need independent deployment)
- Dark Matter Forces (favoring monolithic): High (want simple interactions, ACID transactions, low operational overhead)

**Recommendation**: **Monolithic or layered architecture**. Start simple, validate product-market fit, add deployment boundaries later if team grows and coordination becomes painful.

---

**Scenario 2: Enterprise product (50 developers, mature product, frequent updates, proven scale)**

**Context assessment**:
- Team size: 50 developers across 8 product teams
- Update frequency: Teams want to deploy independently multiple times per day
- Domain complexity: High (complex business rules, multiple business domains)
- Scalability needs: Known pain points (authentication service needs different scaling than file processing)
- Organizational maturity: Mature DevOps, automated deployment pipelines, distributed tracing, monitoring

**Forces analysis**:
- Dark Energy Forces (favoring distributed): High (team autonomy critical, independent scaling needed, teams want technology choice)
- Dark Matter Forces (favoring monolithic): Low (willing to accept distributed complexity for deployment independence)

**Recommendation**: **Microservices architecture**. The organizational maturity exists to handle distributed operations complexity, and the team coordination pain of a monolith at this scale justifies the investment.

---

**Scenario 3: IoT telemetry platform (real-time sensor data, millions of events/second)**

**Context assessment**:
- Team size: 15 developers
- Update frequency: Weekly deployments
- Domain complexity: Moderate (mostly data ingestion and processing)
- Scalability needs: Massive throughput (millions of events/second), need parallel processing
- Organizational maturity: Strong ops team, experience with message brokers

**Forces analysis**:
- Neither pure dark energy nor dark matter—**event-driven characteristics dominate**
- High-throughput parallel processing is the primary requirement
- Asynchronous event processing natural fit for sensor data

**Recommendation**: **Event-driven architecture**. The scalability requirements (high-throughput streaming) and data characteristics (asynchronous sensor events) are perfect fit for event-driven style, even though team size is moderate.

## Key points

- **Every architectural style optimizes for different tradeoffs**—microservices trade operational complexity for deployment independence; monoliths trade deployment independence for operational simplicity
- **Match architecture to YOUR context, not to industry trends**—Netflix's 1 billion API calls/day justifies microservices complexity; your 100 requests/day doesn't
- **Weigh Dark Energy Forces vs. Dark Matter Forces**—if team autonomy and fast deployment are critical (large teams, frequent updates), favor distributed; if simple interactions and ACID consistency matter more (small teams, complex transactions), favor monolithic
- **Architecture can evolve**—starting monolithic and migrating to microservices when justified is easier than starting microservices and consolidating; begin simple, add complexity when needed

## Go deeper

- [S001: Microservices Pattern](../../research/architectural-styles-for-software-systems/01-sources/web/S001-microservices-pattern.md) — Chris Richardson's "dark energy vs. dark matter forces" framework
- [S002: Microsoft Azure Architecture Styles](../../research/architectural-styles-for-software-systems/01-sources/web/S002-microsoft-azure-architecture-styles.md) — Decision matrix matching architectural styles to scenarios
- [Full Research Report](../../research/architectural-styles-for-software-systems/04-output/full-report.md) — Decision framework for practitioners section

---

*← [Previous lesson](./L01-coupling-and-cohesion-fundamental-differentiator.md)* · *[Next lesson](./L03-layered-architecture-technical-responsibility-slicing.md) →*

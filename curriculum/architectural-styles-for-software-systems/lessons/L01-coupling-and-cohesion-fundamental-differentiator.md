# Coupling and Cohesion: The Fundamental Architectural Differentiator

**Module**: M01 · Foundations: Architectural Thinking
**Type**: core
**Estimated time**: 25 minutes
**Claim**: C1 from Strata synthesis

---

## The core idea

Different architectural styles—monolithic, microservices, event-driven, layered—make fundamentally different tradeoffs between **coupling** and **cohesion**, and these tradeoffs determine the operational characteristics of your system.

**Coupling** is how tightly components depend on each other. High coupling means changing one component forces changes in others. Low coupling means components can evolve independently.

**Cohesion** is how well-related functionality is grouped together within a component. High cohesion means a component does one thing well. Low cohesion means a component has multiple unrelated responsibilities.

Every architectural style balances these forces differently, and understanding this tradeoff is your primary tool for architectural decision-making.

## Why it matters

When you're deciding between architectural styles for a real system, coupling and cohesion analysis gives you a concrete framework for evaluation. Instead of asking "should we do microservices?", you ask:

- **Do we need low coupling** (independent deployment, independent team ownership)? → Microservices or event-driven
- **Can we tolerate high coupling** for simpler operations? → Monolithic
- **Do we need horizontal separation** of technical concerns? → Layered

This shifts architecture selection from trend-following to engineering decision-making grounded in actual system requirements.

## A concrete example

Consider an e-commerce system with catalog, cart, checkout, and payment components:

**Monolithic approach (high coupling)**:
- All components share the same database and deploy together
- Adding a new field to the product catalog requires coordinating changes across catalog service, cart display, and checkout flow
- **Benefit**: Simple ACID transactions across all components, single deployment pipeline
- **Cost**: Cannot deploy catalog updates without redeploying checkout; one bug can take down entire system

**Microservices approach (low coupling, high cohesion)**:
- Catalog service owns product data, Cart service owns cart state, Payment service owns payment processing
- Each service has its own database (data autonomy principle) and deploys independently
- **Benefit**: Catalog team can ship updates without waiting for payment team; services scale independently
- **Cost**: No ACID transactions across services—need Saga pattern for distributed transactions; distributed operations complexity (service discovery, network failures)

**Event-driven approach (loose coupling via events)**:
- Services communicate via event broker—Catalog publishes "ProductPriceChanged" event, Cart subscribes and updates
- Producer and consumer don't know about each other directly
- **Benefit**: Even looser coupling than microservices—can add new consumers without changing producer
- **Cost**: Eventual consistency—cart price update isn't instant; event delivery guarantees add complexity

**Layered approach (horizontal coupling)**:
- Presentation layer (web UI), Business logic layer (pricing rules, cart operations), Data access layer (database queries)
- Changes ripple vertically—adding a new product field requires changes in all three layers
- **Benefit**: Clear separation of technical concerns (UI frameworks, business rules, persistence strategies)
- **Cost**: Deployment coupling—all layers deploy together; business capability changes affect multiple layers

## Key points

- **Coupling and cohesion are the fundamental tradeoffs** that differentiate architectural styles—not technology, not trends, not "best practices"
- **High coupling trades deployment independence for operational simplicity**—monoliths and layered architectures are simpler to operate but harder to evolve independently
- **Low coupling trades operational complexity for deployment independence**—microservices and event-driven enable independent deployment but require distributed systems expertise
- **There is no universally better point on the coupling/cohesion spectrum**—the right choice depends on your team size, domain complexity, and scalability needs

## Go deeper

- [S001: Microservices Pattern](../../research/architectural-styles-for-software-systems/01-sources/web/S001-microservices-pattern.md) — Chris Richardson's detailed analysis of coupling in microservices
- [S002: Microsoft Azure Architecture Styles](../../research/architectural-styles-for-software-systems/01-sources/web/S002-microsoft-azure-architecture-styles.md) — Comprehensive comparison of coupling across six architectural styles
- [S004: Monolithic Pattern](../../research/architectural-styles-for-software-systems/01-sources/web/S004-monolithic-pattern.md) — Characteristics of high-coupling monolithic architectures

---

*[Next lesson](./L02-context-dependent-architecture-selection.md) →*

# Scalability Requirements Driving Architecture Selection

**Module**: M04 · Scalability and Performance Patterns
**Type**: applied
**Estimated time**: 30 minutes
**Claim**: C3 from Strata synthesis

---

## The core idea

Architectural styles enable **qualitatively different scalability approaches**: horizontal vs. vertical, component-level vs. system-level, stateless vs. stateful. Because these scaling characteristics are fundamentally different, **scalability requirements should be a primary driver of architecture selection**, not an afterthought.

Different styles scale differently:
- **Monolithic**: vertical scaling (bigger machines) or full-application replication (all components scale together)
- **Microservices**: horizontal scaling at component-level (scale individual services independently)
- **Event-driven**: high-throughput parallel processing (scale via parallel event consumers)
- **Client-server**: server bottleneck without replication (centralized server limits scale)

Matching your actual scalability needs to architectural scaling capabilities **prevents both premature optimization (choosing microservices for scalability you don't need) and scalability ceilings (choosing monolithic when you'll need independent component scaling)**.

## Why it matters

Scalability is multi-dimensional—throughput (requests/second), latency (response time), component independence (can one component scale without others), data volume (storage growth). Different architectures excel at different dimensions.

**If you choose an architecture mismatched to your scalability needs**, you'll hit a ceiling and face expensive rewrites. Examples:
- **Monolithic** e-commerce platform where authentication needs 10x scaling but product catalog doesn't → cannot scale authentication independently, must scale entire application (wasteful)
- **Microservices** for a low-traffic internal tool → distributed complexity with no scalability benefit

This lesson gives you a **matching framework**: identify your actual scalability dimension (throughput? independent component scaling? parallel processing?), then select architecture that excels at that dimension.

## Scalability patterns by architectural style

### Monolithic Scalability: Vertical or full-application replication

**Scaling approach**:
- **Vertical**: Increase CPU/memory/disk of single server (limited by hardware ceiling, expensive at high scale)
- **Horizontal (limited)**: Replicate entire application behind load balancer—all components scale together

**Strengths**:
- Simple deployment (one artifact to replicate)
- Shared database enables ACID transactions across components
- Lower operational complexity than distributed

**Limitations**:
- **Cannot scale components independently**—if authentication is bottleneck but catalog isn't, you must still scale entire application
- Resource waste (overprovisioning components that don't need scaling)
- Database becomes bottleneck at high scale (shared state)

**When appropriate**: Low-to-moderate traffic systems where component scaling needs are similar

---

### Microservices Scalability: Independent service scaling

**Scaling approach**:
- Each service scales horizontally **independently** based on its load pattern
- Service A can have 20 instances, service B can have 2 instances

**Example (Netflix case study)**:
- **1 billion+ API calls/day to streaming API**
- Authentication service scales to 50 instances during evening peak (everyone logging in)
- Video metadata service scales to 10 instances (less traffic)
- Recommendation service scales separately based on browsing patterns
- **Each service scales only when it needs to**, resource-efficient

**Strengths**:
- Component-level scaling independence
- Resource efficiency (scale only what needs scaling)
- Resilience (one service failure doesn't take down others)

**Limitations**:
- Distributed operations complexity
- No ACID transactions across services (need Saga pattern)
- Network latency between services

**When appropriate**: Variable component load patterns, large-scale systems needing resource efficiency, teams needing deployment independence

---

### Event-Driven Scalability: High-throughput parallel processing

**Scaling approach**:
- **Horizontal scaling of event consumers**—add more consumer instances to process events in parallel
- Broker (Kafka, RabbitMQ) distributes events across consumers
- Asynchronous processing enables massive throughput

**Example (IoT telemetry platform)**:
- **Millions of sensor events/second** from smart meters, vehicles, industrial equipment
- Event broker partitions events across 100 consumer instances
- Each consumer processes events in parallel
- Throughput scales linearly with consumer count

**Strengths**:
- **Excels at high-throughput streaming** (IoT, real-time analytics, financial trading systems)
- Asynchronous processing decouples producers from consumers
- Natural fit for time-series data, event logs

**Limitations**:
- Eventual consistency (events processed asynchronously)
- Complexity in event ordering, delivery guarantees
- Harder to debug than synchronous request-response

**When appropriate**: High-throughput streaming use cases (IoT, real-time analytics, log aggregation), systems tolerating eventual consistency

---

### Client-Server Scalability: Centralized bottleneck

**Scaling approach**:
- **Vertical scaling of server** or **server replication** behind load balancer
- Clients are lightweight, server holds state and logic

**Strengths**:
- Centralized control (easier updates, access control, resource management)
- Thin clients (mobile apps, web browsers)

**Limitations**:
- **Server is bottleneck**—all requests funnel through server
- Centralized state limits horizontal scaling
- Server becomes single point of failure without replication

**When appropriate**: Simple request-response systems, centralized resource management, systems where client devices can't hold logic (thin clients)

---

## Matching scalability requirements to architecture

| Scalability Requirement | Best-Fit Architecture | Rationale |
|--------------------------|----------------------|-----------|
| **Independent component scaling** (e.g., authentication 10x but catalog 1x) | Microservices | Only microservices allow component-level scaling independence |
| **High-throughput streaming** (e.g., millions of events/second) | Event-driven | Asynchronous parallel event processing excels at throughput |
| **Moderate traffic, similar component loads** | Monolithic | Simplicity of shared database and single deployment outweighs microservices complexity |
| **Variable traffic spikes, resource efficiency critical** | Microservices | Scale individual services based on load pattern, minimize resource waste |
| **Centralized control, simple client requirements** | Client-server | Centralization enables easier management despite bottleneck |
| **Unknown scaling needs (early-stage product)** | Monolithic | Start simple, add complexity when scaling needs become clear |

## Key points

- **Scalability is multi-dimensional**—throughput, latency, component independence, data volume—different architectures excel at different dimensions
- **Monolithic scales vertically or via full-application replication**—simple but cannot scale components independently, wastes resources at high scale
- **Microservices enable independent component scaling**—resource-efficient but require distributed operations maturity (Netflix: 1B+ calls/day, services scale independently)
- **Event-driven excels at high-throughput parallel processing**—IoT, real-time analytics, financial trading; millions of events/second via parallel consumers
- **Premature optimization warning**: Don't choose microservices for scalability you don't yet need—start simple, evolve architecture when scaling patterns become clear

## Go deeper

- [S001: Microservices Pattern](../../research/architectural-styles-for-software-systems/01-sources/web/S001-microservices-pattern.md) — Netflix case study: independent service scaling at billion+ API call scale
- [S002: Microsoft Azure Architecture Styles](../../research/architectural-styles-for-software-systems/01-sources/web/S002-microsoft-azure-architecture-styles.md) — Scalability comparison across six architectural styles
- [S005: Event-Driven Architecture](../../research/architectural-styles-for-software-systems/01-sources/web/S005-azure-event-driven-architecture.md) — High-throughput streaming and parallel processing patterns

---

*← [Previous lesson](./L04-microservices-organizational-maturity-prerequisites.md)* · *[Next lesson](./L06-client-server-centralization-tradeoffs.md) →*

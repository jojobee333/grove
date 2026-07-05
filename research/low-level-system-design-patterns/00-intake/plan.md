# Research Plan — Low-Level System Design Patterns

## Research Questions

Breaking down the main research question into specific sub-questions:

**Q1: GoF Structural Patterns Foundation**
What are the core structural patterns (Adapter, Proxy, Decorator, Facade, Bridge, Composite, Flyweight), and under what architectural pressures should each be selected? What are the concrete tradeoffs between them?

**Q2: GoF Behavioral Patterns Selection Framework**
What decision frameworks exist for selecting among behavioral patterns (Strategy, Template Method, Chain of Responsibility, Iterator, Mediator, Memento, Visitor, Interpreter)? How do specific system pressures map to pattern choices?

**Q3: GoF Creational Patterns for Decoupling**
How do Factory Method, Abstract Factory, and Builder enable construction-time decoupling? When does each pattern justify its complexity overhead?

**Q4: Concurrency Pattern Fundamentals**
What are the thread-safe design fundamentals encoded in Active Object, Monitor Object, Thread Pool, Producer-Consumer, Read-Write Lock, and Future/Promise patterns? What are the performance and complexity tradeoffs?

**Q5: Distributed Systems Reliability Patterns**
How do Circuit Breaker, Bulkhead, Retry/Backoff, Cache-Aside, Event Sourcing, CQRS, and Saga patterns provide reliability and scalability in distributed systems? What are the operational costs of each?

**Q6: Pattern Composition and Anti-Patterns**
How do these low-level patterns compose with each other and with higher-level architectural patterns? What are common anti-patterns and misapplications?

## Source Strategy

**Target source volume:** 25-35 high-quality sources

**Source categories:**
1. **Canonical texts** (5-7 sources): Gang of Four "Design Patterns", Martin Fowler's pattern catalogs, Schmidt's POSA series
2. **Academic papers** (5-8 sources): Pattern formalization, empirical studies on pattern effectiveness, pattern language research
3. **Practitioner resources** (10-15 sources): Industry blogs from established experts (Martin Fowler, Microsoft/Google/Amazon architecture blogs), real-world pattern application case studies
4. **Educational resources** (5-7 sources): Reputable online courses, university lecture notes, pattern teaching resources that use pressure-based pedagogical approaches

**Quality criteria:**
- Authoritative: Written by recognized experts or published in peer-reviewed venues
- Practical: Includes real-world examples and tradeoff analysis
- Evidence-based: Makes specific, falsifiable claims about when/why patterns work
- Recent when relevant: For distributed systems patterns, prioritize sources from 2015+ (modern cloud-native context)

**Initial search terms by question:**
- Q1: "structural design patterns", "adapter vs decorator", "proxy pattern use cases", "composite flyweight tradeoffs"
- Q2: "behavioral design patterns", "strategy vs template method", "chain of responsibility", "visitor pattern when to use"
- Q3: "creational patterns", "factory patterns comparison", "builder pattern justification"
- Q4: "concurrency patterns", "thread-safe design", "active object pattern", "producer consumer", "future promise"
- Q5: "distributed systems patterns", "circuit breaker", "bulkhead pattern", "CQRS event sourcing", "saga pattern"
- Q6: "pattern composition", "design pattern anti-patterns", "when not to use patterns"

**Gap-filling strategy:**
If initial sourcing doesn't cover all patterns or lacks pressure-based analysis, target specific gaps with focused searches on individual patterns or pattern comparisons.

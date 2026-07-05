# Research Brief — Low-Level System Design Patterns

**Main research question:** What are the core low-level system design patterns that enable structural decomposition, behavioral flexibility, concurrency management, and distributed systems reliability?

**Output will be used for:** Expanding the existing Grove "Enterprise Application Architecture Patterns Under Pressure" course to cover foundational low-level design patterns missing from the current curriculum.

**Output audience:** Complete beginners who want to apply patterns practically in system design interviews and real-world applications. Same audience as the existing course.

**Constraints:** 
- Must use the same "pressure-first" pedagogical approach as the existing Enterprise Application Architecture course
- Must focus on when and why patterns exist, their tradeoffs, and how they compose
- Must provide defensible, evidence-based understanding backed by authoritative sources
- Should complement (not duplicate) the existing course content

**Output format requested:** Complete research deliverable ready to feed into Grove curriculum generation (full report with claims, narrative, and source citations).

**Scope areas to cover:**
1. **GoF Structural Patterns**: Adapter, Proxy, Decorator, Facade, Bridge, Composite, Flyweight — when to use each, tradeoffs, real-world applications
2. **GoF Behavioral Patterns**: Strategy, Template Method, Chain of Responsibility, Iterator, Mediator, Memento, Visitor, Interpreter — decision frameworks and pressure-based selection
3. **GoF Creational Patterns**: Factory Method, Abstract Factory, Builder — construction decoupling patterns not covered in existing course
4. **Concurrency Patterns**: Active Object, Monitor Object, Thread Pool, Producer-Consumer, Read-Write Lock, Future/Promise — thread-safe design fundamentals
5. **Distributed Systems Patterns**: Circuit Breaker, Bulkhead, Retry/Backoff, Cache-Aside, Event Sourcing, CQRS, Saga — reliability and scalability patterns

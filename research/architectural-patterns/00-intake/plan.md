# Research Plan — Architectural Patterns

## Sub-questions (Q-numbers)

This research must answer the following sub-questions to satisfy the main question:

**Q1: Pattern Structure & Intent**  
What is the core structural concept and intent of each major pattern (MVC, Hexagonal, CQRS, Pipeline, Repository, Gateway, Event Sourcing, Saga)?

**Q2: Implementation Guidance**  
What are the concrete implementation steps, key components, and code organization rules for each pattern?

**Q3: Application Criteria**  
When should each pattern be applied? What problems does it solve, and what are the conditions or contexts that make it the right choice?

**Q4: Tradeoffs & Costs**  
What are the complexity costs, performance implications, and development overhead of each pattern?

**Q5: Pattern Interactions**  
Which patterns commonly work together, and which patterns are mutually exclusive or create conflicts?

**Q6: Anti-pattern Recognition**  
What are the common violations, degradations, or misapplications of each pattern? How can these anti-patterns be detected in existing code?

**Q7: Practical Examples**  
What are concrete real-world examples or case studies of each pattern in production systems?

## Source Strategy

Target: **15-25 authoritative sources** across pattern types

Prioritized source types:
1. **Canonical pattern documentation** (Gang of Four, Martin Fowler, Microsoft Azure Architecture Center)
2. **Implementation guides** (tutorials, reference implementations)
3. **Case studies and postmortems** (production usage, lessons learned)
4. **Anti-pattern catalogs** (common mistakes, code smells)

Coverage requirements:
- Each of the 7+ patterns must have at least 2 sources
- At least 3 sources must address anti-patterns or degradations
- At least 2 sources must provide real-world implementation examples

## Estimated Source Volume

- Minimum: 15 sources (2 per pattern + general sources)
- Target: 20-25 sources for comprehensive coverage
- Maximum useful: 30 sources (diminishing returns beyond this)

## Search Terms

Primary:
- MVC pattern implementation
- Hexagonal architecture ports and adapters
- CQRS pattern guidance
- Pipeline pattern
- Repository pattern
- Gateway pattern
- Event sourcing pattern
- Saga pattern

Secondary:
- Architectural pattern anti-patterns
- Pattern degradation
- When to use [pattern name]
- [Pattern name] tradeoffs

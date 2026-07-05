# Research Gaps — Comprehensive Low-Level System Design Patterns

This file tracks what the research is missing and prioritizes additional sourcing needs.

---

## Open Gaps (Require Action)

### G001: Monitor Object Pattern — Insufficient Detail
**Type**: sourcing  
**Priority**: Medium  
**Related question**: Q4 (Concurrency patterns)  
**What we have**: S010 (POSA Wikipedia article) mentions Monitor Object pattern exists in Volume 2, but provides no detail on mechanics, pressure relief, or implementation  
**What's missing**: Detailed explanation of Monitor Object pattern structure, when to use vs. Active Object, thread safety guarantees, performance implications  
**Status**: Open  
**Search strategy**: Search for "Monitor Object pattern POSA", "Monitor Object concurrency pattern", Douglas C. Schmidt publications on Monitor Object

### G002: Read-Write Lock Pattern — No Coverage
**Type**: sourcing  
**Priority**: Medium  
**Related question**: Q4 (Concurrency patterns)  
**What we have**: Nothing — pattern is in scope (listed in plan.md Q4) but no sources document it  
**What's missing**: Read-Write Lock mechanics, when reader-writer contention justifies the pattern, language-specific implementations (pthread_rwlock, Java ReentrantReadWriteLock, C# ReaderWriterLockSlim), performance characteristics  
**Status**: Open  
**Search strategy**: Search for "Read-Write Lock pattern", "ReentrantReadWriteLock Java", "reader-writer lock concurrency", java.util.concurrent.locks documentation

### G003: Pattern Composition Rules — Unsystematic Coverage
**Type**: clarity  
**Priority**: High  
**Related question**: All Q-numbers (affects teaching framework)  
**What we have**: S003 mentions "Combining patterns" section (Circuit Breaker + Retry), S013 mentions Saga + Event Sourcing + Transactional Outbox, but no systematic composition rules  
**What's missing**:
- Which patterns naturally compose together?
- Which patterns conflict or are mutually exclusive?
- Composition decision tree (if you choose X, consider Y to complement it)
- Anti-compositions (pattern combinations that create worse problems)  
**Status**: Open  
**Search strategy**: May be inherent limitation — most pattern literature treats patterns in isolation. Could synthesize composition rules from Azure's "Combining patterns" section and microservices pattern relationships, but systematic catalog may not exist.

### G004: Anti-Pattern Catalog — Warnings Without Systematic Documentation
**Type**: sourcing  
**Priority**: Medium  
**Related question**: All Q-numbers (affects "when NOT to use" teaching)  
**What we have**: Individual warnings (S018 CQRS overuse, S020 Strategy overuse, S021 Builder complexity cost) but no anti-pattern catalog  
**What's missing**: Systematic documentation of pattern anti-patterns (Singleton abuse, God Object from overuse of patterns, Premature Pattern Application, Pattern-Driven Architecture without domain understanding)  
**Status**: Open  
**Search strategy**: Search for "design pattern anti-patterns", "pattern overuse", "when not to use design patterns", AntiPatterns book (Brown, Malveau, McCormick, Mowbray)

### G005: Real-World Pattern Failure Case Studies — Limited Practical Examples
**Type**: sourcing  
**Priority**: Low  
**Related question**: Q6 (modern context), all Q-numbers (practical application)  
**What we have**: Fowler's CQRS warning based on consulting experience (S018), but limited detailed case studies of pattern implementations (successes AND failures)  
**What's missing**:
- War stories: Pattern X solved problem Y in system Z
- Failure analysis: Pattern X caused problems in system Z because pressure wasn't actually present
- Migration stories: System evolved from manual pattern to framework/language absorption  
**Status**: Open  
**Search strategy**: Search for "design pattern case study", "CQRS case study", "microservices pattern lessons learned", Netflix engineering blog (Hystrix), Uber engineering blog, conference talks on pattern experiences (QCon, GOTO, Strange Loop)

---

## Closed Gaps (Sourcing Filled These)

### G006: GoF Structural Patterns Coverage
**Status**: Closed  
**Filled by**: S001 (Refactoring.Guru catalog) — all 7 structural patterns documented with pressure analysis

### G007: GoF Behavioral Patterns Coverage
**Status**: Closed  
**Filled by**: S001, S007, S020 — all 8 target behavioral patterns covered (Strategy detailed in S020, general catalog in S001/S007)

### G008: GoF Creational Patterns Coverage
**Status**: Closed  
**Filled by**: S001, S007, S015, S021 — Factory Method, Abstract Factory, Builder all covered, plus DI framework evolution (S015)

### G009: Distributed Systems Patterns Coverage
**Status**: Closed  
**Filled by**: S002, S003, S011, S012, S013 — all 8 target distributed patterns covered (Circuit Breaker, Bulkhead, Retry, Cache-Aside, Event Sourcing, CQRS, Saga, Two-Phase Commit)

### G010: Language Evolution Impact
**Status**: Closed  
**Filled by**: S007 (Norvig critique), S009 (Fowler refactoring evolution), S014 (TypeScript decorators), S015 (DI), S016 (async/await), S017 (Rust ownership), S019 (Go channels) — comprehensive coverage of how modern languages absorb patterns

### G011: Concurrency Patterns (Partial)
**Status**: Partially closed  
**Filled by**: S004 (Thread Pool, Producer-Consumer, Future/Promise), S005 (Active Object), S006 (Rust fearless concurrency), S008 (Java concurrency patterns)  
**Remaining**: Monitor Object (G001), Read-Write Lock (G002)

---

## Out-of-Scope Gaps (Acknowledged Limitations)

### G012: Comprehensive Code Examples in All Languages
**Type**: out-of-scope  
**Priority**: N/A  
**Explanation**: Research focuses on pressure-first analysis and pattern mechanics, not language-specific implementation guides. Code examples exist in sources (S001, S004, S014, S016, S017, S019) but comprehensive multi-language implementations would require separate implementation project. Grove curriculum generation will handle language-specific examples based on learner's target language.

### G013: Performance Benchmarks for Pattern Overhead
**Type**: inherent limitation  
**Priority**: N/A  
**Explanation**: Pattern performance is highly context-dependent (language, hardware, workload, data size). Sources acknowledge tradeoffs (S021 Builder: "complexity increased") but don't provide quantitative benchmarks. This is inherent limitation — pattern benchmarking would require controlled experiments outside research scope.

### G014: Enterprise-Specific Pattern Variants
**Type**: out-of-scope  
**Priority**: N/A  
**Explanation**: Research targets low-level design patterns to complement PoEAA (which covers enterprise application patterns). Some overlap inevitable (CQRS, Event Sourcing) but detailed enterprise variants (Microservices, API Gateway, Backends for Frontends) are out of scope per brief.md constraint: "Must complement (not duplicate) existing PoEAA course."

---

## Gap Summary Statistics

| Category | Count | Priority Breakdown |
|----------|-------|-------------------|
| Open gaps | 5 | High: 1, Medium: 3, Low: 1 |
| Closed gaps | 6 | N/A (filled by sourcing) |
| Out-of-scope gaps | 3 | N/A (acknowledged limitations) |

**Critical gaps requiring immediate sourcing**: None — all critical Q-numbers (Q1, Q2, Q4, Q5) have adequate coverage for main patterns. Remaining gaps are medium/low priority.

**Recommendation**: Proceed to synthesis phase with current 21 sources. Optionally fill G001 (Monitor Object) and G002 (Read-Write Lock) with targeted sourcing if time permits, but existing coverage sufficient for defensible curriculum generation.

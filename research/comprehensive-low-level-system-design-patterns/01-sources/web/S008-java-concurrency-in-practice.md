## Citation block
- **ID**: S008
- **Title**: Java Concurrency in Practice
- **Author / org**: Brian Goetz, Tim Peierls, Joshua Bloch, Joseph Bowbeer, David Holmes, Doug Lea
- **URL**: https://jcip.net/
- **Date published**: 2006 (book)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Brian Goetz (Java Language Architect), Doug Lea (java.util.concurrent architect), Joshua Bloch (Java Collections Framework designer)
- **Publication credibility**: high — canonical reference for Java concurrency, widely cited in industry
- **Methodology disclosed**: yes — book provides practical concurrency patterns with detailed examples
- **Conflicts of interest**: none — authors designed Java's concurrency libraries and document best practices
- **Overall credibility**: high

## Summary
Authoritative text on concurrent programming in Java, covering thread safety patterns, performance/correctness tradeoffs, and the design of java.util.concurrent. Written by the team that designed Java's concurrency features (Java 5.0 and 6). Addresses the fundamental shift from Moore's Law (faster single cores) to Amdahl's Law (multi-core scaling), making concurrency essential rather than optional for modern Java developers.

## Key points
- **Concurrency is no longer optional**: "For the past 30 years, computer performance has been driven by Moore's Law; from now on, it will be driven by Amdahl's Law" — every Java developer needs concurrency knowledge
- **Pressure-first framing**: Book emphasizes "concepts and techniques needed to write safe and scalable Java programs" — safety first, then scalability
- **Core concurrency patterns covered**: Thread safety mechanisms, safe publication, task execution (executors/thread pools), concurrent collections, building blocks (latches, semaphores, barriers)
- **Annotations for concurrency**: Book includes concurrency safety annotations (@Immutable, @GuardedBy, @ThreadSafe, @NotThreadSafe) to document thread safety contracts
- **Table of contents available**: Full chapter breakdown and code examples documented on website
- **Practical focus**: "Each page is filled with the problems (and solutions!) that programmers struggle with every day"

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Performance driver shift | Moore's Law → Amdahl's Law | Single-core speed plateau, multi-core era |
| Target audience | Every Java developer | Concurrency no longer "advanced users only" |
| Authors | 6 core contributors | JDK concurrency design team |

## Questions this source addresses
- Q4: What are the essential concurrency patterns and what concurrent programming pressures do they address?
- Q6: How have modern languages and frameworks absorbed concurrency patterns (java.util.concurrent as framework-level pattern absorption)?

## Connections to other sources
- Complements: S004 (Go concurrency) — different language approach to same concurrency pressures
- Complements: S006 (Rust fearless concurrency) — different language approach (ownership model vs. explicit synchronization)
- Foundation for: Understanding concurrency pattern pressures (thread safety, scalability, correctness)

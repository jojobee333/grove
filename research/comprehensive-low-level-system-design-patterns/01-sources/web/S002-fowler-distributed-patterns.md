## Citation block
- **ID**: S002
- **Title**: Catalog of Patterns of Distributed Systems
- **Author / org**: Unmesh Joshi / Martin Fowler (ThoughtWorks)
- **URL**: https://martinfowler.com/articles/patterns-of-distributed-systems/
- **Date published**: 2020-2023 (published as book in 2023)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: High — Unmesh Joshi is a distributed systems expert; Martin Fowler is a renowned authority on software architecture
- **Publication credibility**: High — Published on martinfowler.com and O'Reilly as "Patterns of Distributed Systems" (2023)
- **Methodology disclosed**: Yes — Each pattern addresses specific distributed system challenges with problem/solution format
- **Conflicts of interest**: None — Educational content backed by ThoughtWorks
- **Overall credibility**: High

## Summary
Comprehensive catalog of distributed systems patterns addressing common challenges in distributed computing: data replication, consensus, failure detection, partitioning, and consistency. Patterns solve problems arising from unreliable networks, multiple data copies, node failures, and synchronization requirements. Published as both web articles and O'Reilly book.

## Key points
- Patterns address the "fallacies of distributed computing" (unreliable network, non-zero latency, finite bandwidth, changing topology)
- **Two-Phase Commit** — "Update resources on multiple nodes in one atomic operation" — addresses distributed transaction consistency
- **Write-Ahead Log** — "Provide durability guarantee without flushing storage structures to disk by persisting state changes to append-only log"
- **Leader and Followers** — "Have a single server to coordinate replication across a set of servers"
- **HeartBeat** — "Show a server is available by periodically sending a message to all other servers"
- **Request Waiting List**, **Idempotent Receiver**, **Singular Update Queue** — Handle asynchronous coordination and request processing
- **Paxos**, **Majority Quorum** — Consensus mechanisms for agreement across nodes
- **Versioned Value**, **Version Vector**, **Lamport Clock**, **Hybrid Clock** — Handle ordering and causality in distributed systems
- **Gossip Dissemination** — Propagate information across cluster without flooding network
- **Fixed Partitions**, **Key-Range Partitions** — Data partitioning strategies
- **Segmented Log**, **Low-Water Mark**, **High-Water Mark** — Log management for replication
- Each pattern includes problem statement, forces/pressures, and solution approach

## Data and statistics
| Pattern Category | Example Patterns | Core Pressure |
|-----------------|------------------|---------------|
| Consistency & Consensus | Paxos, Two-Phase Commit, Majority Quorum | Agreement across unreliable nodes |
| Replication | Leader-Followers, Write-Ahead Log, Replicated Log | Data durability and availability |
| Failure Detection | HeartBeat, Lease, Generation Clock | Detecting and handling node failures |
| Ordering & Time | Lamport Clock, Hybrid Clock, Versioned Value | Causality and ordering without global clock |
| Communication | Request Pipeline, Request Batch, Gossip Dissemination | Network efficiency and information spread |
| Partitioning | Fixed Partitions, Key-Range Partitions | Scalability through data distribution |

## Questions this source addresses
- Q5: Distributed systems patterns — covers Two-Phase Commit directly; provides foundational patterns (replication, consensus, partitioning) that underpin many distributed patterns
- Addresses failure mode mitigation strategies comprehensively
- Provides CAP theorem context implicitly through consistency vs. availability tradeoffs

## Connections to other sources
- Complements Azure cloud patterns (likely overlap with Circuit Breaker, Retry, etc.)
- Foundation for understanding Event Sourcing, CQRS, Saga patterns (referenced in Q5)
- Essential background for pressure-first analysis of distributed patterns

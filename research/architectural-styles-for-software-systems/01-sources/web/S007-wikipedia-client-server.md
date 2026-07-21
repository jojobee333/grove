## Citation block
- **ID**: S007
- **Title**: Client–server model - Wikipedia
- **Author / org**: Wikipedia contributors
- **URL**: https://en.wikipedia.org/wiki/Client–server_model
- **Date published**: Last edited 2026-07-04
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: medium — Wikipedia (crowd-sourced, but well-cited)
- **Publication credibility**: medium-high — Wikipedia article with 25 references
- **Methodology disclosed**: yes — cites RFC 4, RFC 5, academic papers, textbooks
- **Conflicts of interest**: none identified
- **Overall credibility**: medium-high

## Summary
Encyclopedic overview of client-server model as messaging pattern in distributed applications. Covers role definitions (server provides function/service, client initiates requests), communication patterns (request-response), historical development (ARPANET 1960s-70s, remote job entry in OS/360), centralized vs distributed computing trade-offs, and comparison with peer-to-peer architecture. Describes both server-side and client-side operations, security considerations, and evolution from mainframes to microcomputers to cloud.

## Key points
- **Definition**: "Messaging pattern in distributed application structure that partitions tasks between providers of resource/service (servers) and service requesters (clients)."
- **Request-response pattern**: "Client sends request, server returns response. This exchange of messages is inter-process communication. Computers must have common language and follow rules (communications protocol)."
- **Server characteristics**: "Classified by services they provide. Examples: web server (web pages), file server (computer files). Server must be scaled to expected workload. Load-balancing and failover employed to scale beyond single machine."
- **Historical development**: "Early form: remote job entry (OS/360, 1964). ARPANET researchers (1960s-70s) used terms 'server-host' and 'user-host'. By 1992, word 'server' entered general parlance."
- **Centralized computing**: "Allocates large number of resources to small number of computers. More computation offloaded from client-hosts to central computers, simpler the client-hosts can be. Diskless node loads OS from network, terminal has no OS at all."
- **Peer-to-peer comparison**: "In client-server, server designed as centralized system serving many clients. In P2P, two or more computers pool resources in decentralized system. Peers are coequal nodes in non-hierarchical network. P2P algorithm balances load, peers with modest resources can help share load."
- **Evolution**: "1980s-late 1990s: organizations transitioned from centralized servers (mainframes, minicomputers) to rich clients. 2000s: web applications matured, service-oriented architecture and cloud computing emerged."

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Historical milestone | 1964 | Remote job entry (early client-server) in OS/360 |
| Historical milestone | 1969 | ARPANET established, DEL language development began |
| Term adoption | By 1992 | "Server" entered general parlance |
| Computing shift | 1980s-late 1990s | Transition from mainframes to microcomputers |
| Cloud emergence | 2000s-2010s | Web apps matured, cloud computing trend arose |

## Questions this source addresses
- Q5: What are the defining characteristics of client-server architecture, and how does it compare to peer-to-peer?
- Q6: What are the historical context and evolution of architectural styles?

## Connections to other sources
- Agrees with: S002 (layered/N-tier as traditional architecture)
- Agrees with: (no other P2P sources yet)
- Contradicts: (none yet)
- Extends: Provides historical context for evolution of architectural thinking
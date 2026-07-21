## Citation block
- **ID**: S004
- **Title**: Monolithic Architecture Pattern
- **Author / org**: Chris Richardson (Microservices.io)
- **URL**: https://microservices.io/patterns/monolithic.html
- **Date published**: Unknown (site maintained 2024-2026)
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Chris Richardson (same author as S001)
- **Publication credibility**: high — microservices.io
- **Methodology disclosed**: yes — references dark energy/matter forces framework
- **Conflicts of interest**: possible (author offers consulting) — but content appears objective
- **Overall credibility**: high

## Summary
Comprehensive description of monolithic architecture pattern where application is structured as single deployable component using single database. Details benefits (simple interactions, efficient, ACID transactions, no runtime coupling), drawbacks (complexity at scale, reduced team autonomy, slow deployment pipeline, single technology stack, no segregation), and mitigation strategies (modularize monolith, accelerate pipeline, incremental building).

## Key points
- **Definition**: "Design an architecture that structures the application as a single deployable/executable component that uses a single database. All operations are local."
- **Benefits (dark matter forces resolved)**: Simple interactions (easier to understand/troubleshoot), efficient interactions (all local), ACID transactions (vs eventual consistency), no runtime coupling, no design-time coupling between components
- **Drawbacks (dark energy forces violated)**: Simple components (can become large/complex), team autonomy (teams coordinate on same codebase), fast deployment pipeline (slow for large apps), multiple technology stacks (locked to one stack), segregate by characteristics (can't separate by scalability/availability needs)
- **Key insight**: "Drawbacks become more severe as application grows in size/complexity and number of teams increases"
- **Mitigation strategies**: Modularize monolith (vertical slices vs layered), apply physical design principles, automated merge queue, incremental building/testing, parallelize build steps
- **Known uses**: "Netflix, Amazon.com, eBay initially had monolithic architecture. Most web applications prior to 2012 were monolithic."
- **Relationship to microservices**: "Microservice architecture is alternative pattern that addresses limitations of monolithic architecture"

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Industry timeline | Pre-2012 | Most web apps were monolithic before 2012 |
| Known users (initial) | Netflix, Amazon, eBay | All started monolithic, later migrated |

## Questions this source addresses
- Q1: What are the defining characteristics and core principles of monolithic architecture, and what are its primary advantages and disadvantages?
- Q6: What are the key decision criteria for selecting between different architectural styles?

## Connections to other sources
- Agrees with: S001 (monolith as alternative to microservices)
- Agrees with: S002 (N-tier as traditional enterprise architecture)
- Contradicts: (none yet)
- Extends: S001 (provides detailed monolith pattern description)
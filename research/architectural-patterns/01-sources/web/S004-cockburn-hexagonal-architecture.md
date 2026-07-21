## Citation block
- **ID**: S004
- **Title**: Hexagonal Architecture (Ports & Adapters)
- **Author / org**: Alistair Cockburn
- **URL**: https://alistair.cockburn.us/hexagonal-architecture/
- **Date published**: 2005-09-04 (v0.9, original article)
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Alistair Cockburn is the originator of the Hexagonal Architecture pattern, recognized expert in software design and agile methodologies
- **Publication credibility**: high — This is the original canonical source for the pattern, widely cited in academic and practitioner literature
- **Methodology disclosed**: yes — Pattern harvested from solving real problems with layered architectures where business logic leaked into UI and database layers
- **Conflicts of interest**: none — Independent pattern documentation
- **Overall credibility**: high

## Summary
The original 2005 technical report defining Hexagonal Architecture (also called Ports and Adapters). Core intent: "Allow an application to equally be driven by users, programs, automated test or batch scripts, and to be developed and tested in isolation from its eventual run-time devices and databases." Solves the symmetry problem between user-side and server-side coupling by treating all external dependencies as ports with swappable adapters. Includes complete implementation example with FIT tests and mock databases.

## Key points
- **Core problem**: "One of the great bugaboos of software applications over the years has been infiltration of business logic into the user interface code" and symmetrically, "the application logic gets tied to an external database"
- **Pattern structure**: "The application communicates over ports to external agencies... For each external device there is an adapter that converts the API definition to the signals needed by that device and vice versa"
- **Inside-outside asymmetry**: "The rule to obey is that code pertaining to the inside part should not leak into the outside part" — the key is the inside/outside boundary, not left/right or up/down layering
- **Primary vs secondary ports**: "Primary actors drive the application (take it out of quiescent state)... Secondary actors are ones that the application drives, either to get answers from or to merely notify" — natural test adapters are FIT for primary, mocks for secondary
- **Why hexagon**: "The hexagon is not a hexagon because the number six is important, but rather to allow the people doing the drawing to have room to insert ports and adapters as they need, not being constrained by a one-dimensional layered drawing"
- **Port count**: "My selection tends to favor a small number, two, three or four ports" — weather system example shows four natural ports (feed, admin, subscribers, database)
- **Implementation stages**: Complete working example shows progressive adapter addition: 1) FIT + app + constant-as-mock, 2) GUI + app + constant, 3) (FIT or GUI) + app + mock database, 4) production with real database

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Typical port count | 2-4 ports | Author's empirical observation across multiple applications |
| Pattern publication year | 2005 | Original technical report version 0.9 |

## Questions this source addresses
- Q1: Pattern Structure & Intent (Hexagonal/Ports-and-Adapters — complete structural description with diagrams)
- Q2: Implementation Guidance (complete Java implementation example with FIT and mocks, stage-by-stage development)
- Q3: Application Criteria (when layering breaks down due to logic leakage, need for testability in isolation)
- Q4: Tradeoffs & Costs (adapter proliferation vs testability gain, primary/secondary port distinction)
- Q5: Pattern Interactions (relates to Adapter pattern, MVC as ports-and-adapters on primary side only, Mock Objects, Dependency Injection)
- Q7: Practical Examples (weather alert system with 4 ports, discount calculator with FIT tests, large-team distributed development scenarios)

## Connections to other sources
- Foundation for: Many modern clean architecture and DDD implementations build on this pattern
- Relates to: S002 (Azure) Gateway patterns — gateways are adapters in hexagonal architecture
- Extends: S001 (Fowler) layering pattern — solves the leakage problem Fowler identifies

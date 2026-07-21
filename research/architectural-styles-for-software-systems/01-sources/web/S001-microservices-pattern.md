## Citation block
- **ID**: S001
- **Title**: Microservice Architecture Pattern
- **Author / org**: Chris Richardson (Microservices.io)
- **URL**: https://microservices.io/patterns/microservices.html
- **Date published**: Unknown (site maintained 2024-2026)
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Chris Richardson is software architect, author of Microservices Patterns book, creator of original CloudFoundry.com
- **Publication credibility**: high — microservices.io is a well-established authoritative resource in the field
- **Methodology disclosed**: yes — references DORA metrics, Team Topologies, DevOps handbook
- **Conflicts of interest**: possible (author offers consulting services and courses) — but content appears objective
- **Overall credibility**: high

## Summary
Comprehensive description of the microservices architectural pattern, explaining how it structures applications as sets of independently deployable, loosely coupled services. Details the forces (dark energy and dark matter), benefits (team autonomy, fast deployment), drawbacks (complexity, eventual consistency), and related patterns (API gateway, service discovery, saga, CQRS). Includes real-world examples from Netflix, Amazon, eBay.

## Key points
- **Definition**: "Design an architecture that structures the application as a set of two or more independently deployable, loosely coupled, components, a.k.a. services. Each service consists of one or more subdomains."
- **Dark energy forces** (favor microservices): simple components, team autonomy, fast deployment pipeline, support multiple technology stacks, segregate by characteristics
- **Dark matter forces** (favor monoliths): simple interactions, efficient interactions, prefer ACID over BASE, minimize runtime coupling, minimize design-time coupling
- **Benefits**: simple services, team autonomy, fast deployment, technology diversity, segregate by characteristics
- **Drawbacks**: distributed operations complexity, potential inefficiency, eventual consistency requirements, runtime coupling, design-time coupling risk
- **Key challenge**: "Deciding whether to use monolithic or microservices architecture, and if microservices, defining good service boundaries"
- **Assemblage process**: Architecture definition process using dark energy/matter forces to group subdomains appropriately
- **Service collaboration patterns**: Saga (distributed transactions), Command-side replica, API composition, CQRS
- **Known uses**: Netflix (1B+ calls/day to streaming API), Amazon (hundreds of services), eBay (X/Y/Z scaling)

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Netflix API calls | 1 billion+ per day | Video streaming service |
| Netflix device types | 800+ different devices | Fanout to average 6 backend services |
| Amazon service count | Hundreds of backend services | Evolved from two-tier architecture |
| eBay page service calls | 100-150 services | Data for single web page |

## Questions this source addresses
- Q2: What are the defining characteristics and core principles of microservices architecture, and what are the key tradeoffs compared to monolithic approaches?
- Q6: What are the key decision criteria for selecting between different architectural styles?

## Connections to other sources
- Agrees with: (to be determined as more sources added)
- Contradicts: (none yet)
- Extends: (foundation source)

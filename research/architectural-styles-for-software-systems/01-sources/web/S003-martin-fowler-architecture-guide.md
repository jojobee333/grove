## Citation block
- **ID**: S003
- **Title**: Software Architecture Guide
- **Author / org**: Martin Fowler
- **URL**: https://martinfowler.com/architecture/
- **Date published**: 2019-08-01
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Martin Fowler is renowned software architect, author, Chief Scientist at Thoughtworks
- **Publication credibility**: high — martinfowler.com is an established authoritative resource in software architecture
- **Methodology disclosed**: yes — references Ralph Johnson's insights, IEEE Software columns
- **Conflicts of interest**: none identified — independent thought leader
- **Overall credibility**: high

## Summary
Foundational guide on software architecture defining "architecture" as "the important stuff, whatever that is" (Ralph Johnson). Emphasizes that architecture is about identifying what's important and maintaining those elements. Discusses why architecture matters (prevents cruft accumulation that slows delivery), differentiates application vs enterprise architecture, and covers key patterns including microservices, layering (Presentation-Domain-Data), and UI patterns (MVC, MVP, MVVM).

## Key points
- **Architecture definition (Ralph Johnson)**: "Architecture is about the important stuff. Whatever that is." — Heart of architectural thinking is deciding what's important and expending energy maintaining it.
- **Why architecture matters**: "Poor architecture is major contributor to cruft — elements that impede developers' ability to understand software. High internal quality leads to faster feature delivery because less cruft gets in the way."
- **Quality paradox**: "High quality costs more for UX, but relationship reverses for internal quality. High internal quality → faster delivery. Attention to quality pays off in weeks not months."
- **Application vs Enterprise**: Application architecture is "social construction" — body of code seen as single unit by developers, functionality seen as single unit by customers, initiative seen as single budget by stakeholders.
- **Presentation-Domain-Data Layering**: "Most common way to modularize information-rich programs. Web layer (HTTP/HTML), business logic layer (validations/calculations), data access layer (persistent data management)."
- **Microservices**: "Develop single application as suite of small services, each in own process, communicating via lightweight mechanisms (HTTP). Built around business capabilities, independently deployable. Costs: distribution, weakened consistency, requires operational maturity."
- **GUI Architectures**: "MVC most misunderstood pattern. Best to think of MVC as set of principles: separation of presentation from domain logic, synchronizing presentation state through observer pattern."

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Quality payoff timeline | Weeks not months | Time for internal quality investment to show ROI |

## Questions this source addresses
- Q4: What are layered architectures and how do they organize system components?
- Q6: What are the key decision criteria (architecture is about deciding what's important)?

## Connections to other sources
- Agrees with: S001 (microservices definition, trade-offs)
- Agrees with: S002 (layered architecture pattern)
- Contradicts: (none yet)
- Extends: (provides philosophical foundation for architectural thinking)

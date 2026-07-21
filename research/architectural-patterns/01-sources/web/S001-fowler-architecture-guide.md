## Citation block
- **ID**: S001
- **Title**: Software Architecture Guide
- **Author / org**: Martin Fowler
- **URL**: https://martinfowler.com/architecture/
- **Date published**: 2019-08-01 (guide maintained ongoing)
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Martin Fowler is recognized authority on software architecture and design patterns, Chief Scientist at ThoughtWorks
- **Publication credibility**: high — martinfowler.com is a widely referenced source for architectural patterns and best practices
- **Methodology disclosed**: yes — patterns harvested from real-world implementations and industry experience
- **Conflicts of interest**: none — independent thought leadership, not vendor-specific
- **Overall credibility**: high

## Summary
Comprehensive architecture guide covering application and enterprise architecture patterns. Includes detailed treatment of GUI Architectures (MVC and variants), Presentation Domain Data Layering, microservices, and distributed system patterns. Emphasizes that architecture is "about the important stuff" and provides both theoretical foundations and practical implementation guidance.

## Key points
- **MVC and GUI patterns**: "Model-View-Controller (MVC) is one of the most misunderstood architectural patterns around, and systems using that name display a range of important differences, sometimes described under names like Application Model, Model-View-Presenter, Presentation Model, MVVM" (GUI Architectures article, 2006)
- **Presentation Domain Data Layering**: "One of the most common ways to modularize an information-rich program is to separate it into three broad layers: presentation (UI), domain logic (aka business logic), and data access" (Presentation Domain Data Layering, 2015)
- **Architecture evolution**: "Good architecture is something that supports its own evolution, and is deeply intertwined with programming" (main guide intro)
- **Distributed patterns catalog**: Links to comprehensive catalog of distributed system patterns by Unmesh Joshi

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Architecture quality payoff time | "weeks not months" | Internal quality investment pays off quickly according to experienced developers |

## Questions this source addresses
- Q1: Pattern Structure & Intent (MVC, Presentation-Domain-Data Layering)
- Q2: Implementation Guidance (detailed articles on GUI architectures and layering)
- Q3: Application Criteria (when to use layered architecture vs other approaches)
- Q7: Practical Examples (multiple real-world application architecture examples)

## Connections to other sources
- Extends: Will connect to Azure patterns catalog (S002) for complementary pattern coverage
- Complements: Enterprise Integration Patterns (S003) for messaging-oriented patterns

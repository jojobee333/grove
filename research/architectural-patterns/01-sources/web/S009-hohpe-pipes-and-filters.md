## Citation block
- **ID**: S009
- **Title**: Pipes and Filters Pattern
- **Author / org**: Gregor Hohpe & Bobby Woolf (Enterprise Integration Patterns)
- **URL**: https://www.enterpriseintegrationpatterns.com/patterns/messaging/PipesAndFilters.html
- **Date published**: 2003 (book publication)
- **Date accessed**: 2026-07-09
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Gregor Hohpe is recognized authority on enterprise integration patterns, author of multiple architecture books
- **Publication credibility**: high — Enterprise Integration Patterns is a seminal work, over 100,000 copies sold
- **Methodology disclosed**: yes — patterns harvested from real enterprise integration scenarios
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
Canonical definition of Pipes and Filters architectural style for dividing complex processing into independent, composable steps. Core problem: "how can we perform complex processing on a message while maintaining independence and flexibility?" Solution: "divide a larger processing task into a sequence of smaller, independent processing steps (Filters) that are connected by channels (Pipes)." Emphasizes composability through uniform interfaces — filters can be added, omitted, or rearranged without changing the filters themselves.

## Key points
- **Pattern intent**: "Use the Pipes and Filters architectural style to divide a larger processing task into a sequence of smaller, independent processing steps (Filters) that are connected by channels (Pipes)"
- **Example scenario**: Order processing pipeline transforming "possibly duplicated, encrypted messages containing extra authentication data into a stream of unique, simple plain-text order messages" through sequence of filters (decrypt → authenticate → deduplicate → simplify)
- **Filter interface**: "Each filter exposes a very simple interface: it receives messages on the inbound pipe, processes the message, and publishes the results to the outbound pipe"
- **Composability**: "Because all component use the same external interface they can be composed into different solutions by connecting the components to different pipes. We can add new filters, omit existing ones or rearrange them into a new sequence -- all without having to change the filters themselves"
- **Port concept**: "The connection between filter and pipe is sometimes called port. In the basic form, each filter component has one input port and one output port"
- **Independence principle**: Filters should be self-contained processing units with no shared state or dependencies between filters (except the data flowing through pipes)

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Book sales | 100,000+ copies | Enterprise Integration Patterns book |
| Pattern publication year | 2003 | Original book publication |

## Questions this source addresses
- Q1: Pattern Structure & Intent (Pipes and Filters — complete structural description)
- Q2: Implementation Guidance (filter interface, port concept, message flow)
- Q3: Application Criteria (complex processing that needs to maintain independence and flexibility, message transformation pipelines)
- Q4: Tradeoffs & Costs (independent components enable flexibility but require uniform interfaces and message passing overhead)
- Q5: Pattern Interactions (relates to Content Filter, Message Filter, Message Router, Resequencer from EIP catalog)

## Connections to other sources
- Foundation for: Many modern data processing frameworks (Apache Beam, Unix pipes, ETL systems)
- Relates to: S003 (Enterprise Integration Patterns book - same authors)
- Influences: S002 (Azure) Pipeline pattern implementations in cloud services

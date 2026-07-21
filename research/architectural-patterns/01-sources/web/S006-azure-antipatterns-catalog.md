## Citation block
- **ID**: S006
- **Title**: Performance Antipatterns for Cloud Applications
- **Author / org**: Microsoft Azure Architecture Center
- **URL**: https://learn.microsoft.com/en-us/azure/architecture/antipatterns/
- **Date published**: Updated 2026-02-03
- **Date accessed**: 2026-07-07
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Microsoft Azure Architecture Center, maintained by Microsoft architects
- **Publication credibility**: high — Official Microsoft documentation, regularly updated, based on real customer engagements
- **Methodology disclosed**: yes — "Based on our engagements with Microsoft Azure customers, we've identified some of the most common performance issues that customers see in production"
- **Conflicts of interest**: possible — Azure-focused, but antipatterns are technology-agnostic
- **Overall credibility**: high

## Summary
Catalog of 10 common performance antipatterns identified from Azure customer engagements. Each antipattern represents "common defective processes and implementations within organizations" that cause scalability problems under production load. Emphasizes that antipatterns often appear when moving from on-premises to cloud, or creep in as features are added to clean initial designs. Links to Cloud Design Patterns catalog for resolutions.

## Key points
- **Testing vs production gap**: "It's difficult to simulate real users in a test environment... The only completely sure way to understand how a system behaves under load is to observe it in production"
- **When antipatterns appear**: "Sometimes an application inherits a design that worked on-premises, but doesn't scale in the cloud. Or an application might start with a very clean design, but as new features are added, one or more of these antipatterns creeps in"
- **10 antipatterns cataloged**:
  1. **Busy Database**: "Offloading too much processing to a data store"
  2. **Busy Front End**: "Moving resource-intensive tasks onto background threads" [should not be on front end]
  3. **Chatty I/O**: "Continually sending many small network requests"
  4. **Extraneous Fetching**: "Retrieving more data than is needed, resulting in unnecessary I/O"
  5. **Improper Instantiation**: "Repeatedly creating and destroying objects that are designed to be shared and reused"
  6. **Monolithic Persistence**: "Using the same data store for data with very different usage patterns"
  7. **No Caching**: "Failing to cache data"
  8. **Noisy Neighbor**: "A single tenant uses a disproportionate amount of the resources"
  9. **Retry Storm**: "Retrying failed requests to a server too often"
  10. **Synchronous I/O**: "Blocking the calling thread while I/O completes"
- **Resolution path**: "For patterns that resolve these antipatterns, see Cloud design patterns" — direct link to S002 pattern catalog

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Antipattern count | 10 cataloged | Performance-specific antipatterns from customer engagements |

## Questions this source addresses
- Q6: Anti-pattern Recognition (10 specific performance antipatterns with detection criteria and symptoms)
- Q4: Tradeoffs & Costs (each antipattern explains why it occurs and what cost it imposes)
- Q7: Practical Examples (each antipattern page includes sample code showing the problem and solution — not in this summary, but available via drill-down)

## Connections to other sources
- Resolved by: S002 (Azure patterns catalog) — explicit bidirectional link between antipatterns and their pattern-based solutions
- Complements: All pattern sources — provides the "what not to do" perspective on architecture decisions

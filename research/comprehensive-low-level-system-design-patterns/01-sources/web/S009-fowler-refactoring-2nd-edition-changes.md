## Citation block
- **ID**: S009
- **Title**: Changes for the 2nd Edition of Refactoring
- **Author / org**: Martin Fowler
- **URL**: https://martinfowler.com/articles/refactoring-2nd-changes.html
- **Date published**: 2018-09-05
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Martin Fowler, renowned software architect and author
- **Publication credibility**: high — authoritative source on refactoring and design patterns
- **Methodology disclosed**: yes — documents evolution of refactoring catalog
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
Documents the evolution of Martin Fowler's Refactoring catalog from 1st to 2nd edition, showing how refactoring patterns have been renamed, generalized, combined, or dropped based on 20+ years of industry experience. Provides insight into pattern evolution, particularly the shift from object-centric to function-centric patterns and the removal of patterns that proved less useful in practice. Highlights 15 new refactorings and the consolidation of related patterns (e.g., Add/Remove/Rename Parameter → Change Function Declaration).

## Key points
- **Pattern consolidation trend**: Many first-edition refactorings were combined into more general forms (Add Parameter, Remove Parameter, Rename Method → Change Function Declaration)
- **Language evolution impact**: Refactorings generalized to reflect "less object-centric nature" (Extract Method → Extract Function)
- **Pattern pruning**: 68 original refactorings reduced; some dropped entirely, others combined or generalized
- **New refactorings added**: 15 completely new refactorings including Replace Loop with Pipeline, Replace Subclass with Delegate, Split Phase
- **"Big refactorings" removed from book**: Moved to web essays — better format for exploratory, tangential topics
- **Catalog as living document**: Online catalog updated to reflect current best practices rather than frozen in print

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Original refactoring count | 68 | First edition (1999) |
| New refactorings added | 15 | Second edition (2018) |
| Renamed/generalized | ~25 | e.g., Extract Method → Extract Function |
| Dropped entirely | ~20 | Patterns that proved less useful |

## Questions this source addresses
- Q6: How have modern languages and frameworks absorbed or automated certain classical design patterns?
- Meta: How do patterns evolve over time based on real-world usage data?

## Connections to other sources
- Extends: Understanding of pattern lifecycle and pressure evolution
- Meta-pattern: Shows that patterns themselves should be refactored when language/practice evolves
- Supports: Pressure-first lens — patterns dropped when they ceased to address real pressures

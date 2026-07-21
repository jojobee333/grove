# Module 4 Reflections — Strategy Design

## Prompt 1
A momentum strategy and a mean reversion strategy are tested on the same stock over the same 10-year period. The momentum strategy shows superior performance. Does this mean momentum is a better strategy than mean reversion? What factor about the test period might explain the result?

**Model answer guidance:** A 10-year period may have been predominantly trending (e.g., the 2009–2021 bull market) — conditions that systematically favor momentum. The same period may have been poor for mean reversion. A fair comparison requires testing both across multiple market regimes: bull, bear, and sideways. Neither archetype is universally superior.

---

## Prompt 2
Write out a complete mean reversion strategy specification including: (a) the asset universe, (b) the Z-score calculation parameters, (c) the entry threshold, (d) the exit condition, (e) the stop-loss, and (f) the position sizing rule.

**Model answer guidance:** Any internally consistent specification is valid. Example: (a) S&P 100 large-cap stocks; (b) 20-day mean and standard deviation; (c) Z < −2 to buy, Z > +2 to short; (d) close when |Z| < 0.5; (e) close if position moves further to Z ± 3; (f) 1% of portfolio risk per trade with stop-loss level determining size. Evaluate on specificity and completeness.

---

## Prompt 3
Pairs trading between two airline stocks (Delta and United) breaks down during a period when one airline files for bankruptcy protection. What does this case study teach us about the assumptions underlying pairs trading, and how might a quant protect against this type of failure?

**Model answer guidance:** Pairs trading assumes stable, persistent cointegration. A fundamental event (bankruptcy, merger, competitive disruption) can permanently alter the relationship. Protection strategies: (1) maximum holding period (close the trade after N days regardless of Z-score); (2) hard stop-loss in terms of dollar loss; (3) monitor for fundamental news events; (4) use multiple pairs to diversify.

---

## Prompt 4
The 1–2% risk-per-trade rule is often described as "portfolio management 101." Why might professional quants sometimes violate this rule deliberately — and under what conditions might taking a larger position be justified?

**Model answer guidance:** Valid reasons to take larger positions: high-conviction signals with multiple confirming indicators, low-correlation opportunities (portfolio diversification reduces overall risk even if individual position exceeds 2%), strategies with very tight stop-losses (technical stop very close to entry). Risk: overconfidence. The "Kelly Criterion" provides a mathematical framework for sizing larger positions when win probability and win/loss ratio are well-established.

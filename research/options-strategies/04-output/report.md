# Research Report — Options Strategies

**Author**: Strata Research Pipeline
**Date**: 2026-05-12
**Sources**: 3 (S001–S003, all Investopedia, high credibility)

---

## 1. Introduction

This report covers the primary options trading strategies appropriate for retail traders, organized by market outlook and risk profile. Building directly on the fundamentals track, it addresses: which strategies to use for bullish/bearish/neutral outlooks, how multi-leg spreads cap risk, how to generate income through premium selling, and how to profit from expected volatility.

## 2. Research Questions and Coverage

| Q# | Question | Answered By | Confidence |
|----|----------|-------------|------------|
| Q1 | What strategies are used for different market outlooks? | S002 | Strong |
| Q2 | How do covered calls and cash-secured puts work? | S002, S003 | Strong |
| Q3 | How do iron condors and other multi-leg strategies work? | S001, S002 | Strong |
| Q4 | When should traders use spreads vs. single-leg options? | S001, S002 | Strong |
| Q5 | How do straddles and strangles work for volatility trading? | S002 | Strong |

## 3. Key Findings

### 3.1 Strategy Classification (CLAIM-S01)
Strategies are classified by market outlook and risk profile:
- Bullish: covered call, married put, bull call spread, collar
- Bearish: bear put spread
- Neutral (range-bound): iron condor, iron butterfly, butterfly
- High-volatility: straddle, strangle

### 3.2 Covered Calls and Cash-Secured Puts (CLAIM-S02, CLAIM-S06)
Covered call: own 100 shares + sell OTM call. Collect premium; cap upside at strike. Works best when bullish-to-neutral and IV is elevated. Cash-secured put: sell put + hold cash equal to strike. Functionally equivalent to covered call. Both generate income from theta decay.

Example (S003): TSJ stock at $25, sell $27 strike call for $0.75. Max profit = $0.75 + ($27 − $25) = $2.75/share = $275. Max loss = $25 − $0.75 = $24.25 (stock goes to zero).

### 3.3 Iron Condor (CLAIM-S03, CLAIM-S04)
Four-leg strategy: bull put spread (below current price) + bear call spread (above current price). Net credit at entry = max profit. Max loss = spread width − net credit. Benefits from theta and low IV (negative vega, positive theta).

Example (S001): VOO at $450. Long $435P / Short $440P / Short $460C / Long $465C. Net credit: $2.00 ($200). Max loss: $300. Breakevens: $438 / $462.

### 3.4 Spreads vs. Naked Options (CLAIM-S04)
Spreads cap both maximum gain AND maximum loss. A naked short put risks the full strike price. A bull put spread on the same trade caps loss to the spread width. The trade-off: lower premium collected in exchange for defined risk. Spreads are the correct tool for retail traders.

### 3.5 Straddles and Strangles (CLAIM-S05)
Straddle: buy ATM call + ATM put, same strike. Strangle: buy OTM call + OTM put. Both profit from large moves in either direction.

Example (S002): Starbucks strangle — buy $52C + $48P for total $585. Breakevens: $42.15 (downside) and $57.85 (upside). The underlying must move more than 11% in either direction to profit.

## 4. Research Gaps

1. **G1 (IV rank)**: No source covers how to use IV rank/percentile to time entry into premium-selling strategies.
2. **G2 (Position sizing)**: Margin requirements and capital allocation for multi-leg strategies not addressed.
3. **G3 (Adjustments)**: Rolling and repair techniques for losing spread positions not covered.
4. **G4 (Commission drag)**: Commission impact on spread profitability not quantified.

## 5. Sources

| ID | Title | Author | Date |
|----|-------|--------|------|
| S001 | Iron Condor | Cedric Thompson, Investopedia | Feb 2025 |
| S002 | 10 Options Strategies Every Investor Should Know | Lucas Downey, Investopedia | Dec 2025 |
| S003 | Covered Calls | Akhilesh Ganti, Investopedia | Jan 2026 |

## 6. Conclusion

Options strategies range from simple income generation (covered calls) to complex multi-leg structures (iron condors). All strategies are fundamentally rule-based: enter at specific conditions, exit at defined profit/loss targets. This rule-based nature makes them ideal candidates for automation. All 5 research questions answered to strong confidence.
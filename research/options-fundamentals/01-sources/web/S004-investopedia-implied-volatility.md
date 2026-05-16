## Citation block
- **ID**: S004
- **Title**: How Implied Volatility (IV) Works With Options and Examples
- **Author / org**: Akhilesh Ganti / Investopedia
- **URL**: https://www.investopedia.com/terms/i/iv.asp
- **Date published**: unknown (updated December 10, 2025)
- **Date accessed**: 2026-05-12
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Akhilesh Ganti, reviewed by Gordon Scott CMT, fact-checked by Vikki Velasquez
- **Publication credibility**: high — Investopedia, full editorial and fact-check process
- **Methodology disclosed**: n/a — educational definition and explainer
- **Conflicts of interest**: possible — broker affiliate links, editorially independent
- **Overall credibility**: high

## Summary
Comprehensive explanation of implied volatility (IV) — what it is, how it's calculated (by working backward from market option prices using Black-Scholes), how it relates to market sentiment and the VIX, and how it affects option premiums. Covers the difference between historical (realized) volatility and IV, the relationship between IV and standard deviation for expected price move calculation, and the volatility skew/smile phenomenon.

## Key points
- Implied volatility measures how much the market believes the price of an asset will move in the future — it is forward-looking and derived from current option prices, not directly observable.
- IV is extracted from market prices by working backward through an options pricing model (typically Black-Scholes): start with the option's market price, solve for the volatility input.
- IV does not indicate direction of movement — only expected magnitude.
- "Implied volatility is often used as a heuristic gauge of market sentiment, particularly fear and uncertainty. It tends to be low when markets are calm... but can spike higher when there's a lot of uncertainty."
- The CBOE Volatility Index (VIX) measures IV of S&P 500 options — it is the market's "fear gauge."
- High IV → higher option premiums (for both calls and puts). Low IV → cheaper options.
- IV is expressed as annualized percentage: a stock with IV of 20% means the market expects ~20% price move over the year.
- Monthly volatility = annual IV / √12. Example: 20% IV stock, monthly vol = 20%/√12 ≈ 5.77%, so 1 standard deviation monthly move = $5.77 on a $100 stock.
- Volatility skew: downside puts typically have higher IV than equivalent calls (investors demand protection).
- Low IV favors premium-selling strategies (iron condors, covered calls); high IV favors premium-buying strategies (straddles, strangles).

## Data and statistics
| Claim | Value | Context |
|---|---|---|
| Monthly vol from 20% annual IV | ~5.77% | 20% / √12 |
| 1 SD move (example) | $5.77 | $100 stock, 20% IV, 1 month |
| 1 SD probability coverage | 68% | Standard normal distribution |
| 2 SD probability coverage | 95% | Standard normal distribution |

## Questions this source addresses
- Q4: Implied volatility — what it is, how it's calculated, how it affects options prices, VIX as market IV gauge

## Connections to other sources
- Agrees with: S002 (vega measures IV sensitivity), S003 (Black-Scholes uses IV as input)
- Extends: S003 — explains what IV is and how it's derived, which S003 uses as a pricing input

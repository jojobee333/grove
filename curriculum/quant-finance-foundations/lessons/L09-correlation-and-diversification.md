# Correlation and diversification

**Module**: M05 · Portfolios and diversification · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O5 · **Atoms**: A089, A090, A091, A092, A093, A094, A097, A082, A083, A088

## Why this matters
Holding more than one asset is the oldest free lunch in finance, except that it is not entirely free and not quite lunch: it lowers risk without raising expected return, and only when the assets do not all move together. The measure of "move together" is correlation. This lesson delivers the first half of outcome O5.

## Prior knowledge check
1. Annual volatility is 20%. What is the monthly volatility, roughly?
2. What happens to a Sharpe ratio if volatility doubles and excess return stays the same?

<details><summary>Answers</summary>

1. 20% / √12 ≈ 5.8%.
2. It halves.
</details>

## Core idea
**Diversification.** Diversification is one of two general ways to reduce investment risk, the other being hedging A089. Holding a single stock is risky; it is not unusual for one stock to go down 50 percent in a year, but it is much less common for a randomly selected portfolio of 20 stocks to fall that much A090.

**What it does and does not do.** If the prior return expectations of all assets are identical, a diversified portfolio has the same expected return as an undiversified one, only with a narrower range of outcomes A091. A diversified portfolio's return can never exceed that of the top-performing holding, but is always higher than that of the worst A092. So diversification trades away the best outcome and the worst outcome at once.

**Correlation is the mechanism.** For two assets, portfolio variance is wA²σA² + wB²σB² + 2·wA·wB·σA·σB·ρAB A082. The last term is where correlation ρ enters. If all pairs of assets have correlation of 1, the portfolio standard deviation is the weighted sum of the asset standard deviations, the highest possible for those weights A083. Any correlation below 1 pulls it below that. You can measure sample covariance and Pearson or Spearman correlation in Python's statistics module A088.

**How many holdings?** There is no magic number. Thirty stocks is the figure often quoted, though it can be as low as ten if carefully chosen A093. One 1985 book reported that most of the value of diversification comes from the first 15 or 20 different stocks in a portfolio A094. More baskets also cost more: holding many may increase costs A097.

## Worked example
Two assets, each with 20% volatility, held 50/50. Using the formula A082:

variance = 0.25 × 0.04 + 0.25 × 0.04 + 2 × 0.25 × 0.04 × ρ = 0.02 + 0.02ρ.

| Correlation ρ | Portfolio variance | Portfolio volatility |
|---|---|---|
| 1.0 | 0.04 | 20.0% |
| 0.5 | 0.03 | 17.3% |
| 0.0 | 0.02 | 14.1% |
| −1.0 | 0.00 | 0.0% |

At ρ = 1 there is no benefit; the deviation is just the weighted sum A083. At ρ = 0 volatility falls by about 29% with no change in expected return A091. At ρ = −1 the two would cancel exactly, a theoretical extreme.

Expected return is the weighted average either way: if both assets expect 6%, the portfolio expects 6% for every ρ A091. The whole gain is in the risk column.

One caution: correlations are estimated from history, and the 14.1% figure is only as good as that estimate.

## Try it
1. One blank. Diversification leaves expected return ____ if all assets have identical expectations A091.
2. Two blanks. The correlation term in the two-asset variance formula is multiplied by 2·wA·wB·σA·σB and by ____; at ρ = 1 the portfolio deviation equals the ____ sum of the deviations A082 A083.
3. Fresh problem. Two assets with 30% volatility each, 50/50, ρ = 0. What is the portfolio volatility?

<details><summary>Solutions</summary>

1. Unchanged.
2. ρ; weighted.
3. Variance = 0.25×0.09 + 0.25×0.09 = 0.045; deviation = √0.045 = 21.2% A082.
</details>

## Common mistakes
- **"Diversification raises expected return."** It narrows outcomes without raising expected return A091.
- **"Thirty stocks is the answer."** There is no magic number A093.
- **"More holdings always help equally."** Most of the gain comes from the first 15 or 20 A094.
- **Treating ρ = 1 as diversified.** Perfectly correlated assets give no variance benefit A083.
- **Ignoring cost.** Many baskets can increase costs A097.

## Retrieval practice
1. (Recall) What are the two general techniques for reducing investment risk?
2. (Why) Why can a diversified portfolio never beat its best holding?
3. (Apply) Two assets with equal 10% volatility, 50/50, correlation 1. What is the portfolio volatility?

<details><summary>Answers</summary>

1. Diversification and hedging A089.
2. Its return is a weighted blend of its holdings' returns, so it is bounded by the best and worst A092.
3. 10%, the weighted sum of the deviations A083.
</details>

## Summary & links
- Diversification narrows outcomes; expected return stays the same A091 A092.
- Correlation enters the variance formula and controls the benefit A082 A083.
- There is no magic number of holdings A093 A094.

---

**Atoms**: A089, A090, A091, A092, A093, A094, A097, A082, A083, A088 · ← [Previous](./L08-black-monday-1987.md) · [Next](./L10-mean-variance.md) →

Go deeper: [S008](../../../../vault/research/quant-finance-foundations/01-sources/web/S008-modern-portfolio-theory-wikipedia.md) · [S019](../../../../vault/research/quant-finance-foundations/01-sources/web/S019-diversification-in-finance-wikipedia.md) · [S028](../../../../vault/research/quant-finance-foundations/01-sources/web/S028-python-statistics-module-documentation.md)

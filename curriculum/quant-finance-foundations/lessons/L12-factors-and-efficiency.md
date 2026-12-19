# Factor models and market efficiency

**Module**: M06 · Pricing models: CAPM, factors, efficiency · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O6 · **Atoms**: A105, A106, A107, A108, A109, A110, A111, A112, A113, A114, A115, A116, A117

## Why this matters
If CAPM leaves a lot of return unexplained, researchers add more explanatory factors. And if prices already reflect available information, how could anyone beat a benchmark? These two ideas, factor models and market efficiency, frame most arguments about whether returns can be predicted. This lesson completes outcome O6.

## Prior knowledge check
1. What does CAPM use to measure an asset's risk?
2. Why does CAPM not pay for unsystematic risk?

<details><summary>Answers</summary>

1. Beta, its sensitivity to market (non-diversifiable) risk.
2. It can be diversified away.
</details>

## Core idea
**Fama–French three factors.** Eugene Fama and Kenneth French designed their three-factor model in 1992 to describe stock returns A105. The three factors are market excess return, the outperformance of small versus big companies (SMB) and the outperformance of high book-to-market versus low book-to-market companies (HML) A106. Stocks are split into small and big by the median NYSE market capitalization, and into low, medium and high book-to-market using 30, 40 and 30 percent breakpoints, forming six portfolios A107.

**Explanatory power.** The three-factor model is reported to explain over 90 percent of diversified portfolio returns, compared with about 70 percent for CAPM within sample A108. In emerging markets, the book-to-market factor retains explanatory ability but the size factor performs poorly A109. In 2015 Fama and French added profitability (RMW) and investment (CMA) factors A110.

**The data.** The Ken French data library publishes the factor series used for the models, such as the market, size and value factors A111. Its terms do not allow redistribution of the data in any form, including in distributed software A112. Using it for your own analysis is different from republishing it.

**Efficient markets.** A direct implication of the efficient-market hypothesis is that it is impossible to beat the market consistently on a risk-adjusted basis A113. Fama's 1970 review classified tests into weak-form, semi-strong-form and strong-form tests A114. The EMH does not necessarily imply that prices are unpredictable, since expected returns can rise to compensate for risk A115. Alfred Cowles found in the 1930s and 1940s that professional investors were generally unable to outperform the market A116, and studies from the 1930s to the 1950s found that US stock prices followed a random walk model in the short term A117.

**The joint problem.** Any test of efficiency is also a test of a risk model. A pattern that looks like a missed opportunity may be compensation for a risk the model omits.

## Worked example
Use illustrative numbers in the three-factor equation r = Rf + β(Rm − Rf) + bs·SMB + bv·HML + α A106.

- Rf = 3%; market premium 5%; SMB premium 2%; HML premium 3%.
- A fund has β = 1.1, bs = 0.4 and bv = −0.2.
- Predicted return = 3% + 1.1 × 5% + 0.4 × 2% + (−0.2) × 3% = 3 + 5.5 + 0.8 − 0.6 = 8.7%.

Compare with CAPM, which would give 3% + 1.1 × 5% = 8.5%. The extra 0.2 points is the net effect of the size and value tilts. If the fund actually earned 9.5%, the three-factor alpha is 0.8% while the CAPM alpha is 1.0%. A model with more factors can shrink what looks like skill.

Note what the coefficient means: bv is negative, so the fund leans toward low book-to-market ("growth") stocks. Coefficients can be negative as well as positive.

On efficiency: if a strategy earns 2% above CAPM, the EMH reading is not "impossible" but "is a risk missing from the model, or is it luck, or a data artifact?" A115.

## Try it
1. One blank. The 2015 five-factor model added profitability and ____ factors A110.
2. Two blanks. Fama's 1970 review classified tests into weak, ____ and ____ forms A114.
3. Fresh problem. Rf 2%, β 1.0, market premium 6%, bs 0.5 with SMB premium 2%, bv 0. Predicted return?

<details><summary>Solutions</summary>

1. Investment (CMA).
2. Semi-strong; strong.
3. 2% + 6% + 1% + 0 = 9% A106.
</details>

## Common mistakes
- **"Factor models are laws."** The 90 versus 70 percent figure is within sample A108.
- **"Factors work equally everywhere."** The size factor performs poorly in emerging markets A109.
- **"EMH means prices are unpredictable."** It does not necessarily imply that A115.
- **Redistributing the library data.** Redistribution is not allowed A112.
- **Ignoring the joint hypothesis.** Testing efficiency also tests the risk model A115.

## Retrieval practice
1. (Recall) What do SMB and HML stand for?
2. (Why) Why is the EMH not the same as "prices are unpredictable"?
3. (Apply) A published result says the three-factor model explains 90% of returns versus 70% for CAPM. What caveat applies?

<details><summary>Answers</summary>

1. Small-minus-big (size) and high-minus-low (book-to-market) A106.
2. Expected returns can rise to compensate for risk, so predictable moves can still be fair compensation A115.
3. The figures are within sample, so out-of-sample performance may differ A108.
</details>

## Summary & links
- Fama–French adds size and value factors to the market factor A105 A106; 2015 added RMW and CMA A110.
- Data use is licensed, with no redistribution A111 A112.
- EMH has three forms and concerns risk-adjusted outperformance A113 A114 A115.

---

**Atoms**: A105, A106, A107, A108, A109, A110, A111, A112, A113, A114, A115, A116, A117 · ← [Previous](./L11-capm.md) · [Next](./L13-microstructure-and-data-bias.md) →

Go deeper: [S012](../../../../vault/research/quant-finance-foundations/01-sources/web/S012-fama-french-three-factor-model-wikipedia.md) · [S015](../../../../vault/research/quant-finance-foundations/01-sources/web/S015-efficient-market-hypothesis-wikipedia.md) · [S027](../../../../vault/research/quant-finance-foundations/01-sources/web/S027-kenneth-r-french-data-library.md)

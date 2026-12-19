# CAPM and beta

**Module**: M06 · Pricing models: CAPM, factors, efficiency · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O6 · **Atoms**: A098, A099, A100, A101, A102, A103, A104

## Why this matters
CAPM is the simplest model that links risk to expected return, and almost every later model is defined by how it departs from it. It is also a model that is taught everywhere and rejected by many tests, which makes it a good lesson in holding a useful idea and its limits together. This lesson starts outcome O6.

## Prior knowledge check
1. Which part of an asset's risk can diversification remove?
2. What is a risk-free asset in practice?

<details><summary>Answers</summary>

1. The part specific to the individual asset.
2. Short-term government securities such as Treasury bills.
</details>

## Core idea
**What CAPM says.** CAPM is a model used to determine a theoretically appropriate required rate of return of an asset, taking into account its sensitivity to non-diversifiable risk, represented by beta A098. The security market line is E(Ri) = Rf + βi (E(RM) − Rf), where the slope is the market risk premium A099.

**Two kinds of risk.** Systematic risk is the risk common to all securities, while unsystematic risk is the risk associated with individual assets A100. A portfolio of approximately 30 to 40 securities in developed markets such as the UK or US can be sufficiently diversified that risk exposure is limited to systematic risk only A102. The idea: you are not paid for risk you could have diversified away; you are paid for the market risk you cannot.

**Reading beta.** Betas exceeding one signify more than average riskiness, and betas below one indicate lower than average risk A101. Beta is a sensitivity: how much the asset moves when the market moves.

**History.** CAPM was introduced independently by Treynor, Sharpe (1964), Lintner (1965) and Mossin (1966), building on Markowitz A103. Fischer Black (1972) developed a zero-beta CAPM that does not assume a riskless asset and was found more robust against empirical testing A104.

**How well does it work?** CAPM fails many empirical tests, yet it remains popular as a baseline for teaching and for rough required-return estimates. Treat it as a benchmark model, not as a law.

## Worked example
Risk-free rate 3%, expected market return 8%, so the market risk premium is 5% (illustrative).

| Beta | Expected return |
|---|---|
| 0 | 3% + 0 × 5% = 3% |
| 0.5 | 3% + 0.5 × 5% = 5.5% |
| 1.0 | 3% + 1.0 × 5% = 8% |
| 1.2 | 3% + 1.2 × 5% = 9% A099 |

A beta of 1.2 is above one, so the asset is riskier than the average A101, and CAPM says its required return is higher: 9%.

Next, a sanity check on systematic risk: add stocks to a portfolio and unsystematic risk shrinks while the market-related part stays; at about 30 to 40 well-chosen stocks the remainder is mostly systematic A102. That is why beta, not total volatility, is the CAPM's measure of an individual security's contribution.

Interpret a surprise: suppose an asset earns 2 percentage points more than CAPM predicts for its beta. CAPM says that is a "positive alpha"; a skeptic asks whether the model, not the asset, is wrong. Both can be true, and that tension is the subject of the next lesson.

## Try it
1. One blank. Beta measures sensitivity to ____ risk A098.
2. Two blanks. The slope of the security market line is the market ____ premium, and a beta below one means ____ than average risk A099 A101.
3. Fresh problem. Rf = 2%, market return 7%, beta 0.8. What does CAPM give?

<details><summary>Solutions</summary>

1. Non-diversifiable (systematic).
2. Risk; lower.
3. 2% + 0.8 × 5% = 6% A099.
</details>

## Common mistakes
- **"Beta measures total risk."** It measures non-diversifiable risk only A098 A100.
- **"CAPM is proven."** It fails many empirical tests A098.
- **"Thirty to forty stocks removes all risk."** It removes most unsystematic risk, leaving systematic risk A102.
- **Forgetting the risk-free rate.** The formula starts at Rf A099.
- **Crediting one author.** Several authors introduced it independently A103.

## Retrieval practice
1. (Recall) Write the security market line.
2. (Why) Why does CAPM pay only for systematic risk?
3. (Apply) Rf 3%, market 9%, beta 1.5. Expected return?

<details><summary>Answers</summary>

1. E(Ri) = Rf + βi (E(RM) − Rf) A099.
2. Unsystematic risk can be diversified away, so it need not be compensated A100 A102.
3. 3% + 1.5 × 6% = 12% A099.
</details>

## Summary & links
- CAPM prices assets by beta times the market risk premium A099.
- Systematic risk cannot be diversified; unsystematic risk can A100 A102.
- It is a widely taught baseline that many tests reject A098.

---

**Atoms**: A098, A099, A100, A101, A102, A103, A104 · ← [Previous](./L10-mean-variance.md) · [Next](./L12-factors-and-efficiency.md) →

Go deeper: [S009](../../../../vault/research/quant-finance-foundations/01-sources/web/S009-capital-asset-pricing-model-wikipedia.md)

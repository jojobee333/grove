# Volatility and its conventions

**Module**: M03 · Risk and volatility · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O3 · **Atoms**: A044, A045, A046, A047, A048, A049, A050, A051, A052, A053, A054, A055

## Why this matters
Return tells you what happened; volatility tells you how bumpy the ride was. Almost every risk number you will meet, from a fund factsheet to a portfolio model, is built on one calculation: the standard deviation of returns, scaled to a convenient time unit. Getting its conventions right is outcome O3, and a surprising number of errors come from tools that disagree about one divisor.

## Prior knowledge check
1. What is the geometric average of +10% and +21%?
2. Which return type adds across periods?

<details><summary>Answers</summary>

1. 1.10 × 1.21 = 1.331; the square root is 1.1537, about 15.4%.
2. Log returns.
</details>

## Core idea
**What volatility is.** Historic volatility measures a time series of past market prices, while implied volatility is backed out from the market price of a traded option A044. Realized volatility is the square root of realized variance, the average of squared returns A045. In plain terms it is the typical size of a deviation of the return from its mean.

**Scaling with time.** Volatility scales with the square root of time, because some fluctuations are expected to cancel out A046. A common convention assumes 252 trading days a year, so annual volatility is the daily standard deviation times the square root of 252 A047. The scaling is accurate only for a random walk whose steps have finite variance A050.

**Where it is used.** Volatility is a parameter of the Black–Scholes option pricing model A051, which is why implied volatility is quoted for options.

**Two standard deviations.** There are two standard conventions. The population standard deviation divides the sum of squared deviations by N; the sample version divides by N − 1. NumPy divides by N minus ddof, and its default ddof is zero, which gives the population version A052. Many other libraries use N − 1 A053. Python's statistics module is explicit: stdev is the sample standard deviation and pstdev the population one A054. For financial return samples you almost always want the sample version, because you are estimating the spread of a process from a limited history.

**A note on the mean.** The mean is strongly affected by outliers and is not necessarily a typical data point A055. Standard deviation inherits this sensitivity, since squaring magnifies large deviations.

## Worked example
Five daily returns (illustrative): +1.0%, −2.0%, +1.5%, +0.5%, −1.0%.

1. The mean is 0 (they sum to zero), so each deviation is the return itself.
2. Squared deviations: 0.0001, 0.0004, 0.000225, 0.000025, 0.0001. Their sum is 0.00085.
3. Population: variance 0.00085/5 = 0.00017, so the deviation is 0.013038 A052.
4. Sample: variance 0.00085/4 = 0.0002125, so the deviation is 0.014577 A054.
5. Annualize the sample figure: 0.014577 × √252 = 0.014577 × 15.8745 = 0.2314, or about 23.1% a year A047. The population figure gives 20.7%, so the choice of divisor moved the answer by more than 2 percentage points on this tiny sample A053.
6. The textbook case: a daily deviation of 0.01 annualizes to 0.01 × √252 = 0.1587 A048, and to 0.0458 over a month using 252/12 trading days A049.

## Try it
1. One blank. Volatility scales with the square root of ____ A046.
2. Two blanks. NumPy's default ddof is ____, which gives the ____ standard deviation A052.
3. Fresh problem. A daily sample standard deviation is 0.02. Annualize it with 252 days.

<details><summary>Solutions</summary>

1. Time.
2. Zero; population.
3. 0.02 × √252 = 0.02 × 15.8745 = 0.3175, about 31.7% A047.
</details>

## Common mistakes
- **Multiplying daily volatility by 252.** Scale by the square root of 252, not 252 itself A046 A047.
- **Assuming 252 is a law.** It is a convention for trading days A047.
- **Trusting any library's default.** Check whether it divides by N or N − 1 A053.
- **Using square-root scaling on any data.** It is justified for finite-variance random walks, not for heavy tails A050.
- **Equating high volatility with loss.** Volatility measures spread in both directions A045.

## Retrieval practice
1. (Recall) What is the difference between historic and implied volatility?
2. (Why) Why does volatility scale with the square root of time and not linearly?
3. (Apply) Monthly volatility is 4%. Estimate the annual volatility.

<details><summary>Answers</summary>

1. Historic comes from past prices; implied is derived from an option's market price A044.
2. Some fluctuations cancel out, so variance, not deviation, adds A046.
3. √12 × 4% = 3.464 × 4% = 13.9% a year.
</details>

## Summary & links
- Volatility is the standard deviation of returns A045; annualize by √252 A047.
- Sample versus population: know your tool's default A052 A054.
- Square-root scaling assumes finite variance A050.

---

**Atoms**: A044, A045, A046, A047, A048, A049, A050, A051, A052, A053, A054, A055 · ← [Previous](./L04-compounding-and-time-value.md) · [Next](./L06-sharpe-ratio.md) →

Go deeper: [S007](../../../../vault/research/quant-finance-foundations/01-sources/web/S007-volatility-finance-wikipedia.md) · [S024](../../../../vault/research/quant-finance-foundations/01-sources/web/S024-numpy-std-reference-documentation.md) · [S028](../../../../vault/research/quant-finance-foundations/01-sources/web/S028-python-statistics-module-documentation.md)

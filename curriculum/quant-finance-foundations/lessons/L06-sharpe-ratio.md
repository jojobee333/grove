# The Sharpe ratio

**Module**: M03 · Risk and volatility · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O3 · **Atoms**: A056, A057, A058, A059, A060, A061, A062

## Why this matters
A fund that returned 12% with wild swings and a fund that returned 9% with calm ones are not obviously comparable. The Sharpe ratio is the standard first answer: how much return did you earn above a risk-free alternative, per unit of volatility? It is also a classic way to be fooled, which is the second half of outcome O3.

## Prior knowledge check
1. A daily deviation is 0.01. What is the annualized volatility using 252 days?
2. What does the risk-free rate represent?

<details><summary>Answers</summary>

1. 0.01 × √252 ≈ 0.1587.
2. The return available on an asset with no meaningful default risk, in practice often short-term government securities.
</details>

## Core idea
**Definition.** The Sharpe ratio measures the performance of an investment relative to a risk-free asset after adjusting for its risk A056. The formula is (return − risk-free rate) divided by the standard deviation of returns. A portfolio with expected return 12%, standard deviation 10% and a 5% risk-free rate has a Sharpe ratio of (0.12 − 0.05)/0.10 = 0.7 A057.

**Reading it.** Higher is better, comparisons need the same time scale (annualize both), and values only mean something relative to alternatives. Berkshire Hathaway had a Sharpe ratio of 0.79 for 1976 to 2017, versus 0.49 for the US stock market over the same period A058. That is one example from one period, not a prediction.

**Why it can mislead.** The ratio treats volatility as the only risk. Ponzi schemes have a high empirical Sharpe ratio until they fail A059. A fund that sells low-strike put options will earn small steady premiums and show a high Sharpe ratio until one of those puts is exercised and creates a large loss A060. Both have smooth returns up to a catastrophic event that the standard deviation never saw.

**How much data.** A reliable empirical estimate requires return data over a period long enough for all aspects of the strategy returns to be observed A061. A strategy observed only in calm years has not shown you its bad side.

**A quirk.** A negative Sharpe ratio can be made higher by increasing volatility, so for negative values the ratio does not match typical investor preferences A062. Do not rank losing strategies by Sharpe.

## Worked example
Compare two funds over a year, with a risk-free rate of 2% (illustrative):

- Fund A: return 10%, volatility 20%. Sharpe = (0.10 − 0.02)/0.20 = 0.40.
- Fund B: return 8%, volatility 12%. Sharpe = (0.08 − 0.02)/0.12 = 0.50 A057.

B earned less but took less risk per unit of return, so B ranks higher on this measure.

Now the sample size problem. Suppose a strategy shows a Sharpe ratio of 0.5 a year over 9 years. A common rough rule is that the t-statistic is the Sharpe ratio times the square root of the number of years: 0.5 × 3 = 1.5, which is not strongly distinguishable from luck A061. With 4 years of a Sharpe of 0.7, the figure is 0.7 × 2 = 1.4. Short histories rarely prove much.

Finally, the tail trap: a seller of low-strike puts collects premium for 59 months and loses 40% in month 60. The first 59 months look like an excellent Sharpe ratio; the last month is what the ratio missed A060.

## Try it
1. One blank. The Sharpe ratio subtracts the ____ rate from the return before dividing by volatility A056.
2. Two blanks. A fund that sells low-strike puts can show a ____ Sharpe ratio until a put is ____ A060.
3. Fresh problem. An asset has 15% expected excess return and 10% standard deviation of excess return. What is its Sharpe ratio?

<details><summary>Solutions</summary>

1. Risk-free.
2. High; exercised.
3. 0.15 / 0.10 = 1.5 A057.
</details>

## Common mistakes
- **Ranking strategies by Sharpe over a short history.** The estimate needs enough data A061.
- **Believing a high Sharpe means safe.** Ponzi schemes and short-put funds look excellent until they fail A059 A060.
- **Comparing Sharpe ratios on different time scales.** Annualize both sides first A056.
- **Using Sharpe to compare negative returns.** Adding volatility can raise a negative ratio A062.

## Retrieval practice
1. (Recall) What does the Sharpe ratio compare an investment to?
2. (Why) Why can a short-put strategy have a high Sharpe ratio before a crash?
3. (Apply) Return 9%, risk-free 3%, volatility 15%. What is the Sharpe ratio?

<details><summary>Answers</summary>

1. A risk-free asset, after adjusting for risk A056.
2. Steady premiums produce low volatility until a large exercised loss arrives A060.
3. (0.09 − 0.03)/0.15 = 0.40 A057.
</details>

## Summary & links
- Sharpe = excess return / volatility A056 A057.
- It ignores tail risk, so smooth histories can hide ruin A059 A060.
- It needs long samples and breaks down for negative values A061 A062.

---

**Atoms**: A056, A057, A058, A059, A060, A061, A062 · ← [Previous](./L05-volatility.md) · [Next](./L07-fat-tails.md) →

Go deeper: [S010](../../../../vault/research/quant-finance-foundations/01-sources/web/S010-sharpe-ratio-wikipedia.md)

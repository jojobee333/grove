# Lesson M2b: Volatility and Risk Metrics

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M2 | Weeks 3–5 | Lesson 2 of 4 | 100-Level
**Estimated Time:** 45 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Define** volatility and explain why it serves as the primary proxy for financial risk
2. **Calculate** standard deviation from a return series
3. **Annualize** daily or weekly volatility correctly using the square root of time rule
4. **Compute** Z-scores and interpret their meaning for trading decisions
5. **Calculate** maximum drawdown and explain why it matters more than standard deviation for some strategies

---

## 1. What Is Risk?

In everyday language, "risk" means the possibility of something bad happening. In quantitative finance, risk has a more precise but somewhat counter-intuitive meaning: **risk is the dispersion of possible outcomes around the expected outcome** — including both better-than-expected and worse-than-expected outcomes.

This definition surprises beginners. Why should upside surprise count as risk? In theory, a strategy that reliably produces +5% every single month is less risky than one that sometimes produces +15% and sometimes −5%, even though the second has higher average returns. The reason: high dispersion makes it harder to plan, harder to size positions correctly, and harder to survive the inevitable bad months.

In practice, three different risk measures serve different purposes:

| Risk Measure | What It Captures | Primary Use |
|--------------|-----------------|-------------|
| **Standard deviation / volatility** | Average dispersion of returns | Sharpe ratio, position sizing, options pricing |
| **Maximum drawdown** | Worst peak-to-trough loss | Investor psychology, strategy stress testing |
| **Value at Risk (VaR)** | Worst loss at a given probability | Regulatory capital requirements, institutional risk desks |

We cover standard deviation and drawdown in this lesson, and incorporate them into full performance metrics in M2c.

---

## 2. Standard Deviation as Volatility

**Volatility** in finance is synonymous with the standard deviation of returns. It measures how much returns vary around their mean.

The sample standard deviation of a return series $\{r_1, r_2, ..., r_n\}$ is:

$$\sigma = \sqrt{\frac{\sum_{i=1}^{n}(r_i - \bar{r})^2}{n - 1}}$$

Where:
- $\sigma$ = standard deviation (volatility)
- $r_i$ = return in period $i$
- $\bar{r}$ = mean return over all periods
- $n$ = number of periods
- We divide by $n-1$ (not $n$) for the **sample** standard deviation — this corrects for the fact that we're estimating from a sample, not measuring an entire population

### Worked Calculation

Suppose a strategy produces these 5 weekly returns: +3%, −1%, +2%, −2%, +4%

**Step 1 — Mean:**
$$\bar{r} = \frac{3 + (-1) + 2 + (-2) + 4}{5} = \frac{6}{5} = 1.2\%$$

**Step 2 — Deviations from mean:**
- $3 - 1.2 = +1.8$
- $-1 - 1.2 = -2.2$
- $2 - 1.2 = +0.8$
- $-2 - 1.2 = -3.2$
- $4 - 1.2 = +2.8$

**Step 3 — Squared deviations:**
- $(1.8)^2 = 3.24$
- $(-2.2)^2 = 4.84$
- $(0.8)^2 = 0.64$
- $(-3.2)^2 = 10.24$
- $(2.8)^2 = 7.84$

**Step 4 — Variance:**
$$\sigma^2 = \frac{3.24 + 4.84 + 0.64 + 10.24 + 7.84}{5 - 1} = \frac{26.80}{4} = 6.70$$

**Step 5 — Standard deviation:**
$$\sigma = \sqrt{6.70} = 2.59\%$$

So the weekly volatility is approximately 2.59%. The mean is 1.2% per week; the typical deviation from that mean is ±2.59%.

---

## 3. Annualizing Volatility: The Square Root of Time Rule

Standard deviation computed from daily data gives us daily volatility. But we almost always want to compare across strategies on an annualized basis. How do we convert?

### The Mathematical Foundation

The **square root of time rule** states that for independent returns over $n$ periods, volatility scales with $\sqrt{n}$:

$$\sigma_{annual} = \sigma_{daily} \times \sqrt{252}$$

Where 252 = number of trading days per year.

**Why square root, not n?**

Variance ($\sigma^2$) scales linearly with time. If daily returns are independent and each has variance $\sigma_d^2$, then annual variance is:

$$\sigma_{annual}^2 = n \times \sigma_{daily}^2 = 252 \times \sigma_{daily}^2$$

Taking square roots on both sides:

$$\sigma_{annual} = \sqrt{252} \times \sigma_{daily} \approx 15.87 \times \sigma_{daily}$$

This is exactly analogous to the random walk model from physics: a particle's displacement scales with $\sqrt{t}$, not $t$, because random steps partially cancel each other.

**Important caveat:** The square root of time rule assumes returns are independent across periods. In practice, returns exhibit serial correlation (autocorrelation) — particularly at short time horizons. This means the rule is an approximation, but it's the standard industry convention.

### Worked Example

A strategy earns daily returns with daily standard deviation of 0.8%.

$$\sigma_{annual} = 0.8\% \times \sqrt{252} = 0.8\% \times 15.87 = 12.70\%$$

The strategy has approximately 12.7% annualized volatility.

**Converting between frequencies:**

| From | To | Multiply by |
|------|-----|-------------|
| Daily σ | Annual σ | $\sqrt{252}$ |
| Weekly σ | Annual σ | $\sqrt{52}$ |
| Monthly σ | Annual σ | $\sqrt{12}$ |
| Annual σ | Daily σ | $1/\sqrt{252}$ |

---

## 4. Z-Score: Measuring Deviation in Standard Deviation Units

The **Z-score** standardizes a raw observation into a number that tells you how many standard deviations it is from the mean:

$$Z = \frac{x - \mu}{\sigma}$$

Where:
- $x$ = the observed value
- $\mu$ = the mean (historical average)
- $\sigma$ = the standard deviation

### Z-Score Interpretation

In a normal distribution (the bell curve), the probabilities are:

| Z-Score Range | Probability of Observing |
|---------------|-------------------------|
| Within ±1σ | ~68.3% |
| Within ±2σ | ~95.4% |
| Within ±3σ | ~99.7% |
| Beyond ±2σ | ~4.6% (2.3% on each tail) |
| Beyond ±3σ | ~0.3% (very rare) |

### Z-Score in Trading: Mean Reversion Signals

The Z-score is the primary tool for mean reversion strategies. The logic:

1. Compute the mean and standard deviation of a price (or price ratio, or spread) over a rolling window
2. Compute the Z-score of the current price relative to that historical window
3. If Z < −2 (price is 2 standard deviations below its historical mean), the price is statistically extreme — likely to revert upward → buy signal
4. If Z > +2 (price is 2 standard deviations above its historical mean), price is statistically high → sell/short signal
5. Close the position when Z returns toward 0 (mean reversion)

**Example:**
A stock has a 20-day mean of $100 and 20-day standard deviation of $3.

- Current price: $94
- Z-score: $(94 - 100) / 3 = -2.0$

The stock is 2 standard deviations below its recent mean. In a normal distribution, this happens only ~2.3% of the time. A mean reversion trader would treat this as a buying opportunity.

**Important caveat:** The Z-score assumes returns are normally distributed — a significant simplification. Real financial returns have **fat tails**: extreme events (crashes, rallies) occur far more often than a normal distribution would predict.

---

## 5. Fat Tails and the Limits of the Normal Distribution

The normal distribution is mathematically convenient but empirically misleading for financial returns. Real return distributions have:

**Excess kurtosis (fat tails / leptokurtosis):** The probability of extreme returns (both positive and negative) is substantially higher than the normal distribution predicts.

**Historical evidence:** The 1987 stock market crash (−22.6% in a single day) had an estimated probability under the normal distribution assumption of approximately $1 \times 10^{-160}$ — essentially impossible. Yet it happened. The 2008 financial crisis included multiple 3–5 standard deviation daily moves in a short period.

**Practical implications:**
- A strategy that looks "safe" because its historical Sharpe ratio is high may still experience catastrophic losses from fat-tail events
- Risk models that assume normality (like standard Value at Risk) systematically underestimate extreme risk
- Position sizing based purely on standard deviation may be too aggressive for strategies that operate in volatile regimes

**How to partially account for fat tails:**
- Compute **historical VaR** rather than parametric VaR: look at the actual worst 5% or 1% of daily returns in history
- Use conservative position sizing (full Kelly is based on the normal assumption; half Kelly or quarter Kelly provides a safety buffer)
- Include explicit drawdown-based risk limits that trigger position reduction when losses reach a threshold

---

## 6. Maximum Drawdown

**Maximum drawdown (MDD)** is the maximum peak-to-trough decline in portfolio value during a period. It answers the question: "What is the worst loss I would have experienced if I had bought at the worst possible time?"

$$MDD = \frac{Trough_{value} - Peak_{value}}{Peak_{value}}$$

MDD is expressed as a negative percentage.

### Worked Calculation

Portfolio value over time: $100,000 → $115,000 → $108,000 → $120,000 → $105,000 → $130,000

Drawdown sequence:
- $100K → $115K: +15% (new peak at $115K)
- $115K → $108K: drawdown = $(108K − 115K)/115K = −6.1\%$
- $108K → $120K: recovery (+11.1%), new peak at $120K
- $120K → $105K: drawdown = $(105K − 120K)/120K = −12.5\%$
- $105K → $130K: recovery (+23.8%), new peak at $130K

**Maximum drawdown = −12.5%** (the largest peak-to-trough decline)

### Why MDD Matters More Than Standard Deviation for Many Traders

Standard deviation treats upside and downside symmetrically. MDD only measures the worst downside experience.

From a psychological and practical standpoint, MDD is often a more important risk metric:
- A drawdown is what investors actually *experience*. Watching your portfolio fall from $100K to $87.5K is psychologically different from abstract "volatility."
- Drawdowns affect compound growth: a 25% loss requires a 33.3% gain to recover; a 50% loss requires a 100% gain. The asymmetry of losses means avoiding large drawdowns is crucial for long-term wealth accumulation.
- Many investors, funds, and institutional mandates have explicit maximum drawdown thresholds. Exceeding them triggers mandatory liquidation.

**Recovery time** is closely related to MDD. After a 25% drawdown, how many months until the portfolio makes a new high? A strategy that quickly recovers from drawdowns is fundamentally better than one with the same MDD but a long recovery time.

---

## Key Takeaways

- Volatility (standard deviation) is the primary risk measure in quantitative finance: it measures how much returns deviate from their average
- Annual volatility = daily volatility × √252, because variance scales linearly with time while standard deviation scales with the square root of time
- The Z-score tells you how many standard deviations an observation is from the mean — the foundation of mean reversion trading strategies
- Real financial returns have fat tails: extreme events occur more often than the normal distribution predicts; risk models that assume normality will underestimate tail risk
- Maximum drawdown measures the worst peak-to-trough loss — often more psychologically and practically relevant than standard deviation
- Position sizing and strategy evaluation must account for both volatility (Sharpe) and drawdown (psychological and practical limits)

---

## Exercises

**Exercise 1:** A stock's daily returns over 10 days are (in percent): +1.2, −0.8, +2.1, −1.5, +0.3, −0.5, +1.8, −2.2, +0.9, +1.1
- (a) Compute the mean daily return
- (b) Compute the daily standard deviation (use the sample formula with n−1)
- (c) Annualize the daily standard deviation using √252
- (d) Compute the Z-score for day 8 (return of −2.2%) relative to the other 9 days' mean and standard deviation

**Exercise 2:** A strategy's portfolio value changes as follows: Month 1: $10,000; Month 3: $12,400; Month 5: $11,100; Month 7: $13,800; Month 9: $11,200; Month 12: $14,500.
Compute the maximum drawdown. Identify which months constitute the peak and trough of the worst drawdown.

**Exercise 3 — Conceptual:** A colleague claims: "My strategy has a low maximum drawdown of only 8%, so it's very safe — I can use high leverage." Using the concepts of fat tails and the limitations of historical data, identify two reasons why a low *historical* MDD does not guarantee safety going forward.

# Lesson M2a: Returns and Performance Measurement

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M2 | Weeks 3–5 | Lesson 1 of 4 | 100-Level
**Estimated Time:** 45 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Explain** why returns are more useful than prices for measuring investment performance
2. **Calculate** simple returns and logarithmic returns from price data
3. **Distinguish** when to use simple returns versus logarithmic returns
4. **Compute** holding period returns and annualize them correctly
5. **Calculate** CAGR (Compound Annual Growth Rate) and interpret its meaning

---

## 1. Why Returns, Not Prices

Before we can measure anything about a trading strategy, we need a standard unit of measurement. Prices themselves are not useful for comparison — a stock trading at $500 that rises to $525 has gained $25. A stock trading at $10 that rises to $10.50 has gained $0.50. Which gained more?

In dollar terms, the first stock gained more. But as an investment, both gained exactly 5%. An investor with $10,000 would make exactly the same profit (before transaction costs) from either trade.

**Returns** normalize price changes into a percentage form that is independent of the starting price level. This makes returns:

- **Comparable across assets:** A 5% return on gold and a 5% return on Apple are directly comparable
- **Mathematically workable:** Returns can be averaged, compounded, and used in statistical calculations in ways that raw prices cannot
- **Addable across portfolios:** A portfolio with $1,000 in stock A (returned 3%) and $1,000 in stock B (returned 7%) has an average return of 5% — the straightforward arithmetic works because we're operating in return space

---

## 2. Simple Return

The **simple return** (also called the arithmetic return or percentage return) is the most intuitive measure:

$$r_t = \frac{P_t - P_{t-1}}{P_{t-1}} = \frac{P_t}{P_{t-1}} - 1$$

Where:
- $r_t$ = return for period $t$
- $P_t$ = price at end of period $t$
- $P_{t-1}$ = price at start of period (end of period $t-1$)

### Worked Examples

**Example 1 — Daily return:**
Stock closes at $102.50 today; it closed at $100.00 yesterday.

$$r = \frac{102.50 - 100.00}{100.00} = \frac{2.50}{100.00} = 0.025 = 2.5\%$$

**Example 2 — Negative return:**
Stock closes at $95.00; it was $100.00 at the start.

$$r = \frac{95.00 - 100.00}{100.00} = \frac{-5.00}{100.00} = -0.05 = -5\%$$

**Example 3 — Multi-period simple return:**
A strategy returns 3% in Month 1, then 2% in Month 2. What is the total return over both months?

For simple returns, the 2-period return is NOT simply 3% + 2% = 5%. It is:

$$r_{total} = (1 + r_1)(1 + r_2) - 1 = (1.03)(1.02) - 1 = 1.0506 - 1 = 5.06\%$$

The extra 0.06% comes from the fact that you earned 2% on the 3% gain from Month 1 (compounding). For small returns, this is negligible. For large returns over long periods, it is significant.

This is the fundamental **compounding rule**: returns do not simply add across time periods.

---

## 3. Logarithmic Return

The **logarithmic return** (or log return) is defined as the natural logarithm of the price ratio:

$$r_t^{\log} = \ln\left(\frac{P_t}{P_{t-1}}\right) = \ln(P_t) - \ln(P_{t-1})$$

### Why Logarithms?

Log returns have a mathematical property that makes them far more convenient for quantitative work: they are **additive across time**.

To compound simple returns, you multiply. To compound log returns, you add.

**Proof:**
Multi-period log return from $t=0$ to $t=3$:

$$r_{0 \to 3}^{\log} = \ln\left(\frac{P_3}{P_0}\right) = \ln\left(\frac{P_1}{P_0} \cdot \frac{P_2}{P_1} \cdot \frac{P_3}{P_2}\right) = \ln\frac{P_1}{P_0} + \ln\frac{P_2}{P_1} + \ln\frac{P_3}{P_2}$$

So: $r_{0 \to 3}^{\log} = r_1^{\log} + r_2^{\log} + r_3^{\log}$

This is enormously convenient. Total annual return = sum of 252 daily log returns. No multiplication required.

### Worked Example

From Month 1 (3% simple) and Month 2 (2% simple):

$$r_1^{\log} = \ln(1.03) = 0.02956$$
$$r_2^{\log} = \ln(1.02) = 0.01980$$
$$r_{total}^{\log} = 0.02956 + 0.01980 = 0.04936$$

Converting back to simple return: $e^{0.04936} - 1 = 0.05060 = 5.06\%$ ✓

### Simple vs. Log: When to Use Each

| Situation | Use Simple | Use Log |
|-----------|------------|---------|
| Communicating performance to non-quants | ✓ | |
| Cross-sectional comparison (many assets, same period) | ✓ | |
| Time-series analysis, statistics, modeling | | ✓ |
| Computing average returns over time | | ✓ |
| Returns > 50% in a single period | ✓ | |

For small returns (daily, under ~5%), simple and log returns are virtually identical. The approximation: $\ln(1 + r) \approx r$ for small $r$.

For most quantitative modeling, log returns are preferred because they can be summed, are normally distributed in theory, and work cleanly with statistical techniques.

---

## 4. Holding Period Return

A **holding period return (HPR)** is the total return from the moment you buy an asset to the moment you sell it — regardless of how long that period is.

$$HPR = \frac{P_{end} + D - P_{start}}{P_{start}}$$

Where $D$ = total dividends received during the holding period.

Note that dividends are included in total return. Ignoring dividends understates the true performance of a strategy, particularly for dividend-paying stocks or bond strategies.

**Example:** You buy a stock at $80 and sell it 8 months later at $92. During that period, you receive $2.40 in dividends.

$$HPR = \frac{92 + 2.40 - 80}{80} = \frac{14.40}{80} = 0.18 = 18\%$$

---

## 5. Annualizing Returns

To compare strategies with different holding periods, we standardize performance to an annual basis.

### 5.1 Annualizing Arithmetic Returns

If you earned 5% over 6 months, the annualized equivalent (assuming the same rate is achievable for another 6 months) is:

$$r_{annual} = r_{period} \times \frac{365}{n_{days}}$$

For 6 months (approximately 182 days): $0.05 \times \frac{365}{182} = 0.10 = 10\%$

Note: This is a simple annualization — it ignores compounding. For strategies with holding periods under a year, this is acceptable as a quick estimate.

### 5.2 Compound Annual Growth Rate (CAGR)

CAGR is the correct measure when you want to express the equivalent annual return that, if earned consistently, would produce the observed total return over the full period.

$$CAGR = \left(\frac{V_{final}}{V_{initial}}\right)^{1/n} - 1$$

Where $n$ = number of years.

**Example:** A strategy starts with $10,000 and grows to $15,800 over 4 years.

$$CAGR = \left(\frac{15,800}{10,000}\right)^{1/4} - 1 = (1.58)^{0.25} - 1 = 1.1209 - 1 = 12.09\%$$

This means the strategy was equivalent to earning 12.09% per year, compounded annually, for 4 years.

**Verification:** $10,000 \times (1.1209)^4 = 10,000 \times 1.58 = 15,800$ ✓

CAGR is always lower than simple annualized average return when performance is volatile. This is due to the **variance drag** (volatility drag): the geometric mean is always less than or equal to the arithmetic mean, with the gap increasing as variance increases.

$$CAGR \approx \bar{r} - \frac{\sigma^2}{2}$$

Where $\bar{r}$ is the average simple return and $\sigma^2$ is the variance. This formula shows why reducing volatility can *increase* CAGR even without changing the average return.

---

## 6. Converting Between Time Frequencies

Quantitative traders often need to convert returns computed at one frequency (daily) to another (annual) or back.

### 6.1 Number of Trading Days

Markets do not trade on weekends or holidays. The standard assumption:
- **252 trading days per year** (US equity markets)
- **52 trading weeks per year**
- **12 months per year**

### 6.2 Annualizing from Different Periods

If you compute the average daily return $\bar{r}_d$ for a strategy:

$$r_{annual} = (1 + \bar{r}_d)^{252} - 1$$

For small daily returns, the approximation: $r_{annual} \approx \bar{r}_d \times 252$

**Example:** A strategy earns an average of 0.04% per trading day.
- Exact: $(1.0004)^{252} - 1 = 0.1065 = 10.65\%$
- Approximate: $0.0004 \times 252 = 0.1008 = 10.08\%$

For daily returns this small, the approximation is close enough for rough analysis.

---

## 7. A Practical Return Calculation Walkthrough

Suppose we have the following weekly closing prices for a stock and we want to compute weekly simple returns and a 5-week cumulative return:

| Week | Close | Simple Return |
|------|-------|---------------|
| 0 (start) | $100.00 | — |
| 1 | $103.50 | $(103.50 - 100)/100 = +3.50\%$ |
| 2 | $101.00 | $(101 - 103.50)/103.50 = -2.42\%$ |
| 3 | $106.20 | $(106.20 - 101)/101 = +5.15\%$ |
| 4 | $104.80 | $(104.80 - 106.20)/106.20 = -1.32\%$ |
| 5 | $108.30 | $(108.30 - 104.80)/104.80 = +3.34\%$ |

**Cumulative simple return:** $\frac{108.30 - 100.00}{100.00} = +8.30\%$

**Verification via compounding:** $(1.0350)(0.9758)(1.0515)(0.9868)(1.0334) = 1.0833 - 1 = 8.33\%$ ✓ (small rounding difference)

**Average weekly return (arithmetic mean):** $(3.50 + (-2.42) + 5.15 + (-1.32) + 3.34) / 5 = 8.25/5 = 1.65\%$ per week

**Annualized from weekly data:** $(1.0165)^{52} - 1 = 129.7\%$ per year *(illustrative — based on only 5 data points)*

---

## Key Takeaways

- Returns, not prices, are the correct unit for measuring and comparing investment performance
- Simple return: $r = (P_t - P_{t-1}) / P_{t-1}$ — intuitive and useful for single-period communication
- Logarithmic return: $r^{\log} = \ln(P_t/P_{t-1})$ — additive across time; preferred for statistical analysis
- Multi-period returns compound multiplicatively (simple) or additively (log)
- CAGR is the correct measure of long-run annualized performance; it accounts for compounding
- Volatility drag reduces CAGR below the arithmetic average return — lower volatility increases CAGR
- Standard convention: 252 trading days per year for US equities

---

## Exercises

**Exercise 1:** A stock's prices over 5 consecutive days are: $50, $48, $51, $53, $50. Compute:
- (a) The daily simple returns for each of the 4 days
- (b) The daily log returns for each of the 4 days
- (c) The total cumulative simple return over the 5 days
- (d) The arithmetic mean of daily simple returns (multiply by 252 for rough annualization)

**Exercise 2:** Strategy A earns +20%, then −15%, then +20% in three consecutive years. Strategy B earns exactly 7% per year for three years. Which strategy has the higher CAGR? Verify by computing CAGR for both. Explain why the result is or isn't surprising.

**Exercise 3:** An algorithm generates signals on 60 trades over the course of a year. 38 trades are profitable with an average win of +2.8%. 22 trades are losses with an average loss of −1.9%. What is the strategy's approximate annual return? (Hint: compute the average return per trade and multiply by 60 for a rough linear approximation — note the limitations of this approach.)

# Lesson M2c: Risk-Adjusted Performance Metrics

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M2 | Weeks 3–5 | Lesson 3 of 4 | 100-Level
**Estimated Time:** 50 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Explain** why raw returns are insufficient to evaluate a strategy
2. **Calculate** the Sharpe ratio and interpret its value in context
3. **Distinguish** between the Sharpe ratio, Sortino ratio, and Calmar ratio — and know when each is most appropriate
4. **Compute** profit factor and win rate, and explain their relationship
5. **Evaluate** a strategy using a balanced scorecard of multiple metrics

---

## 1. The Fundamental Problem with Raw Returns

"My strategy returned 35% last year" is not a useful statement without context. To evaluate whether that is genuinely good performance, you need to know:

1. **What risk was taken?** A 35% return achieved by betting everything on a single stock option is not comparable to 35% achieved through a diversified, low-volatility systematic strategy.

2. **What was the benchmark?** If the S&P 500 returned 32% in the same period, a 35% return represents only 3% of genuine outperformance.

3. **How consistent was it?** Did the strategy return 35% gradually and smoothly, or did it lose 40%, then recover, then gain 80% in a final burst?

**Risk-adjusted performance metrics** answer question #1 by combining return and risk into a single number that allows meaningful comparison.

---

## 2. The Sharpe Ratio

The **Sharpe ratio**, developed by William Sharpe in 1966, is the most widely used risk-adjusted performance metric in finance:

$$S = \frac{R_p - R_f}{\sigma_p}$$

Where:
- $R_p$ = annualized portfolio return
- $R_f$ = risk-free rate of return (typically the yield on short-term government bills)
- $\sigma_p$ = annualized standard deviation of portfolio returns
- $(R_p - R_f)$ = **excess return** (the return above what you'd earn with zero risk)

The Sharpe ratio answers: "For every unit of risk I took (as measured by volatility), how much excess return did I earn?"

### 2.1 Computing the Sharpe Ratio

**Method 1 — From individual period returns:**

1. Compute the excess return for each period: $r_i^{excess} = r_i - r_f^{period}$
2. Compute the mean excess return: $\bar{r}^{excess}$
3. Compute the standard deviation of excess returns: $\sigma_{excess}$
4. Annualize: $S = \frac{\bar{r}^{excess}}{\sigma_{excess}} \times \sqrt{252}$ (for daily data)

**Method 2 — From summary statistics (simpler for quick analysis):**

If you have annual return and annual volatility:
$$S = \frac{R_p - R_f}{\sigma_p}$$

**Example:**
A strategy returns 18% per year with annual volatility of 12%. The risk-free rate is 4%.

$$S = \frac{18\% - 4\%}{12\%} = \frac{14\%}{12\%} = 1.17$$

### 2.2 Interpreting the Sharpe Ratio

| Sharpe Ratio | Interpretation |
|--------------|---------------|
| < 0 | Strategy underperforms the risk-free rate — a money market account beats it |
| 0 – 0.5 | Poor risk-adjusted performance; barely worth the risk |
| 0.5 – 1.0 | Acceptable — many professional funds operate here |
| 1.0 – 2.0 | Good — consistently achievable only by disciplined systematic strategies |
| > 2.0 | Excellent — rare in live trading; if seen in backtesting, verify carefully for biases |
| > 3.0 | Exceptional or suspicious — most legitimate strategies don't sustain this |

### 2.3 Critical Limitations of the Sharpe Ratio

**Assumption of normality:** The Sharpe ratio uses standard deviation as its risk measure, which implicitly assumes returns are normally distributed. As we saw in M2b, real returns have fat tails. A strategy with a high Sharpe ratio may still experience catastrophic losses from tail events that the standard deviation doesn't capture.

**Penalizes upside volatility:** Standard deviation treats positive and negative deviations symmetrically. A strategy that occasionally makes very large gains will have higher standard deviation — and thus a lower Sharpe ratio — even if it never has large losses. This seems wrong.

**Assumes no autocorrelation:** A strategy that smooths out losses by averaging into losing positions will appear to have artificially low volatility (autocorrelation in returns biases the Sharpe ratio upward). This is why some hedge funds look much better on Sharpe ratio than they actually are.

**Time period sensitivity:** Sharpe ratios computed over different periods can differ substantially, especially if the measurement period includes an unusual market environment.

---

## 3. The Sortino Ratio

The **Sortino ratio** addresses the Sharpe ratio's biggest weakness: it penalizes only *downside* volatility, not upside.

$$Sortino = \frac{R_p - R_f}{\sigma_{downside}}$$

Where $\sigma_{downside}$ is the **downside deviation**: the standard deviation of *only the negative excess returns*:

$$\sigma_{downside} = \sqrt{\frac{\sum_{i: r_i < r_f}(r_i - r_f)^2}{n}}$$

If a strategy produces occasional large gains but otherwise steady positive returns, its downside deviation will be much lower than its total standard deviation — giving a higher (and arguably more accurate) Sortino ratio.

### When to Use Sortino vs. Sharpe

- **Use Sharpe** for general strategy comparison when you want a single, widely-understood benchmark
- **Use Sortino** when your strategy has a skewed return profile (many small wins with occasional large wins, or vice versa) where the symmetric volatility measure is misleading
- **Use both** and note when they diverge — divergence indicates asymmetric return distributions

**Example comparison:**

| Strategy | Annual Return | Annual σ | Downside σ | Sharpe | Sortino |
|----------|--------------|---------|------------|--------|---------|
| A | 15% | 10% | 6% | 1.10 | 1.83 |
| B | 15% | 8% | 8% | 1.38 | 1.38 |

Strategy A looks worse on Sharpe (higher total volatility) but better on Sortino (low downside volatility means the volatility was mostly upside surprises). Strategy B is symmetric — Sharpe = Sortino.

Risk-free rate assumed 4%.

---

## 4. The Calmar Ratio

The **Calmar ratio** incorporates drawdown rather than standard deviation:

$$Calmar = \frac{CAGR}{|Maximum\ Drawdown|}$$

A higher Calmar ratio means more annual return earned per unit of worst-case drawdown risk.

**Example:**
A strategy with 18% CAGR and a maximum drawdown of −22%:

$$Calmar = \frac{18\%}{22\%} = 0.82$$

### Interpreting the Calmar Ratio

| Calmar Ratio | Interpretation |
|-------------|----------------|
| < 0.5 | Poor — high drawdown relative to return |
| 0.5 – 1.0 | Acceptable |
| 1.0 – 2.0 | Good |
| > 2.0 | Excellent — the strategy generates high returns with limited peak-to-trough losses |

The Calmar ratio is particularly useful for:
- Managed futures and trend-following strategies where drawdowns are expected but must be bounded
- Evaluating strategies that investors will experience as *lived* sequences of gains and losses
- Strategies where the investor may need to withdraw capital at any time (making drawdown timing critical)

---

## 5. Win Rate and Profit Factor

Beyond return-based metrics, two trade-level statistics matter enormously for strategy evaluation.

### 5.1 Win Rate

$$Win\ Rate = \frac{\text{Number of winning trades}}{\text{Total number of trades}}$$

**Critical insight: Win rate alone is meaningless.** A strategy that wins 80% of trades but loses 5× more on losers than it gains on winners will still lose money.

**Example:**
- Win rate: 80% (8 winners out of 10)
- Average win: +$50
- Average loss: −$400
- Expected value per trade: $0.80 × (+50) + 0.20 × (−400) = $40 − $80 = −$40 per trade*

Despite the high win rate, every trade loses on average. This is the "picking up pennies in front of a steamroller" pattern — many small wins punctuated by devastating large losses.

### 5.2 Profit Factor

**Profit factor** is the ratio of total gross profit to total gross loss (in absolute terms):

$$PF = \frac{\sum \text{Winning trade profits}}{\sum |\text{Losing trade losses}|}$$

| Profit Factor | Interpretation |
|--------------|---------------|
| < 1.0 | Losing strategy — loses exceed gains |
| 1.0 – 1.5 | Marginal — barely profitable after costs |
| 1.5 – 2.5 | Good — robust edge over transaction costs |
| > 2.5 | Excellent — but verify for overfitting |

**Example:**
Over 100 trades, a strategy generates $28,000 total profit from winning trades and suffers $16,000 total loss from losing trades.

$$PF = \frac{28,000}{16,000} = 1.75$$

This is a solid profit factor — for every dollar lost, the strategy makes $1.75.

### 5.3 The Win Rate / Profit Factor Tradeoff

There is a natural tradeoff between win rate and profit factor:

- **Momentum strategies** typically have low win rates (40–50%) but high average wins when they work (profit factor > 1.5): "lose small, win big"
- **Mean reversion strategies** typically have high win rates (60–70%) but smaller average wins vs. losses: "win often, but control the occasional large loss"

Neither pattern is inherently superior — what matters is the net expected value per trade.

---

## 6. Building a Strategy Scorecard

No single metric captures all dimensions of strategy quality. A complete evaluation uses a balanced scorecard:

| Metric | What It Measures | Target |
|--------|-----------------|--------|
| **CAGR** | Raw annual return | Higher is better, context-dependent |
| **Annualized Volatility** | Total risk | Lower is better for same return |
| **Sharpe Ratio** | Return per unit of volatility | > 1.0 in live trading |
| **Sortino Ratio** | Return per unit of downside risk | > 1.5 preferred |
| **Maximum Drawdown** | Worst peak-to-trough loss | Depends on investor tolerance |
| **Calmar Ratio** | Return per unit of drawdown | > 1.0 preferred |
| **Win Rate** | % of profitable trades | Context-dependent (see tradeoff) |
| **Profit Factor** | Gross profit / gross loss | > 1.5 preferred |
| **Number of Trades** | Statistical significance | More is better (min ~30 for rough validity) |
| **Longest Drawdown Duration** | Recovery time | Shorter is better |

### A Complete Strategy Report Example

**Strategy: Simple 12-month Momentum, S&P 500 stocks, 2010–2024**

| Metric | Value |
|--------|-------|
| CAGR | 14.2% |
| Annualized Volatility | 11.8% |
| Sharpe Ratio | 1.01 |
| Sortino Ratio | 1.48 |
| Max Drawdown | −19.4% |
| Calmar Ratio | 0.73 |
| Win Rate | 47.3% |
| Profit Factor | 1.62 |
| Number of Trades | 1,847 |

**Interpretation:** A solid but not exceptional strategy. The Sharpe of 1.01 is good; Calmar of 0.73 suggests the drawdown is somewhat large relative to returns. Win rate below 50% is expected for a momentum strategy ("lose small, win big" profile confirmed by PF of 1.62). Statistically well-grounded with nearly 2,000 trades.

---

## Key Takeaways

- Raw returns are insufficient for evaluation — risk context is always required
- Sharpe ratio = excess return / volatility; interprets "how much return per unit of total risk"
- Sortino ratio = excess return / downside volatility; fairer for strategies with positive skew
- Calmar ratio = CAGR / max drawdown; most relevant for investor experience in live trading
- Win rate alone is meaningless — profit factor combines win rate and win/loss magnitude into a single usable metric
- Professional strategy evaluation uses a balanced scorecard of multiple metrics, not any single number
- A Sharpe ratio > 1.0 in live (not backtested) trading is genuinely good and relatively rare

---

## Exercises

**Exercise 1:** A strategy produces these monthly returns (in %): +3.2, −1.1, +4.5, −0.8, +2.1, −3.4, +5.6, −0.4, +1.9, +3.1, −2.2, +2.8.
- (a) Compute the annualized return (compound method using $(1+r_1)(1+r_2)...(1+r_{12})-1$)
- (b) Compute monthly standard deviation, then annualize it
- (c) Assuming a risk-free rate of 4% per year (0.33% per month), compute the annualized Sharpe ratio
- (d) Compute the downside deviation (only use months with negative returns) and compute the Sortino ratio

**Exercise 2:** Strategy A: Sharpe 1.3, Max Drawdown −8%, CAGR 12%. Strategy B: Sharpe 0.8, Max Drawdown −4%, CAGR 10%. A risk-averse investor planning to invest for 2 years with no planned withdrawals asks you which strategy is better. Justify your recommendation using specific metrics.

**Exercise 3:** A strategy takes 50 trades. 32 are winners (average: +$180 profit). 18 are losers (average: −$260 loss). Compute: (a) win rate, (b) profit factor, (c) expected value per trade, (d) expected total return over 50 trades on a $20,000 account (assume each trade risks 2% of portfolio).

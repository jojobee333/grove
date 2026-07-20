# Lesson M2d: Correlation, Diversification, and Position Sizing

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M2 | Weeks 3–5 | Lesson 4 of 4 | 100-Level
**Estimated Time:** 50 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Calculate** the correlation coefficient between two return series
2. **Explain** how diversification reduces portfolio risk using correlation
3. **Apply** the 1–2% risk-per-trade rule to compute position sizes
4. **Describe** the Kelly Criterion and its practical application for position sizing
5. **Explain** portfolio-level risk thinking for multi-strategy traders

---

## 1. Correlation: Measuring How Assets Move Together

**Correlation** measures the statistical relationship between two variables. In finance, we most commonly compute the correlation between the returns of two securities.

The **Pearson correlation coefficient** $\rho$ ranges from −1 to +1:

$$\rho_{A,B} = \frac{\sum_{i=1}^{n}(r_{A,i} - \bar{r}_A)(r_{B,i} - \bar{r}_B)}{\sqrt{\sum(r_{A,i} - \bar{r}_A)^2} \cdot \sqrt{\sum(r_{B,i} - \bar{r}_B)^2}}$$

Or equivalently:
$$\rho_{A,B} = \frac{Cov(r_A, r_B)}{\sigma_A \cdot \sigma_B}$$

### Interpreting Correlation

| $\rho$ | Meaning |
|--------|---------|
| +1.0 | Perfect positive correlation: when A goes up, B goes up by exactly the same proportion |
| +0.7 to +1.0 | Strong positive correlation |
| +0.3 to +0.7 | Moderate positive correlation |
| −0.3 to +0.3 | Weak or no linear relationship |
| −0.7 to −0.3 | Moderate negative correlation |
| −1.0 to −0.7 | Strong negative correlation |
| −1.0 | Perfect negative correlation: when A goes up, B goes down by the same proportion |

**Practical examples:**
- AAPL and MSFT: ρ ≈ +0.70–0.80 (both large-cap US tech stocks; move together)
- Gold and US dollar index: ρ ≈ −0.50 to −0.70 (gold is priced in dollars; strong dollar = lower gold price)
- S&P 500 and short-term Treasury bonds: ρ ≈ −0.20 to +0.20 (flight to safety: when stocks crash, bonds often rise)
- Oil and airline stocks: ρ ≈ −0.40 (higher oil prices → higher fuel costs → lower airline profits)

---

## 2. Diversification: The Only Free Lunch in Finance

The phrase "the only free lunch in finance" is often attributed to Nobel laureate Harry Markowitz, and it refers to diversification. By holding assets that are not perfectly correlated, you can reduce portfolio volatility *without* reducing expected return.

### 2.1 The Two-Asset Portfolio Variance Formula

For a portfolio holding two assets (A and B) with weights $w_A$ and $w_B = 1 - w_A$:

$$\sigma_p^2 = w_A^2 \sigma_A^2 + w_B^2 \sigma_B^2 + 2 w_A w_B \rho_{A,B} \sigma_A \sigma_B$$

Where $\sigma_p^2$ is portfolio variance.

### 2.2 Worked Example: The Diversification Benefit

Two assets, each with 20% annual volatility ($\sigma_A = \sigma_B = 0.20$), equal weights ($w_A = w_B = 0.5$):

**Scenario 1 — Perfect positive correlation ($\rho = +1.0$):**
$$\sigma_p^2 = 0.25(0.04) + 0.25(0.04) + 2(0.5)(0.5)(1.0)(0.04) = 0.01 + 0.01 + 0.02 = 0.04$$
$$\sigma_p = \sqrt{0.04} = 20\%$$

No diversification benefit — the portfolio volatility equals each individual asset's volatility.

**Scenario 2 — Zero correlation ($\rho = 0$):**
$$\sigma_p^2 = 0.25(0.04) + 0.25(0.04) + 2(0.5)(0.5)(0)(0.04) = 0.01 + 0.01 + 0 = 0.02$$
$$\sigma_p = \sqrt{0.02} = 14.14\%$$

Portfolio volatility drops from 20% to 14.14% — a 29% reduction — without changing expected return!

**Scenario 3 — Perfect negative correlation ($\rho = -1.0$):**
$$\sigma_p^2 = 0.25(0.04) + 0.25(0.04) + 2(0.5)(0.5)(-1.0)(0.04) = 0.01 + 0.01 - 0.02 = 0$$
$$\sigma_p = 0\%$$

Theoretically zero volatility — a perfect hedge. In practice, perfect negative correlation doesn't exist for significant time periods.

### 2.3 Implications for Quantitative Trading

- **Trading multiple uncorrelated strategies** is better than running one strategy with more capital — same expected return, lower risk
- **Asset class diversification** (equities + commodities + fixed income) exploits low cross-asset correlations
- **Correlation is not stable** — correlations that are low in normal conditions can spike to near +1.0 during market panics (everything falls together). This is why diversification can fail precisely when you need it most.

---

## 3. Position Sizing: The 1–2% Risk-Per-Trade Rule

Position sizing answers the question: "Given my trading signal, how much capital should I allocate to this trade?"

This is arguably the most important decision a trader makes. Over-sizing a position can turn a good strategy into a bankrupt one. Under-sizing limits profit potential unnecessarily.

### 3.1 The Risk-Per-Trade Framework

The standard framework for retail quantitative traders:

**Step 1:** Define your maximum acceptable loss per trade as a percentage of total portfolio capital.
- Common choice: 1% (conservative) to 2% (standard)
- Professional rule of thumb: never exceed 2% per trade

**Step 2:** Determine your stop-loss level for the specific trade.
- The stop-loss is the price at which you'll exit if the trade moves against you
- Distance = Entry Price − Stop Price (for long positions)

**Step 3:** Compute shares/contracts:

$$\text{Shares} = \frac{\text{Portfolio Value} \times \text{Risk \%}}{\text{Entry Price} - \text{Stop Price}}$$

### 3.2 Worked Example

Portfolio value: $25,000
Risk per trade: 1.5% = $375 ($25,000 × 0.015)
Stock entry price: $60
Stop-loss price: $55 (stop is $5 below entry)

$$\text{Shares} = \frac{\$375}{\$60 - \$55} = \frac{\$375}{\$5} = 75 \text{ shares}$$

Position value: 75 × $60 = $4,500 (18% of portfolio in this single position)

If the stop-loss is hit, total loss = 75 × $5 = $375 = exactly 1.5% of portfolio. ✓

**Note:** The position percentage (18%) is higher than the risk percentage (1.5%) because the stop-loss is tight. If the stop were only $1 below entry ($59), the same $375 risk would require 375 shares — a $22,500 position (90% of portfolio). This illustrates why stop-loss distance matters enormously for position sizing.

### 3.3 Why Not Risk More Per Trade?

**The math of ruin:** Consider what happens with a 25% drawdown on a $10,000 portfolio if you risk different amounts per trade:

At 2% risk per trade with typical parameters, a 10-trade losing streak (which happens) loses: $(1 - 0.02)^{10} - 1 = -18.3\%$ of portfolio value.

At 10% risk per trade, the same 10-trade losing streak loses: $(1 - 0.10)^{10} - 1 = -65.1\%$ of portfolio value — potentially unrecoverable.

The Kelly Criterion (below) provides the theoretical maximum position size that avoids ruin while maximizing long-run growth.

---

## 4. The Kelly Criterion

The Kelly Criterion, derived by John Kelly at Bell Labs in 1956, gives the mathematically optimal fraction of capital to bet to maximize long-run wealth growth:

$$f^* = \frac{p \cdot (b + 1) - 1}{b} = p - \frac{1 - p}{b}$$

Where:
- $f^*$ = fraction of capital to bet
- $p$ = probability of winning
- $b$ = net odds (how many dollars you win per dollar risked)

**Example:**
A strategy with win rate 55% and average win equal to average loss ($b = 1$, i.e., you win $1 for every $1 risked):

$$f^* = \frac{0.55 \times (1 + 1) - 1}{1} = \frac{0.10}{1} = 10\%$$

Kelly says risk 10% of capital per trade.

**More general example:**
Win rate 45%, but average win is 2× the average loss ($b = 2$):

$$f^* = \frac{0.45 \times (2 + 1) - 1}{2} = \frac{1.35 - 1}{2} = \frac{0.35}{2} = 17.5\%$$

This shows that even with a win rate below 50%, a strategy can be highly profitable if the average win is large relative to the average loss.

### 4.1 Why Practitioners Use Half Kelly or Less

Full Kelly has a critical weakness: it produces maximum long-run expected growth but **maximum short-run variance**. On the path to long-run wealth, you will experience severe drawdowns.

Using half Kelly (betting $f^*/2$) reduces:
- Long-run growth by approximately 25%
- Variance by approximately 75%

This is why most practitioners use quarter Kelly to half Kelly in practice. Additionally, the Kelly formula assumes you know $p$ and $b$ exactly — which you never do in real trading. Using fractional Kelly provides a buffer against estimation error.

### 4.2 Kelly for Quant Traders

In practice, the Kelly Criterion is used more as a *ceiling* than a target. The recommended workflow:
1. Compute the Kelly fraction from your backtest statistics
2. Use 25–50% of the Kelly fraction as your actual risk per trade
3. Verify that this aligns with the 1–2% risk-per-trade guideline (if Kelly says 20%, use 5–10%, not 20%)

---

## 5. Portfolio-Level Position Sizing

When running multiple strategies or positions simultaneously, single-trade risk rules are insufficient. You need portfolio-level constraints.

### 5.1 Correlation-Aware Sizing

If you hold two highly correlated positions (e.g., long AAPL and long MSFT, ρ = 0.75), they will both fall simultaneously in a market downturn. Your effective portfolio risk is much higher than the sum of individual position risks would suggest.

**Rule of thumb:** When positions are highly correlated (ρ > 0.6), consider them as fractions of a combined risk budget rather than independent positions. Two 1.5% correlated positions may carry the risk of a single 2.5% position.

### 5.2 Sector and Asset Class Concentration Limits

Common portfolio-level constraints:
- Maximum 10–15% of portfolio in any single position
- Maximum 25–30% of portfolio in any single sector (tech, energy, financials)
- Maximum 50% of portfolio in any single asset class
- Maximum 5–8 simultaneous open positions (for strategies where concentration risk is primary concern)

### 5.3 Portfolio Heat

**Portfolio heat** is the total risk of all open positions simultaneously, expressed as a percentage of portfolio:

$$\text{Portfolio Heat} = \sum_i \text{Risk}_i\%$$

If each of 5 positions risks 1.5% and they are completely uncorrelated, total heat = 7.5%. If they are all perfectly correlated, effective heat = 7.5% × correlation adjustment ≈ higher.

A maximum portfolio heat of 10–15% is a common constraint for beginning systematic traders.

---

## Key Takeaways

- Correlation measures how two return series move together: ranges from −1 (perfect inverse) to +1 (perfect positive)
- Diversification reduces portfolio volatility without reducing expected return — the benefit comes from low or negative correlations
- The 1–2% risk-per-trade rule: risk only 1–2% of portfolio capital per trade; position size = (portfolio × risk%) / (entry price − stop price)
- Kelly Criterion gives the optimal theoretical bet size to maximize long-run growth; practitioners use 25–50% of Kelly to reduce variance and estimation error
- Portfolio-level constraints (sector limits, correlation adjustments, max portfolio heat) are necessary when running multiple positions simultaneously
- Correlation is not stable — assets that appear uncorrelated in normal markets may become highly correlated during market crises

---

## Exercises

**Exercise 1:** Two stocks have returns (monthly, percent): Stock A: +2, −1, +3, −0.5, +1.5. Stock B: −1, +2, −2, +1, +0.5.
- (a) Compute the mean return for each stock
- (b) Compute the covariance of their returns
- (c) Compute their correlation coefficient
- (d) Based on the correlation, would combining these in a portfolio provide diversification benefit? Why?

**Exercise 2:** You have a $30,000 portfolio and want to risk 1% per trade. You identify a trade with entry at $45 and a stop-loss at $41.
- (a) What is the dollar risk per share?
- (b) How many shares do you buy?
- (c) What percentage of your portfolio is this position?
- (d) If instead your stop was at $44, how many shares could you buy with the same 1% risk?

**Exercise 3:** A backtest shows your strategy has a win rate of 48% and an average win of $280 while the average loss is $140.
- (a) Compute the profit factor
- (b) Compute the Kelly fraction
- (c) If you use half Kelly, what is your risk per trade as a percentage?
- (d) On a $15,000 portfolio, how many dollars would you risk per trade at half Kelly?

# Lesson M4b: Designing a Momentum Strategy

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M4 | Weeks 9–11 | Lesson 2 of 4 | 100-Level
**Estimated Time:** 50 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Construct** a complete momentum strategy specification with all required components
2. **Select** a universe and define an entry signal for a cross-sectional momentum strategy
3. **Design** exit rules including both profit targets and stop-losses
4. **Apply** position sizing rules that integrate with stop-loss placement
5. **Identify** the failure modes specific to momentum strategies

---

## 1. What Makes a Strategy Complete?

A strategy is complete if and only if it specifies exactly what to do in every possible market situation. An incomplete strategy requires the trader to exercise judgment in real time — which defeats the purpose of systematic trading.

A **complete strategy specification** must include:

| Component | Question Answered |
|-----------|------------------|
| **Universe** | Which assets are eligible? |
| **Entry signal** | When do I buy? |
| **Entry execution** | At what price / which session? |
| **Position sizing** | How much do I buy? |
| **Exit signal (target)** | When do I take profit? |
| **Exit signal (stop)** | When do I cut losses? |
| **Exit execution** | At what price / which session? |
| **Rebalancing** | How often do I update positions? |
| **Filters** | Are there conditions that prevent entry? |

Every item in this table must be answered before the strategy can be backtested, let alone traded.

---

## 2. The Momentum Universe

### 2.1 Cross-Sectional vs. Time-Series Momentum

**Cross-sectional momentum** (also called relative momentum) ranks assets against each other:
- "Buy the stocks that have outperformed their peers the most"
- The signal is relative: whether a stock performed better than the average, not whether it went up in absolute terms

**Time-series momentum** (also called absolute momentum or trend-following) evaluates each asset independently:
- "Buy stocks that have positive returns over the past N months, regardless of how they compare to peers"
- Can generate signals to go to cash (flat) when the asset has been trending down

Both approaches are valid and have empirical support. This lesson builds a cross-sectional momentum strategy first.

### 2.2 Defining the Universe

The universe defines which assets the strategy can trade. Criteria to consider:

**Liquidity:** Minimum average daily volume (e.g., >$5 million average daily dollar volume). Illiquid stocks are difficult to enter/exit without significant market impact.

**Market capitalization:** Small-cap stocks often have stronger momentum returns in theory but higher transaction costs. Mid-to-large cap is safer for beginners.

**Exchange listing:** US-listed stocks on NYSE, NASDAQ, AMEX. Avoids over-the-counter (OTC) stocks which are easier to manipulate.

**Example universe:** S&P 500 constituent stocks (500 large US companies). These are all highly liquid, exchange-listed, with extensive historical data available. This is the standard starting universe for beginner quant equity strategies.

### 2.3 Avoiding Survivorship Bias in the Universe

A critical mistake: using the *current* S&P 500 list for the *historical* backtest. The S&P 500 today contains only successful companies that survived since 1990. Companies that went bankrupt, were acquired, or shrank out of the index are excluded.

**Survivorship bias** inflates backtested returns because the historical universe appears full of survivors who performed well.

Correct approach: at each historical date, use only the companies that were in the index *at that date*. This requires a point-in-time universe database — available from commercial data providers. This is discussed in depth in Module 5.

---

## 3. The Momentum Entry Signal

### 3.1 Standard Momentum Signal: 12-Month Return

The most widely researched and replicated momentum signal:

$$\text{Momentum Score}_i = \frac{P_t}{P_{t-252}} - 1$$

This is simply the 12-month (252 trading days) total return for stock $i$, excluding the most recent month.

**Why exclude the most recent month?** The literature documents a short-term reversal effect: stocks that have risen the most over the past month tend to underperform slightly over the next month (a mean reversion effect at the very short horizon). Excluding the most recent month avoids this.

$$\text{Momentum Score}_i = \frac{P_{t-21}}{P_{t-252}} - 1$$

(where $t-21$ is approximately one month ago)

### 3.2 Ranking and Selection

Once we compute momentum scores for all stocks in the universe:

1. Rank all stocks from highest to lowest momentum score
2. Select the top decile (10%) or top quintile (20%) — "momentum winners"
3. Optionally: short the bottom decile ("momentum losers") in a long-short strategy

For a long-only strategy (more suitable for beginners): buy the top 10–20 stocks by momentum score.

**Example:**
500-stock universe. Top 10% = 50 stocks. Buy all 50 in equal dollar amounts.

### 3.3 Alternative Momentum Signals

**Dual momentum (Gary Antonacci):**
1. Compute absolute momentum: is the stock's total return over the past 12 months positive?
2. Compute relative momentum: does the stock outperform the S&P 500 over 12 months?
3. Buy only if BOTH conditions are met; otherwise, hold Treasury bills (or cash)

This combines cross-sectional and time-series momentum and has been shown to significantly reduce drawdowns versus either approach alone.

**Rate of change (ROC):**
$$ROC_n = \frac{P_t - P_{t-n}}{P_{t-n}}$$

Same calculation as the momentum score, but computed over various periods. Short-period ROC (5–20 days) captures recent acceleration; long-period ROC (100–250 days) captures the sustained trend.

---

## 4. Entry Execution

**Rule:** Enter at the **opening price on the day after the signal fires** (next-day open).

**Why not at today's close?** If the signal is computed using today's closing price, you don't know the signal until after the close. Executing at today's close would require knowing the signal *before* it's computed — look-ahead bias.

In Python backtests, this means shifting the signal vector by 1 day:
- Signal on day $t$: computed from close prices through day $t$
- Entry on day $t+1$: at the opening price of the next session

This is the `shift(1)` rule we'll implement in Module 6.

---

## 5. Exit Rules

A momentum strategy needs both a profit-taking exit and a stop-loss exit.

### 5.1 Time-Based Exit (Rebalancing)

The simplest and most common exit for cross-sectional momentum:

**Monthly rebalancing:** At the end of each month, re-rank all stocks by momentum score. Sell stocks that have dropped out of the top decile; buy stocks that have entered the top decile.

Positions are held for an average of 1–3 months before being replaced by higher-momentum alternatives.

**Advantages:** Simple, well-tested, avoids emotional exit decisions.
**Disadvantage:** Some stocks may start trending downward; you hold them until the month-end rather than exiting immediately.

### 5.2 Signal-Based Exit

**Exit when the momentum signal reverses:**
- If the 12-month return drops from the top decile to below the median, exit immediately rather than waiting for month-end rebalancing
- This is more responsive but generates higher turnover (more transaction costs)

### 5.3 Stop-Loss Exit

**Fixed stop:** Exit if price falls X% below entry. Simple but doesn't adapt to asset volatility.

**ATR-based stop (preferred):** Exit if price falls below Entry − (2.5 × ATR at time of entry).
- This uses the actual volatility of the stock to set a realistic stop distance
- Review ATR monthly: if volatility increases dramatically, the stop may need adjustment

**Trailing stop:** The stop price moves upward as the position profits, locking in gains. If price is $120 and the trailing stop is 8%, the stop is at $110.40. If price rises to $130, the stop moves to $119.60. If price then falls to $119.60, the position exits.

Trailing stops are particularly effective for momentum strategies where capturing the full trend while protecting profits is the goal.

---

## 6. A Complete Momentum Strategy Specification

**Strategy Name:** Monthly Cross-Sectional Momentum

**Universe:**
- S&P 500 constituent stocks (point-in-time membership to avoid survivorship bias)
- Filter: average daily dollar volume > $10 million (last 20 days)

**Signal computation:**
- On the last trading day of each month, compute 12-1 momentum: the 12-month return, excluding the most recent month
- $\text{Score}_i = P_{t-21} / P_{t-252} - 1$

**Universe ranking and selection:**
- Rank all eligible stocks by momentum score
- Buy top 20 stocks (top 4% of 500-stock universe)
- Equal dollar weighting per position

**Entry execution:**
- Enter all new positions at the next business day's opening price

**Position sizing:**
- Each of 20 positions = 5% of portfolio (100% invested)
- Stop-loss: 3 × ATR below entry; risk = approximately 1.5% of portfolio per position

**Exit rules:**
1. **Rebalancing (monthly):** At month-end, re-rank. Sell any position not in the top 30 stocks. Buy new entrants to the top 20.
2. **Stop-loss:** If price reaches the stop level intramonth, exit immediately at next-day open.

**Trend filter:**
- Only hold any positions if the S&P 500 index itself is above its own 200-day SMA
- If S&P 500 < 200-day SMA (bear market), move entirely to cash
- This prevents momentum strategy from being fully invested during market-wide crashes

**Rebalancing cost management:**
- Target maximum of 4 position changes per rebalancing (avoid complete portfolio turnover)
- Skip the rebalancing trade if the new entrant's momentum score is < 5% above the exitee's score (insufficient marginal benefit)

---

## 7. Momentum Strategy Failure Modes and Mitigations

| Failure Mode | How It Manifests | Mitigation |
|--------------|-----------------|-----------|
| **Momentum crash** | Sudden sharp reversal; all top-decile stocks crash simultaneously | Cash filter (200-day SMA on index); stop-losses |
| **Crowding** | Everyone running the same strategy; signal arbitraged away | Diversify signal inputs; add idiosyncratic factors |
| **High turnover costs** | Monthly rebalancing generates 200%+ annual turnover | Minimize unnecessary trades; use cost-aware rebalancing |
| **Drawdowns at tops** | Buying stocks that just peaked; stop is hit immediately | Require minimum 3-week holding period before rebalancing |
| **Short-term reversal contamination** | Including most recent month | Exclude last 21 trading days from momentum calculation |

---

## Key Takeaways

- A complete strategy specifies: universe, entry signal, entry execution, position sizing, exit (target + stop), rebalancing frequency, and filters
- Cross-sectional momentum: rank by 12-month return (excluding last month), buy top decile
- Time-series / dual momentum: additionally filters out assets with negative absolute momentum
- Entry execution: always next-day open after signal computation — prevents look-ahead bias
- Exits: monthly rebalancing for time-based exit; ATR-based or trailing stops for risk management
- The market index filter (only invest when index > 200-day SMA) significantly reduces drawdown during market crashes
- High turnover is the momentum strategy's biggest practical challenge — cost management is essential

---

## Exercises

**Exercise 1:** Five stocks have these 12-1 month returns: AAPL +45%, MSFT +32%, GOOGL −12%, META +18%, TSLA +68%. Assume 1-month ago prices were the "starting prices."
- (a) Rank them by momentum score
- (b) If you're buying the top 2, which stocks do you buy?
- (c) You have $10,000. At equal weighting, what is your position size per stock?
- (d) The 14-day ATR for each stock is: AAPL $3.20, TSLA $18.50. Compute the stop-loss price for each using 3× ATR. How many dollars of risk is each position carrying (round to nearest dollar)?

**Exercise 2:** Design a dual momentum signal for the following asset:
- Asset: Gold ETF (GLD)
- Signal 1 (absolute): Is GLD's 12-month total return positive?
- Signal 2 (relative): Has GLD outperformed SPY (S&P 500 ETF) over 12 months?
- Write out the exact conditions for: buy, hold, and sell/go to cash

**Exercise 3:** Your momentum strategy has a maximum monthly turnover of 25% (sell at most 5 of the 20 positions per rebalancing). In a given month, 8 positions have fallen out of the top 30. You must prioritize which 5 to sell. Propose a prioritization rule (not just "sell the worst 5" — be specific about what criterion you use to rank the 8 positions for replacement priority).

# Lesson M5b: The Three Cardinal Backtesting Biases

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M5 | Weeks 12–13 | Lesson 2 of 3 | 100-Level
**Estimated Time:** 50 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Define** and identify look-ahead bias in backtesting code and strategy design
2. **Explain** survivorship bias and quantify its approximate impact on backtested returns
3. **Describe** data-snooping (overfitting) and explain why it is the most insidious bias
4. **Apply** specific detection techniques for each of the three biases
5. **Design** a backtest that avoids or mitigates all three biases

---

## 1. Why Most Backtests Lie

A sobering empirical observation: most backtested strategies fail when deployed with real capital. Studies consistently show that strategies which look excellent on paper underperform expectations live by substantial margins.

The causes are not mysterious. There are three systematic biases that inflate backtested performance beyond what is realistically achievable:

1. **Look-ahead bias:** Using future information in the past
2. **Survivorship bias:** Testing only on companies that survived
3. **Data-snooping / overfitting:** Fitting to noise in the data

Every serious quantitative analyst must be able to detect all three in their own backtests. Missing any one of them will produce a strategy that looks good in backtests and fails in live trading.

---

## 2. Look-Ahead Bias: Using Information from the Future

### 2.1 Definition

Look-ahead bias occurs when a backtested strategy uses information that would not have been available at the time the trading decision was made.

This is almost always unintentional — a subtle coding error that gives the strategy access to future data. The effect: the strategy appears to "predict" price moves because it actually knows what happens next.

### 2.2 The Most Common Source: The shift(1) Error

**Incorrect code:**
```python
# Compute signal from today's close
signal = (close > close.rolling(20).mean())  # 1 if above 20-day MA, else 0
# Execute today — WRONG: executing at today's close means you knew the signal at the close
# but also traded at the close (same timestamp)
positions = signal  # No shift!
returns = positions * daily_returns  # look-ahead bias
```

**What's wrong:** The signal on day $t$ uses `close[t]` (today's close). The `daily_returns` on day $t$ is `close[t] / close[t-1] - 1`. So `positions[t] * daily_returns[t]` is using the close price both to generate the signal *and* to compute the profit from the trade — as if you knew the day's close price before trading.

**Correct code:**
```python
signal = (close > close.rolling(20).mean())
positions = signal.shift(1)  # Act on yesterday's signal at today's open
returns = positions * daily_returns
```

Now `positions[t]` is determined by the signal from day $t-1$. The trade is entered at the opening of day $t$ (or modeled as day $t$'s return, which is a close approximation). No future information is used.

### 2.3 Other Look-Ahead Bias Sources

**Using future universe knowledge:**
Selecting stocks for the backtest universe based on today's list (which includes only companies that survived to today).

**Using point-in-time unavailable data:**
Many data points are revised after initial release:
- GDP figures are revised multiple times after initial release
- Corporate earnings are restated
- Economic indicators have initial estimates that are later revised

Using the final revised data for a backtest means the historical "signal" was different from what was actually available in real time.

**Using future parameters in rolling calculations:**
If you compute the mean and standard deviation of prices over the *full* dataset to normalize them (common in machine learning), you're using future information to compute your normalization parameters. Rolling windows that use only past data are required.

### 2.4 Detection

Look-ahead bias often reveals itself through suspiciously high performance. If your strategy's Sharpe ratio is above 2.0 on daily data, the first question to ask is whether look-ahead bias is present. Check:
1. Is there a `shift(1)` applied to all signals before execution?
2. Are all rolling calculations truly using only past data?
3. Are there any data lookups that reference future dates?

---

## 3. Survivorship Bias: Testing Only the Winners

### 3.1 Definition

Survivorship bias occurs when the backtested universe contains only companies that *survived* to the end of the test period — excluding the many companies that were acquired, went bankrupt, or delisted during the period.

### 3.2 The Magnitude

The survivorship bias effect on backtested equity strategy returns has been studied extensively. Key finding:

**Estimated overstatement of returns due to survivorship bias: 1–4% per year for S&P 500 strategies (Brown et al., 1992; Elton et al., 1996).**

For a strategy backtested over 10 years, survivorship bias alone could inflate the CAGR by 2–4 percentage points. A strategy showing 15% CAGR may actually be a 11–13% strategy on a survivorship-bias-free database.

### 3.3 Why Survivorship Bias Inflates Returns

Consider what happens to companies that are removed from the S&P 500 during a test period:

- **Bankruptcies:** The stock goes to $0. If this company is excluded from the backtest universe, an imaginary "very good strategy" that avoided all bankruptcies looks better than any realistic strategy could have been.

- **Distressed removals:** Companies are sometimes removed from indices because their stock price has fallen dramatically. Excluding them removes the worst performers.

- **Acquisitions at a premium:** These are actually good outcomes for shareholders — but the acquiree disappears from the ongoing universe. Including them correctly doesn't hurt performance.

**Net effect:** Excluding the bad outcomes (bankruptcies, distressed removals) while keeping the good outcomes creates a universe full of survivors that systematically overstates returns.

### 3.4 Mitigation

**Point-in-time database:** Use historical constituent data that records which stocks were in the index at each historical date. These are commercially available (CRSP, Compustat, Bloomberg). For retail quants, free alternatives are limited.

**Manual adjustment:** For strategies tested on broad market ETFs (SPY, QQQ) rather than individual stocks, survivorship bias is less severe — the ETF already incorporates constituent changes over time.

**Conservative estimate:** If you know your data has survivorship bias, subtract 2–3% from your estimated CAGR before evaluating the strategy.

---

## 4. Data-Snooping / Overfitting: Finding Patterns That Aren't There

### 4.1 Definition

Data-snooping (also called data mining, overfitting, or p-hacking) occurs when you test so many variations of a strategy on the same historical dataset that you find combinations that worked *by chance* — not because they reflect a genuine market phenomenon.

### 4.2 The Statistical Foundation

In statistics, if you test a truly random strategy 100 times with 5% significance (p < 0.05), you expect approximately 5 strategies to appear "statistically significant" by chance. This is not fraud — it's the direct implication of what a 5% significance threshold means.

In backtesting, the situation is often much worse:
- Many quant researchers test hundreds or thousands of parameter combinations
- They find the best combination and report it as their "strategy"
- The "best" combination often works purely by chance

**Example of data-snooping:**
A researcher tests all combinations of:
- Short MA period: 1 to 50 days (50 values)
- Long MA period: 10 to 200 days (191 values)
- RSI period: 5 to 30 days (26 values)
- RSI threshold: 20 to 50 (31 values)

Total combinations: 50 × 191 × 26 × 31 ≈ 7,700,000

With 7.7 million combinations tested on the same historical data, you will almost certainly find a combination that looks phenomenal historically — even if no genuine relationship exists.

### 4.3 Signs of Overfitting

**Suspiciously specific parameters:** A strategy that works best with RSI(14), MA(47), threshold 32.7 has clearly been optimized to historical data. Why would the market care about these specific numbers?

**Performance concentrated in specific periods:** The strategy has stellar performance from 2013–2017 but flat or negative performance in every other period. It has been fitted to a specific historical epoch.

**Large degradation when parameters change slightly:** True edges are robust — changing the MA period from 50 to 48 or 52 should not dramatically change performance. If it does, the original parameter was curve-fitted.

**Performance collapse on out-of-sample data:** The most definitive test: hold out 20–30% of historical data and test the strategy on it. If performance degrades sharply on the holdout period, the in-sample performance was likely overfitted.

### 4.4 Mitigation Strategies

**Hypothesis-first development:** Write down the hypothesis and the parameter values *before* running any code. Test only the parameters implied by the hypothesis.

**Limit the number of free parameters:** Each free parameter added to a strategy provides another degree of freedom for overfitting. As a rule of thumb: with $n$ parameters, you need at least $5n$ independent trades to have meaningful statistical confidence.

**Prefer robust parameter ranges:** Instead of the "optimal" parameter, use the parameter range over which performance is stable. If the strategy works well for RSI between 10 and 20 (a range), that's more convincing than if it only works at RSI = 14 exactly.

**Walk-forward testing (covered in M5c):** Test in rolling windows, using each period's out-of-sample result as the performance estimate.

**Multiple testing correction:** Apply the Bonferroni correction or Benjamini-Hochberg procedure to adjust significance thresholds when testing many variations.

---

## 5. Other Notable Biases

### 5.1 Transaction Cost Neglect

Failing to include realistic transaction costs (which we covered in M5a) is technically not one of the "three cardinal biases" but is extremely common and has similar inflation effects on backtested returns.

### 5.2 Liquidity Bias

Assuming that any position can be executed at the modeled price and size. In reality:
- Small stocks may not have enough volume to absorb large orders
- Trading strategies that assume large position sizes in small-cap stocks will suffer significant market impact

### 5.3 Short-Selling Constraints

Many strategies require short selling (selling borrowed shares). In practice:
- Not all stocks are "shortable" (available to borrow)
- Borrow costs can be 2–10% per year for hard-to-borrow stocks
- Short positions can be "squeezed" (forced to close at bad prices)

Backtests that include short positions without modeling these constraints are optimistic.

---

## 6. A Bias Detection Checklist

Before presenting any backtested results, run through this checklist:

**Look-ahead bias:**
☐ Is `shift(1)` applied to all signals before position assignment?
☐ Are all rolling calculations using only past data?
☐ Are parameters (like normalization factors) computed from rolling windows, not full data?

**Survivorship bias:**
☐ Is the universe point-in-time (not today's index membership)?
☐ Are delisted and bankrupt stocks included up to their last trade date?
☐ Are there any "retrospective" selections that use future information to define the universe?

**Data-snooping:**
☐ Was the hypothesis written before the data was examined?
☐ Is the number of tested combinations reasonable (< 20)?
☐ Are the parameters robust (similar performance over a range, not a spike at one value)?
☐ Has the strategy been tested on a held-out out-of-sample period?
☐ Is performance consistent across different sub-periods (pre/post 2008, pre/post COVID)?

---

## Key Takeaways

- Look-ahead bias: using future data in the past — most commonly caused by missing `shift(1)` on signals
- Survivorship bias: testing on survivors only — inflates returns by ~1–4% annually in equity strategies
- Data-snooping / overfitting: testing too many combinations on the same data creates patterns that are noise, not signal
- The bias detection checklist must be run on every backtest before results are trusted
- Signs of overfitting: suspiciously specific parameters, performance concentrated in one period, collapse on out-of-sample data
- Hypothesis-first development and limiting free parameters are the primary defenses against data-snooping

---

## Exercises

**Exercise 1:** The following Python pseudocode contains a look-ahead bias error. Identify the exact line where the bias is introduced, explain why it creates look-ahead bias, and rewrite the corrected version.

```python
# Compute signals
prices = get_price_data("AAPL", start="2010-01-01", end="2024-01-01")
sma_20 = prices.rolling(20).mean()
signal = (prices > sma_20)  # 1 if above SMA, else 0

# Simulate returns
positions = signal  # BUG IS HERE
daily_returns = prices.pct_change()
strategy_returns = positions * daily_returns
```

**Exercise 2:** A researcher builds a moving average crossover strategy. She tests all combinations of fast period (5, 10, 15, 20) and slow period (30, 50, 100, 200). That's 16 combinations. She finds that (fast=10, slow=50) gives the best results with Sharpe 1.45.
- (a) Without even looking at the strategy, what question should be raised about this result?
- (b) She then tests on a 3-year held-out period and gets Sharpe 0.62. What does this suggest?
- (c) Propose one way she could make this backtest more credible.

**Exercise 3:** A colleague says: "My backtest universe is the Russell 2000 from 2015 to 2024. I downloaded today's Russell 2000 constituents and pulled their price history back to 2015." Explain specifically how this creates survivorship bias in this context, and estimate (using the research cited in this lesson) how much this might inflate the backtested CAGR.

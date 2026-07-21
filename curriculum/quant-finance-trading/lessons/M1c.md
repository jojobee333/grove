# Lesson M1c: The Quantitative Trading Workflow

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M1 | Weeks 1–2 | Lesson 3 of 3 | 100-Level
**Estimated Time:** 45 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Describe** the five-stage quantitative trading workflow from hypothesis to deployment
2. **Explain** what constitutes a well-formed trading hypothesis
3. **Distinguish** between a trading signal and a trading rule
4. **Explain** the role of backtesting in the workflow and its central limitation
5. **Describe** the tools a quantitative trader uses at each stage

---

## 1. The Quantitative Workflow: An Overview

Quantitative trading is a repeatable, structured process. Unlike discretionary trading — where decisions are made in real time based on judgment — quantitative trading is almost entirely done *before* live deployment. The live execution phase is usually the simplest part; the hard intellectual work happens in the research and validation stages.

The five-stage workflow is:

```
1. HYPOTHESIS  →  2. SIGNAL  →  3. BACKTEST  →  4. RISK MANAGEMENT  →  5. DEPLOYMENT
```

Each stage has distinct inputs, outputs, and failure modes. Understanding the workflow as a whole prevents common mistakes like deploying a strategy before validation is complete, or running a backtest without properly accounting for costs.

This workflow is not a one-time process. It is iterative: a failed backtest sends you back to the hypothesis stage. A strategy that degrades in live trading triggers a review of the signal and possibly retirement of the strategy.

---

## 2. Stage 1: Hypothesis Formation

### 2.1 What Makes a Good Hypothesis?

A trading hypothesis is a specific, falsifiable claim about a predictable pattern in market prices or returns. The word *falsifiable* is critical: a good hypothesis can be proven wrong by data. A hypothesis that cannot fail is not a scientific hypothesis — it's a belief.

**Well-formed trading hypothesis:**
> "Stocks that have outperformed the S&P 500 by more than 10% over the past 6 months will continue to outperform the index over the subsequent month, with a Sharpe ratio greater than 0.5 during the test period."

This hypothesis specifies: the asset universe (stocks), the signal (6-month relative performance), the threshold (>10% outperformance), the prediction horizon (1 month), and a measurable success criterion (Sharpe > 0.5).

**Poorly formed hypothesis:**
> "Trending stocks keep going up."

This is not testable — "trending" and "going up" are undefined. Before any backtesting can happen, this must be translated into precise, computable terms.

### 2.2 Where Do Hypotheses Come From?

Good quantitative hypotheses are grounded in one or more of the following:

**Behavioral anomalies:** Patterns caused by systematic human biases. Momentum exists partly because investors underreact to good news — they don't immediately price in the full implication of a positive earnings surprise. The stock continues to drift upward as more investors slowly update their views.

**Structural market features:** Certain participants are forced to trade at specific times regardless of price. Index rebalancing forces ETFs to buy newly-added stocks and sell removed ones on predictable schedules. Insurance companies must sell equities when markets fall to maintain target asset allocations.

**Economic/fundamental relationships:** Some assets have a theoretical reason to be related. Oil prices and airline stocks should be negatively correlated (higher fuel costs hurt margins). Interest rates and bond prices move inversely by mathematical necessity.

**Statistical regularities:** Empirical patterns found in data through careful analysis. The January effect (small-cap stocks tend to outperform in January) was discovered through statistical analysis before it had a fully satisfying theoretical explanation.

### 2.3 The Most Common Source of Bad Hypotheses

The most dangerous source of hypotheses is what statisticians call **data dredging** or **p-hacking**: testing hundreds of combinations of parameters on historical data until something works by chance, then claiming that pattern as a hypothesis.

If you test 100 randomly generated trading rules on the same dataset, approximately 5 will appear statistically significant at the 5% level just by chance — even if none have any genuine predictive power. This is why hypothesis generation must logically *precede* data testing, not follow from it.

A good research practice: write down the hypothesis and its expected logic *before* running any code.

---

## 3. Stage 2: Signal Definition

### 3.1 Translating Hypothesis to Signal

A signal is a specific, computable calculation applied to market data that generates an actionable trading instruction: buy, sell, hold, or size a position.

**Example translation:**

*Hypothesis:* "Stocks near their 52-week high tend to continue rising."

*Signal:* "Compute the ratio (Current Price / 52-Week High). If this ratio > 0.95, classify as a potential long candidate."

*Rule:* "Buy the top 20 stocks by this ratio each month. Hold for one month. Rebalance."

Every word in the hypothesis must map to a concrete computation. "52-week high" means the maximum closing price over the past 252 trading days. "Ratio > 0.95" is a specific threshold. "Top 20" and "one month" define the universe size and holding period precisely.

### 3.2 Signal Types

**Price-based signals:** Derived from historical price data. Moving average crossovers, momentum rankings, mean reversion Z-scores. These are the most common for beginner quants because price data is freely available.

**Volume-based signals:** Trading volume relative to recent averages. An unusually high-volume day on a price breakout is a stronger signal than the same breakout on low volume — suggesting real conviction rather than a false move.

**Fundamental signals:** Derived from accounting data. Price-to-earnings ratio, earnings surprise magnitude, revenue growth rate. These require financial statement data rather than just price data.

**Alternative data signals:** Derived from non-traditional sources: satellite imagery of parking lots (to predict retail sales), credit card transaction data, web scraping of job postings (to predict hiring), sentiment analysis of news or social media. These are cutting-edge and typically proprietary.

For this course, we focus on price and volume signals, which are the most accessible and the foundation of most quantitative strategies.

### 3.3 Signal Quality Checks

Before investing in full backtesting, a few quick checks:

- **Computational feasibility:** Can this signal be computed from available data?
- **Sufficient observations:** Does the signal fire often enough to generate statistical significance? A signal that fires twice per year cannot be validated on 10 years of data.
- **Clear entry/exit logic:** Is it unambiguous when to enter and when to exit?
- **Transaction cost sensitivity:** Does the strategy require very frequent trading? High turnover amplifies the impact of bid-ask spreads.

---

## 4. Stage 3: Backtesting

Backtesting is the process of applying a trading strategy to historical data and measuring how it *would have* performed. It is the primary tool for validating a hypothesis before committing real capital.

### 4.1 The Backtesting Pipeline

A standard backtesting pipeline:

```
Historical Data → Signal Computation → Trade Generation → Execution Simulation → Performance Measurement
```

1. **Historical Data:** Collect and clean price, volume, and any other required data. Adjust prices for splits and dividends.

2. **Signal Computation:** Apply the signal definition to historical data to generate a time series of buy/sell signals.

3. **Trade Generation:** Convert signals into a sequence of simulated trades. Define position sizes.

4. **Execution Simulation:** Model realistic execution: apply transaction costs (bid-ask spread, commission), assume entry at next-day open (not same-day close — this is the critical shift(1) rule we'll build on in Module 6), and model position limits.

5. **Performance Measurement:** Compute all relevant metrics: total return, annualized return, volatility, Sharpe ratio, max drawdown, win rate, profit factor.

### 4.2 The Central Limitation: Past Performance

The fundamental limitation of backtesting is that it measures *historical* performance. Historical performance is a necessary but not sufficient condition for future performance. The conditions that made a pattern profitable in the past (market structure, participant composition, volatility regime) may or may not persist.

This is not a reason to abandon backtesting — it is the only tool we have for pre-deployment validation. But it explains why backtesting is always combined with out-of-sample testing, stress testing across different market regimes, and paper trading before live deployment.

Module 5 covers backtesting methodology in full detail, including the three biases that cause most backtests to lie.

---

## 5. Stage 4: Risk Management

### 5.1 Risk Management as Architecture

Risk management is not an afterthought — it is part of the strategy architecture. A strategy without pre-defined risk management rules is not a complete strategy. The key elements:

**Position sizing:** How much capital to allocate to each trade. The standard approach (covered in depth in Module 2) is to risk a fixed percentage of portfolio capital per trade (typically 1–2%). This ensures that no single losing trade significantly damages the portfolio.

**Stop-losses:** Pre-defined maximum loss levels for each position. If the stock falls to the stop price, the position is automatically closed. This prevents the behavioral tendency to hold losing positions indefinitely.

**Portfolio-level constraints:** Maximum allocation to any single sector, country, or asset. Prevents catastrophic concentration risk.

**Drawdown limits:** Pre-defined maximum portfolio loss from peak (e.g., if portfolio drops 15% from its high-water mark, stop trading and investigate). These "circuit breakers" prevent small problems from becoming catastrophic losses.

### 5.2 The Kelly Criterion

A mathematical framework for optimal position sizing, derived by John Kelly in 1956:

$$f = \frac{p \cdot (b + 1) - 1}{b}$$

Where:
- $f$ = fraction of capital to bet
- $p$ = probability of winning
- $b$ = net odds (profit per dollar risked if winning)

The Kelly fraction maximizes long-run wealth growth. In practice, traders use "half Kelly" or even smaller fractions because the formula assumes perfect knowledge of $p$ and $b$ — which we never have.

For example: if a strategy wins 55% of trades and the average win is equal to the average loss ($b = 1$):

$$f = \frac{0.55 \times (1 + 1) - 1}{1} = \frac{0.10}{1} = 0.10 = 10\%$$

A full Kelly bettor would risk 10% of capital per trade. Most practitioners use 2–5% (quarter to half Kelly) to reduce variance.

---

## 6. Stage 5: Deployment and Monitoring

### 6.1 The Transition to Live Trading

The transition from backtesting to live trading follows a specific protocol:

**Step 1 — Out-of-sample validation:** Reserve 20–30% of your historical data for a final out-of-sample test. Never touch this data during strategy development. Run the strategy once on the reserved period; if it holds up, proceed. If it fails, go back to Stage 1.

**Step 2 — Paper trading (simulated live trading):** Run the strategy on *live* market data with *simulated* money. This is different from backtesting — it tests whether the strategy behaves as expected in real market conditions (including data latency, corporate actions, and trading hours).

**Step 3 — Small live deployment:** Begin live trading with a small fraction of intended capital (1–5%). This surfaces execution issues (order types, broker connectivity, position management) before they cost significant money.

**Step 4 — Full deployment:** Gradually scale up to full allocation over weeks or months as the strategy proves itself in live conditions.

### 6.2 Monitoring and Retirement

A deployed strategy must be continuously monitored for:

**Performance drift:** Is the Sharpe ratio declining? Is the max drawdown exceeding historical norms? These signals may indicate that the underlying market anomaly is disappearing (signal decay).

**Regime change detection:** Did the market environment change significantly (e.g., from low to high volatility, from trending to ranging)? The strategy may need temporary suspension.

**Implementation integrity:** Is the code executing exactly as designed? Are data feeds accurate and timely? Are positions sizing correctly?

**Retirement criteria:** Every strategy should have pre-defined retirement triggers. "If the strategy produces a 25% drawdown in live trading, it is retired and must pass re-validation before re-deployment." These triggers prevent good money being thrown after bad.

---

## 7. The Quantitative Trader's Toolkit

By the end of this course, you will be proficient with the core tool stack:

| Tool | Purpose | When Used |
|------|---------|-----------|
| **Python** | Primary programming language | All stages |
| **pandas** | Data manipulation and time series | Stages 2, 3, 4, 5 |
| **numpy** | Mathematical computations, array operations | Stages 2, 3 |
| **yfinance** | Free historical market data download | Stage 2 (data acquisition) |
| **matplotlib** | Visualization of equity curves, drawdowns | Stage 3 (analysis) |
| **Jupyter Notebook** | Interactive development and documentation | All stages |

This is an intentionally minimal stack. Professional quant firms use more sophisticated tools (databases, C++ execution engines, cloud computing), but this Python stack is sufficient to build and test real trading strategies — and it is the standard starting point for self-taught quant traders.

---

## Key Takeaways

- The quantitative trading workflow has five stages: hypothesis → signal → backtest → risk management → deployment
- A good hypothesis is specific, falsifiable, and logically precedes any data testing — writing it down before running code is essential discipline
- Signals are precise, computable translations of hypotheses into actionable trading instructions
- Backtesting measures historical performance and is a necessary but not sufficient condition for future profitability
- Risk management (position sizing, stop-losses, portfolio constraints) is part of strategy architecture, not a post-hoc addition
- Deployment follows a staged protocol: out-of-sample test → paper trade → small live → full deployment
- Every deployed strategy needs pre-defined retirement criteria to prevent escalating losses

---

## Exercises

**Exercise 1:** Convert the following vague hypotheses into well-formed, testable quantitative hypotheses. For each, specify: the asset universe, the signal computation, the threshold, the holding period, and a success criterion.
- (a) "Stocks that have been beaten down usually recover"
- (b) "High-volume breakouts tend to follow through"
- (c) "Gold goes up when stocks go down"

**Exercise 2:** Map the following activities to the five-stage workflow:
- (a) Discovering that buying stocks after their first earnings beat in 12 months has had positive outcomes historically
- (b) Computing RSI for all S&P 500 stocks and flagging those below 30
- (c) Deciding to risk no more than 1.5% of your portfolio on any single trade
- (d) Noticing that your live strategy's Sharpe ratio has dropped from 1.2 to 0.4 over the past three months
- (e) Running your momentum strategy on 2015–2018 data to see if it would have survived the 2018 correction

**Exercise 3 (Research):** Look up the concept of "signal decay" in quantitative trading. Write a 200-word explanation of: what it is, why it happens (relate to the efficient market hypothesis), and what a quantitative trader should do when they detect it in their strategy.

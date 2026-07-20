# Lesson M5a: What Is Backtesting and Why It Matters

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M5 | Weeks 12–13 | Lesson 1 of 3 | 100-Level
**Estimated Time:** 50 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Define** backtesting and explain its role in the quantitative trading workflow
2. **Describe** the complete backtesting pipeline from data to metrics
3. **Explain** the critical role of transaction costs and slippage in realistic backtests
4. **Identify** what a backtest can and cannot tell you about future performance
5. **Evaluate** the data requirements for a valid backtest

---

## 1. The Purpose of Backtesting

You have a hypothesis: "Stocks that are within 3% of their 52-week high, with RSI between 50 and 70, and 20-day volume 50% above average, tend to continue rising." 

Before risking a single dollar of real capital on this hypothesis, you want evidence that it would have worked historically. Backtesting is the process that provides that evidence.

**Definition:** Backtesting is the application of a trading strategy's rules to historical data to simulate how the strategy would have performed in the past.

It answers the question: "If I had applied these exact rules from January 2010 to December 2023, what would my portfolio have looked like?"

### 1.1 Why Backtesting Is Indispensable

**Without backtesting**, deploying a strategy requires one of:
- Pure faith in the hypothesis (no evidence)
- Real money at risk to generate evidence (expensive)
- Someone else's word for it (unreliable)

**With backtesting**, you can:
- Estimate expected return, volatility, Sharpe ratio, and maximum drawdown before risking real capital
- Test whether the strategy survives different market conditions (2008 crisis, 2020 COVID crash, 2022 bear market)
- Identify the strategy's failure conditions before they cost real money
- Compare multiple strategy variations to select the best configuration
- Build confidence that the strategy is based on a real, persistent market phenomenon rather than a lucky accident

### 1.2 What Backtesting Is Not

Backtesting is not a crystal ball. A strategy that produced excellent backtested results does not *guarantee* excellent future performance. The conditions that made the strategy work may change.

More fundamentally: every backtest is a measurement of the past, and markets are not stationary — the past is not guaranteed to repeat. The correct mental model:

> "A clean, properly executed backtest showing strong performance over 10+ years with realistic costs is evidence that the underlying principle is likely real and persistent — not proof that it will work in the future."

---

## 2. The Backtesting Pipeline

A complete backtesting pipeline has five stages:

### Stage 1: Data Collection and Preparation

The raw material of a backtest. For equity strategies:

**Required data:**
- **Daily OHLCV:** Open, High, Low, Close, Volume for each stock in the universe
- **Adjusted prices:** Prices corrected for splits, dividends, and spin-offs
- **Point-in-time universe:** Which stocks were in the index at each date (not today's list)
- **Fundamental data** (if using fundamental signals): earnings, P/E ratios, etc.

**Data quality issues to check:**
- Missing data points (gaps in the price series)
- Price discontinuities (splits that weren't adjusted)
- Stale prices (securities that weren't actively trading)
- Corporate action handling (mergers, delistings, bankruptcies)

**Why adjusted prices matter:**
A stock that splits 2-for-1 shows a 50% "drop" in raw price on the split date — which never actually happened. Adjusted prices retroactively scale all historical prices so the split appears as a smooth continuation. Using raw prices would make a split look like a catastrophic loss and completely distort return calculations and indicators.

### Stage 2: Signal Computation

Apply the strategy's signal rules to the prepared data. For each trading day:

1. Compute all indicators (moving averages, RSI, Z-scores, etc.) from price/volume data
2. Apply signal logic to determine position changes: buy, sell, or hold for each security
3. Generate a time series of positions: what the portfolio holds on each day

**The shift(1) rule:** The signal on day $t$ is computed from data available through day $t$. The earliest this signal can be acted on is day $t+1$ (next day's open). In pandas:

```python
positions = signal.shift(1)  # Act on yesterday's signal
```

Failing to apply this shift is the single most common source of look-ahead bias in amateur backtests.

### Stage 3: Trade Simulation

Convert position changes into a sequence of simulated trades. For each position change:

1. **Entry price:** Typically next day's opening price (most realistic for daily strategies)
2. **Exit price:** Next day's opening price after the exit signal

**Why not the close?** Close prices aren't available until the end of the day. If you use the close to generate a signal AND assume you can execute at that same close price, you're assuming you can act on information that doesn't yet exist at execution time.

### Stage 4: Cost Modeling

This is where most amateur backtests fail. Real trading has friction costs that must be modeled:

**Bid-ask spread:** The cost of executing at market prices. For liquid S&P 500 stocks, approximately 0.02–0.05% per trade (one-way). For less liquid stocks, 0.1–0.5% or more.

**Commission:** Many retail brokers now charge $0, but institutional brokers charge per share or per trade. Historical backtests before 2019 should use a commission of approximately $0.01–$0.02 per share or 0.1% per trade.

**Market impact / slippage:** Large orders move the market against the trader. A strategy requiring large positions in less liquid stocks will receive worse prices than the backtest assumes.

**Standard cost model for backtests:**
```
Total round-trip cost = 0.1% to 0.5% of trade value
```
For S&P 500 stocks: 0.1–0.15% per round trip is realistic.
For smaller stocks: 0.3–0.5% or more.

**Why costs matter so much:**
A strategy with 100% annual turnover (completely replaces portfolio once per year) and 0.1% round-trip cost:
- 100% turnover × 0.1% cost = 0.1% per year in costs (negligible)

A strategy with 1000% annual turnover (trades frequently) and 0.1% round-trip cost:
- 1000% turnover × 0.1% cost = 1.0% per year in costs

At 0.3% cost:
- 1000% turnover × 0.3% = 3.0% per year in costs (significant for most strategies)

High-frequency signals with daily rebalancing can easily generate 500–2000% annual turnover, making transaction costs a major strategy killer.

### Stage 5: Performance Measurement

Compute all performance metrics from the simulated returns series:

- Total return and CAGR
- Annualized volatility
- Sharpe ratio, Sortino ratio, Calmar ratio
- Maximum drawdown and duration
- Win rate and profit factor
- Trade statistics (number of trades, average holding period, best/worst trade)

---

## 3. Data Requirements for a Valid Backtest

### 3.1 How Much Data Is Enough?

The statistical confidence of a backtest depends on:
- **Number of independent trades:** More trades = more statistical significance
- **Market cycles covered:** At minimum, the backtest should cover both bull and bear markets
- **Calendar years:** Typically 10–15 years provides coverage of multiple market regimes

**Minimum guidelines:**
- At least 100 completed trades (30 is an absolute minimum for rough validity)
- At least one major market downturn (2008–09, 2020, 2022)
- At least one sustained bull market
- At least one high-volatility period

A backtest on only 2 years of data (e.g., 2020–2021, a strong bull market) tells you almost nothing about how the strategy would survive a bear market.

### 3.2 The Point-in-Time Universe Problem

For equity strategies, the universe must be **point-in-time**: use only the stocks that were in the index at the historical test date, not today's constituents.

The S&P 500 today contains companies like Tesla (added 2020), Meta (formerly Facebook), and other modern giants. In 2010, these either didn't exist or weren't in the index. Using the 2024 S&P 500 list to backtest a strategy from 2010 creates massive survivorship bias.

### 3.3 Handling Delistings and Bankruptcies

Many stocks are delisted from exchanges before the backtest ends — due to bankruptcy, acquisition, or regulatory action. A realistic backtest must:
- Include the returns of delisted stocks up to their last trading day
- Not assume these stocks were held profitably; many went to zero

Ignoring bankruptcies is a common form of survivorship bias that inflates backtested returns.

---

## 4. What a Backtest Can and Cannot Tell You

| The Backtest CAN tell you | The Backtest CANNOT tell you |
|--------------------------|------------------------------|
| How the strategy would have performed historically | How the strategy will perform in the future |
| Approximate risk metrics (Sharpe, drawdown) | Whether the backtested edge still exists today |
| Which parameters gave the best historical results | Which parameters will give the best future results |
| How often the strategy trades and at what costs | Whether live execution will match simulated execution |
| Whether the strategy survived major historical crises | Whether it will survive the next crisis |

The most important insight: **backtesting tells you about the past, not the future**. Markets change. Participants adapt. Strategies decay. But a strategy with strong backtested performance across multiple market regimes, with realistic costs, is significantly more likely to have a real underlying edge than one that hasn't been tested.

---

## Key Takeaways

- Backtesting simulates strategy performance on historical data to estimate expected risk and return before real capital is deployed
- The five-stage pipeline: data preparation → signal computation → trade simulation → cost modeling → performance measurement
- Adjusted prices are essential; raw prices create spurious returns from splits and dividends
- The shift(1) rule: signals use day-$t$ data; execution happens at day-$(t+1)$ open — failure to shift is look-ahead bias
- Transaction costs (bid-ask spread, commission, slippage) must be modeled realistically; high-turnover strategies are most sensitive
- Valid backtests require: enough trades (100+ preferred), multiple market regimes, point-in-time universe, and realistic cost assumptions
- Backtesting reveals *historical* performance — not a guarantee, but necessary evidence before deployment

---

## Exercises

**Exercise 1:** You find a strategy online claiming a Sharpe ratio of 2.8 and CAGR of 35% over the period 2019–2023. Without knowing anything else about the strategy, identify three specific concerns about the validity of this backtest based on what you learned in this lesson.

**Exercise 2:** A strategy takes 120 trades per year with a 0.15% round-trip transaction cost per trade. The gross annual return (before costs) is 18%.
- (a) Compute the annual transaction cost as a percentage of portfolio
- (b) Compute the net annual return after costs
- (c) If the strategy instead trades 300 times per year (same other parameters), what is the net return?
- (d) At what turnover level does the strategy become unprofitable after transaction costs?

**Exercise 3:** Explain in your own words why using the current S&P 500 constituent list for a backtest starting in 2005 creates survivorship bias. What specific types of companies would be systematically excluded, and in what direction would this bias the backtested returns?

# Lesson M3b: Trend Indicators — Moving Averages and MACD

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M3 | Weeks 6–8 | Lesson 2 of 4 | 100-Level
**Estimated Time:** 50 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Calculate** a Simple Moving Average (SMA) from a price series
2. **Explain** how an Exponential Moving Average (EMA) weights recent prices more heavily
3. **Identify** golden cross and death cross signals and their interpretation
4. **Describe** the three components of MACD and how they generate trading signals
5. **Apply** moving average and MACD signals as quantitative strategy inputs

---

## 1. Why Trend Indicators?

Before we can trade a trend, we need to define one. A trend is not merely "the price went up" — it requires persistence and structure. The challenge: in any time series of prices, there is both signal (the genuine trend) and noise (random day-to-day fluctuations).

**Trend indicators smooth out the noise** to reveal the underlying directional movement. They sacrifice some responsiveness (they always lag behind price) in exchange for reliability (fewer false signals from noise).

This lag is not a flaw to be fixed — it is a fundamental property of any averaging technique. The appropriate question is not "how do I eliminate lag?" but "how much lag is acceptable given the strategy's time horizon?"

---

## 2. The Simple Moving Average (SMA)

### 2.1 Definition and Calculation

The **Simple Moving Average** (SMA) of period $n$ at time $t$ is the arithmetic mean of the last $n$ closing prices:

$$SMA_n(t) = \frac{P_t + P_{t-1} + P_{t-2} + \cdots + P_{t-n+1}}{n} = \frac{1}{n}\sum_{i=0}^{n-1} P_{t-i}$$

**Example: 5-day SMA**

Prices (last 7 days): $100, $102, $101, $104, $103, $106, $105

5-day SMA on day 5: $(100 + 102 + 101 + 104 + 103) / 5 = 510/5 = 102.0$
5-day SMA on day 6: $(102 + 101 + 104 + 103 + 106) / 5 = 516/5 = 103.2$
5-day SMA on day 7: $(101 + 104 + 103 + 106 + 105) / 5 = 519/5 = 103.8$

Note that each day, the oldest price drops off and the new price is added — a "rolling" window.

### 2.2 Interpreting the SMA

**Price relative to SMA:**
- Price **above** its SMA: uptrend — on average, recent prices are higher than the moving average, confirming upward momentum
- Price **below** its SMA: downtrend — price is below the average of recent history, confirming downward momentum

**Price crossing the SMA:**
- Price crosses **above** SMA from below: potential buy signal (trend turning bullish)
- Price crosses **below** SMA from above: potential sell signal (trend turning bearish)

### 2.3 Choosing the SMA Period

The period $n$ controls the trade-off between responsiveness and stability:

| Period | Behavior | Typical Use |
|--------|---------|-------------|
| Short (5–20 days) | Responsive, frequent signals, more noise | Short-term strategies, day trading |
| Medium (20–50 days) | Balanced | Swing trading, medium-term momentum |
| Long (100–200 days) | Slow, few signals, very stable | Long-term trend identification, major turning points |

Common periods in professional practice: 20-day, 50-day, and 200-day.

---

## 3. The Exponential Moving Average (EMA)

### 3.1 The Problem with SMA

The SMA has a fundamental flaw: it treats all $n$ prices equally, regardless of how recent they are. A price from 50 days ago has exactly the same weight as today's price in a 50-day SMA.

This has two consequences:
1. **Lag:** The SMA responds slowly to recent price changes because they are diluted by old data
2. **Double whipsaw:** When an outlier price enters and then exits the window, the SMA is affected twice — once on entry and once on exit

### 3.2 Definition and Calculation

The **Exponential Moving Average** (EMA) addresses both issues by applying exponentially decreasing weights: recent prices matter more, and old prices are never fully "forgotten."

The recursive formula:

$$EMA_t = \alpha \cdot P_t + (1 - \alpha) \cdot EMA_{t-1}$$

Where the smoothing factor:
$$\alpha = \frac{2}{n + 1}$$

For a 10-period EMA: $\alpha = 2/(10+1) = 0.1818$

**Worked calculation:**

Starting with an initial EMA = first price = $100, and α = 0.1818:

| Day | Price | EMA |
|-----|-------|-----|
| 1 | $100.00 | $100.00 (initial) |
| 2 | $102.00 | 0.1818(102) + 0.8182(100) = 18.54 + 81.82 = **$100.36** |
| 3 | $104.00 | 0.1818(104) + 0.8182(100.36) = 18.91 + 82.11 = **$101.02** |
| 4 | $101.00 | 0.1818(101) + 0.8182(101.02) = 18.36 + 82.67 = **$101.03** |
| 5 | $106.00 | 0.1818(106) + 0.8182(101.03) = 19.27 + 82.66 = **$101.93** |

The EMA rises more quickly toward the recent high prices than a 10-day SMA would.

### 3.3 SMA vs. EMA: When to Use Each

| | SMA | EMA |
|---|-----|-----|
| **Responsiveness** | Slower | Faster |
| **Stability** | More stable (fewer false signals) | Less stable |
| **Computational simplicity** | Simple average | Requires iteration |
| **Best for** | Long-term trend identification | Shorter-term signals, MACD construction |

Most professional quant strategies use EMA for short-to-medium term indicators and SMA for longer-term trend filters.

---

## 4. Moving Average Crossover Signals

### 4.1 Single MA Crossover

**Signal:** Price crosses above/below its own moving average

- **Buy:** Price crosses above the $n$-period SMA or EMA
- **Sell:** Price crosses below the $n$-period SMA or EMA

This is the simplest possible trend-following signal and forms the basis for more sophisticated strategies.

### 4.2 Dual Moving Average Crossover

More robust: compare a **fast MA** (shorter period) to a **slow MA** (longer period).

When the fast MA is above the slow MA, the short-term trend is stronger than the long-term trend → bullish. When the fast MA crosses below the slow MA → bearish.

**Golden Cross (Bullish Signal):**
The 50-day SMA crosses **above** the 200-day SMA. Interpreted as: short-term momentum is now stronger than the long-term trend, signaling a potential sustained uptrend.

**Death Cross (Bearish Signal):**
The 50-day SMA crosses **below** the 200-day SMA. Interpreted as: short-term momentum is now weaker than the long-term trend, signaling a potential sustained downtrend.

The golden cross and death cross are among the most widely followed signals in equity markets. The S&P 500's golden cross in April 2020 (after the COVID crash) marked the beginning of a major bull run.

### 4.3 Limitations of MA Crossovers

**Lagging nature:** Moving averages lag price. By the time a golden cross fires, the stock may have already risen 10–20% from the bottom. The signal confirms a trend that has already started, not a prediction of one.

**Whipsaws in ranging markets:** In a sideways market, price repeatedly crosses the moving average back and forth, generating many losing trades. Moving average strategies are designed for trending markets; they fail in consolidating or ranging markets.

**Parameter sensitivity:** The 50/200 combination is widely known; other combinations (10/50, 20/100) may perform differently and are less susceptible to crowding effects.

---

## 5. MACD: Moving Average Convergence Divergence

The **MACD** (pronounced "Mac-D"), developed by Gerald Appel, is one of the most versatile and widely used technical indicators. It combines trend-following and momentum properties.

### 5.1 The Three MACD Components

**MACD Line:**
$$MACD = EMA_{12} - EMA_{26}$$

The MACD line measures the distance between a 12-period EMA and a 26-period EMA. When the 12-period EMA is above the 26-period EMA (price is trending up recently), MACD is positive. When the shorter EMA falls below the longer one, MACD is negative.

**Signal Line:**
$$Signal = EMA_9(MACD)$$

A 9-period EMA of the MACD line itself. The signal line smooths the MACD line and generates crossover signals.

**Histogram:**
$$Histogram = MACD - Signal$$

The histogram shows the distance between MACD and its signal line. When the histogram crosses from negative to positive, the MACD is crossing above its signal line (bullish). When positive bars decrease in size, momentum is decelerating (possible reversal ahead).

### 5.2 MACD Trading Signals

**Signal Crossover (Primary Signal):**
- **Bullish:** MACD line crosses above the signal line → buy
- **Bearish:** MACD line crosses below the signal line → sell

**Zero Line Crossover:**
- **Bullish:** MACD line crosses above zero (the 12-EMA has crossed above the 26-EMA) → confirms an uptrend
- **Bearish:** MACD line crosses below zero → confirms a downtrend

Zero line crossovers are slower signals that confirm longer-term trend changes rather than short-term momentum shifts.

**Divergence (Advanced Signal):**
- **Bullish divergence:** Price makes a lower low, but MACD makes a higher low. The downward price momentum is weakening even as price hits new lows. This often precedes a reversal upward.
- **Bearish divergence:** Price makes a higher high, but MACD makes a lower high. Upward momentum is weakening. Often precedes a reversal downward.

Divergence signals are widely used but can persist for extended periods before the reversal materializes — they require confirmation from other signals.

### 5.3 Worked MACD Example

Suppose a stock's MACD line has been at −2.50 for several weeks (the fast EMA has been below the slow EMA). Today the MACD line is −0.80, yesterday it was −1.20, and two days ago it was −1.80. The signal line is −1.10.

Observations:
1. MACD is still negative (bearish territory, below zero line)
2. MACD is rising sharply (from −1.80 to −0.80 in 3 days) → momentum is shifting bullish
3. MACD (−0.80) just crossed above signal line (−1.10) → primary bullish crossover signal

A systematic strategy might generate a buy signal on the MACD line crossing above the signal line, entering a long position.

---

## 6. Quantifying Moving Average Signals in a Backtest

For a quantitative strategy, moving average signals must be expressed precisely:

**Simple SMA crossover rule (fully quantified):**
- Universe: S&P 500 stocks
- Signal: If Close > 200-day SMA on day $t$, position = +1 (long); if Close < 200-day SMA, position = 0 (flat)
- Entry: Next day's open
- Exit: When Close falls below 200-day SMA → exit at next day's open
- Position size: 1% portfolio risk per position, stop at 3% below entry

**MACD crossover rule (fully quantified):**
- Universe: Single stock (AAPL)
- Signal: Buy when MACD(12,26) crosses above Signal(9) AND Close > 200-day SMA (trend filter)
- Entry: Next day's open
- Exit: When MACD crosses below signal line → exit at next day's open
- Combining MA filter with MACD reduces false signals from the MACD crossover alone

The trend filter (only taking MACD buy signals when price is above the 200-day SMA) is a critical improvement. Without it, MACD crossovers will fire even in downtrends — generating long positions that immediately lose money.

---

## Key Takeaways

- SMA is the simple average of the last $n$ prices; it smooths noise at the cost of lag
- EMA weights recent prices exponentially more; it responds faster than SMA with the same period
- The golden cross (50-day SMA crosses above 200-day SMA) signals a potential sustained uptrend; the death cross signals a downtrend
- MACD = fast EMA − slow EMA; the signal line is an EMA of the MACD; the histogram shows their distance
- MACD generates three signal types: line/signal crossover, zero line crossover, and divergence
- Trend-following signals work in trending markets and fail with whipsaws in ranging markets
- Quantitative strategies must express signals as exact, computable rules — period lengths, entry/exit conditions, and trend filters all specified precisely

---

## Exercises

**Exercise 1:** Prices over 7 days: $50, $51, $53, $52, $55, $54, $57. Compute:
- (a) The 3-day SMA for days 3 through 7
- (b) The 3-period EMA starting from day 1 (use $\alpha = 2/(3+1) = 0.5$, initial EMA = Day 1 price)
- (c) Identify on which day the 3-day EMA first clearly diverges from the 3-day SMA, and explain why

**Exercise 2:** Given the following MACD and Signal line values over 5 days, identify: (a) on which day a bullish crossover signal fires, (b) whether the zero line was crossed (and in which direction), (c) whether there is any divergence if price was also making lower lows on days 1-3.

| Day | Price | MACD | Signal |
|-----|-------|------|--------|
| 1 | $100 | −2.5 | −1.8 |
| 2 | $98 | −2.1 | −2.0 |
| 3 | $96 | −1.6 | −2.1 |
| 4 | $97 | −0.9 | −1.9 |
| 5 | $99 | +0.3 | −1.5 |

**Exercise 3:** Write a complete quantitative trading rule using a dual moving average crossover strategy. Specify: universe, signal computation, entry condition, exit condition, position size rule, and trend filter. Explain why you chose each component.

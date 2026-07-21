# Lesson M3c: Oscillators and Momentum Indicators

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M3 | Weeks 6–8 | Lesson 3 of 4 | 100-Level
**Estimated Time:** 50 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Explain** the difference between trend-following and oscillator indicators
2. **Calculate** the Relative Strength Index (RSI) step by step
3. **Interpret** RSI readings in context of market regimes
4. **Describe** the Stochastic Oscillator and how it differs from RSI
5. **Identify** divergence signals and explain their significance

---

## 1. Trend Followers vs. Oscillators: Two Categories of Indicators

In M3b, we studied trend-following indicators: moving averages and MACD. These indicators work by tracking the direction of price movement and generating signals that align with the trend.

But what about sideways markets? In a consolidating market, a stock might bounce between $45 and $55 for months. A moving average strategy would generate constant whipsaw losses — every small move up triggers a buy; every small move down triggers a sell. No trend emerges to profit from.

**Oscillators** are designed for exactly this environment. They measure the *momentum* or *speed* of price change, bounded within a fixed range (typically 0–100 or −100 to +100). They identify conditions where:
- Price has moved *too far, too fast* in one direction (overbought) — likely to reverse downward
- Price has moved *too far, too fast* downward (oversold) — likely to bounce upward

Oscillators are thus **mean reversion indicators** — they assume that extreme conditions are temporary and price will revert toward its recent middle.

### The Core Trade-Off

| | Trend Indicators | Oscillators |
|---|-----------------|-------------|
| **Best in** | Trending markets | Ranging / sideways markets |
| **Worst in** | Ranging / sideways markets | Strong trending markets |
| **Signal type** | Directional (buy trend / sell against trend) | Reversion (buy oversold / sell overbought) |
| **Example** | SMA crossover, MACD | RSI, Stochastic |

In practice, many quantitative strategies combine both: use a trend indicator to determine the regime, then use oscillators only when the market is ranging.

---

## 2. Relative Strength Index (RSI)

The **Relative Strength Index**, developed by J. Welles Wilder in 1978, is the most widely used oscillator in financial markets. It measures the speed and magnitude of price changes on a 0–100 scale.

### 2.1 RSI Calculation

**Step 1:** Compute the daily return for each day.

**Step 2:** Separate gains and losses:
- Gains (U): positive returns only (losses = 0 for that day)
- Losses (D): absolute value of negative returns only (gains = 0 for that day)

**Step 3:** Compute average gain and average loss over $n$ periods (standard: 14):

Initial calculation (first 14 periods):
$$\text{Avg Gain} = \frac{\sum_{i=1}^{14} U_i}{14}$$
$$\text{Avg Loss} = \frac{\sum_{i=1}^{14} D_i}{14}$$

Subsequent calculations (smoothed rolling):
$$\text{Avg Gain}_t = \frac{\text{Avg Gain}_{t-1} \times 13 + U_t}{14}$$
$$\text{Avg Loss}_t = \frac{\text{Avg Loss}_{t-1} \times 13 + D_t}{14}$$

**Step 4:** Compute the Relative Strength ratio:
$$RS = \frac{\text{Avg Gain}}{\text{Avg Loss}}$$

**Step 5:** Convert to 0–100 scale:
$$RSI = 100 - \frac{100}{1 + RS}$$

### 2.2 Worked Example (Simplified)

Using a 5-period RSI for clarity. Prices: $100, $102, $101, $104, $103, $106

Returns: +2, −1, +3, −1, +3

Gains: 2, 0, 3, 0, 3 → Avg Gain = (2+0+3+0+3)/5 = 1.60
Losses: 0, 1, 0, 1, 0 → Avg Loss = (0+1+0+1+0)/5 = 0.40

$$RS = 1.60/0.40 = 4.0$$
$$RSI = 100 - \frac{100}{1 + 4} = 100 - 20 = 80$$

RSI of 80 indicates strong upward momentum — the asset is overbought by standard thresholds.

---

## 3. Interpreting RSI

### 3.1 Standard Overbought/Oversold Thresholds

| RSI Value | Interpretation |
|-----------|---------------|
| Below 30 | **Oversold** — downward momentum has been excessive; potential buy signal |
| 30–50 | Bearish territory but not extreme |
| 50 | Neutral — roughly equal gains and losses |
| 50–70 | Bullish territory but not extreme |
| Above 70 | **Overbought** — upward momentum has been excessive; potential sell/short signal |

Wilder originally proposed 30/70 as the threshold. Some traders use 20/80 for more extreme signals with fewer false positives.

### 3.2 RSI and Market Regime

**Critical limitation:** RSI thresholds are regime-dependent.

In a strong uptrend, RSI will consistently read 60–80. A strategy that sells when RSI > 70 will generate a constant stream of short signals in a strong bull market — all of them losing trades. The "overbought" stock keeps going higher because the underlying trend is strong.

**Best practices:**
- Use RSI primarily for **mean reversion strategies** in ranging markets
- When using RSI in a trending market, adjust thresholds upward (buy when RSI dips to 50 in an uptrend rather than 30)
- Always combine RSI with a trend filter: if price is above 200-day SMA (uptrend), only take RSI buy signals (dips to oversold); ignore sell signals
- RSI below 30 is a necessary but not sufficient condition for a buy — confirm with price action or other signals

### 3.3 RSI as a Trend Confirmation Tool

RSI above 50 and rising: confirms bullish momentum
RSI below 50 and falling: confirms bearish momentum

In this mode, RSI is not used for overbought/oversold but as a **momentum filter**: only enter long positions when RSI > 50. This is a subtle but important use case.

---

## 4. RSI Divergence

**Divergence** occurs when RSI and price move in opposite directions — one of the more reliable (but rare) trading signals.

### 4.1 Bullish Divergence

**Pattern:** Price makes a lower low, but RSI makes a higher low.

**Meaning:** The second low in price occurred with less downward momentum than the first. Even though price went lower, fewer sellers participated — the selling pressure is exhausting. This often precedes a reversal upward.

**Example:**
- Day 1: Price = $80, RSI = 28 (oversold)
- Day 10: Price = $76 (new lower low), RSI = 34 (higher than the first reading)

Price went lower → bearish
RSI went higher → bullish
This disagreement suggests the downtrend is losing steam.

### 4.2 Bearish Divergence

**Pattern:** Price makes a higher high, but RSI makes a lower high.

**Meaning:** The second high in price occurred with less upward momentum. Even though price climbed higher, fewer buyers participated — the buying pressure is exhausting.

### 4.3 Using Divergence in Quantitative Strategies

Divergence is powerful but difficult to systematize cleanly:
- It requires identifying "local highs" and "local lows" — which requires a look-back window and an algorithm to detect peaks and troughs
- False divergences are common in strong trends
- The timing of the reversal after divergence is uncertain — price can continue in the original direction for weeks before reversing

For a beginner quant, use divergence as confirmation rather than a primary signal.

---

## 5. The Stochastic Oscillator

The **Stochastic Oscillator**, developed by George Lane, compares the current closing price to the high-low range over a recent period. The intuition: in an uptrend, prices tend to close near the high of the day's range; in a downtrend, prices close near the low.

### 5.1 Calculation

The **Fast Stochastic** (%K):

$$\%K = \frac{C - L_n}{H_n - L_n} \times 100$$

Where:
- $C$ = current closing price
- $L_n$ = lowest low of the past $n$ periods (standard: 14)
- $H_n$ = highest high of the past $n$ periods

The **Slow Stochastic** (%D) is a 3-period SMA of %K:
$$\%D = SMA_3(\%K)$$

**Example:**
Over the last 14 days, highest high = $110, lowest low = $90. Current close = $105.

$$\%K = \frac{105 - 90}{110 - 90} \times 100 = \frac{15}{20} \times 100 = 75$$

Stochastic of 75 means price closed in the 75th percentile of its 14-day range — near the top. This is approaching overbought territory (threshold: 80+).

### 5.2 Interpreting Stochastic

| %K Level | Interpretation |
|----------|---------------|
| Above 80 | Overbought — potential sell |
| Below 20 | Oversold — potential buy |
| %K crossing above %D | Bullish crossover signal |
| %K crossing below %D | Bearish crossover signal |

### 5.3 RSI vs. Stochastic: When to Use Each

| | RSI | Stochastic |
|--|-----|-----------|
| **Measures** | Rate of price change | Price position within high-low range |
| **Behavior in strong trend** | Can stay overbought/oversold for extended periods | More likely to fluctuate within range even in trend |
| **False signals** | Fewer | More common |
| **Best application** | Longer-term momentum analysis | Short-term timing in ranging markets |

Many quantitative strategies use RSI for primary filtering and Stochastic for entry timing:
- RSI < 30 (primary oversold signal) AND Stochastic < 25 (confirmation) → stronger buy signal

---

## 6. A Practical Oscillator Strategy Specification

**Strategy: RSI Mean Reversion on S&P 500 ETF (SPY)**

- **Universe:** SPY (S&P 500 ETF) — single instrument
- **Trend filter:** Only take long entries when SPY is above its 200-day SMA (uptrend confirmed)
- **Entry signal:** 14-day RSI drops below 30
- **Entry execution:** Buy at next day's open
- **Exit signal:** 14-day RSI rises above 60 (momentum restored) OR price rises 5% from entry
- **Stop-loss:** −3% from entry (close position at loss if price falls 3% below entry price)
- **Position size:** 2% portfolio risk; stop at 3% below entry → position = (portfolio × 0.02) / (entry × 0.03)

**Why these choices?**
- 200-day SMA filter ensures we're only catching dips in bull markets, not catching falling knives in bear markets
- RSI < 30 is a well-documented oversold threshold with empirical support
- Exit at RSI > 60 rather than > 70 avoids waiting too long and giving back profit in a sharp reversal
- 3% stop prevents small oversold conditions from becoming catastrophic losses

---

## Key Takeaways

- Oscillators are mean reversion indicators; they assume extreme momentum conditions are temporary
- RSI measures the speed of price change on a 0–100 scale: below 30 = oversold, above 70 = overbought
- RSI overbought/oversold signals work best in ranging markets; in strong trends, RSI can stay extreme for extended periods
- Divergence (price and RSI moving in opposite directions) is a leading signal that momentum is exhausting
- The Stochastic Oscillator measures price position within its recent high-low range; it is more volatile than RSI
- Always combine oscillators with a trend filter: use an oscillator for entries only in the direction of the trend
- Quantitative oscillator strategies must precisely specify the signal threshold, entry, exit, and stop-loss

---

## Exercises

**Exercise 1:** A stock has these closes over 6 days: $50, $52, $51, $55, $53, $57.
- (a) Compute the 5-day average gain and average loss for the 6th day
- (b) Compute the RS (relative strength)
- (c) Compute the RSI for day 6
- (d) Is the stock overbought, oversold, or neutral?

**Exercise 2:** Over 14 days, a stock's highest high was $120 and lowest low was $98. Today's close is $103. 
- (a) Compute %K for the Stochastic Oscillator
- (b) Is the stock overbought, oversold, or neutral?
- (c) Yesterday's %K was 28 and today's is 34. If %D (3-day average) was 25 yesterday and requires yesterday's and the day before's %K (which were 22 and 24), compute today's %D and determine if a bullish crossover has occurred.

**Exercise 3 — Critical thinking:** A classmate says: "I backtested an RSI < 30 buy strategy on a tech stock during 2020–2021 and it never triggered once, so RSI doesn't work." Explain why this result doesn't invalidate RSI as a strategy tool. What does the absence of oversold signals in a strong uptrend actually tell us?

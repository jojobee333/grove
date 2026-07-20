# Lesson M3d: Volatility Bands and Combining Signals

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M3 | Weeks 6–8 | Lesson 4 of 4 | 100-Level
**Estimated Time:** 50 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Calculate** Bollinger Bands and explain how they use standard deviation to define price ranges
2. **Identify** the Bollinger Band squeeze pattern and explain its trading significance
3. **Describe** Average True Range (ATR) and its uses for stop-loss placement
4. **Construct** a multi-signal strategy that combines trend, oscillator, and volatility indicators
5. **Explain** common mistakes in combining technical signals

---

## 1. Volatility-Based Indicators

In M3b and M3c, we studied direction (trend indicators) and momentum speed (oscillators). Neither directly measures *volatility* — how much prices are fluctuating.

Volatility-based indicators add a third dimension: the *context* in which trends and momentum signals occur. A 2% price move means something different in a stock that moves 8% per day versus one that moves 0.5% per day.

Two volatility indicators are essential:
- **Bollinger Bands:** Envelope around price that expands and contracts with volatility
- **Average True Range (ATR):** Direct measure of daily price volatility, used primarily for position sizing and stop-loss placement

---

## 2. Bollinger Bands

### 2.1 Construction

**Bollinger Bands**, developed by John Bollinger, consist of three lines:

**Middle Band:** A 20-period Simple Moving Average of closing prices
$$MB = SMA_{20}$$

**Upper Band:** Middle band + 2 standard deviations
$$UB = MB + 2\sigma_{20}$$

**Lower Band:** Middle band − 2 standard deviations
$$LB = MB - 2\sigma_{20}$$

Where $\sigma_{20}$ is the 20-period rolling standard deviation of closing prices.

**Key property:** Under the assumption of normality, approximately 95% of prices will fall within the bands. Only ~5% of price observations should fall outside them.

### 2.2 Worked Example

A stock's last 20 closing prices have:
- 20-day SMA: $100.00 (middle band)
- 20-day standard deviation: $4.50

$$UB = 100.00 + 2 \times 4.50 = 109.00$$
$$LB = 100.00 - 2 \times 4.50 = 91.00$$

Today's close is $108.50 — very close to the upper band. This suggests price is statistically extended relative to its recent range.

---

## 3. Bollinger Band Trading Signals

### 3.1 Band Touch: Mean Reversion Signal

**Basic interpretation:**
- Price touching or breaching the **upper band** → statistically overbought relative to recent history → potential sell/short signal
- Price touching or breaching the **lower band** → statistically oversold relative to recent history → potential buy signal

**Critical warning:** This simple "touch" strategy is widely known and can fail dangerously in trending markets. In a strong uptrend, price can "walk the upper band" for weeks — touching and re-touching the upper band as it trends higher. Selling every time price touches the upper band would generate a string of losing trades.

**Solution:** Combine with trend filter. Only use band touch as a mean reversion signal when the broader market is in a ranging regime.

### 3.2 Walking the Band (Trend Signal)

In strong trends, price repeatedly tags the upper (uptrend) or lower (downtrend) band. Instead of treating this as a reversal signal, it can be treated as a trend confirmation:

- **Walk the upper band:** Price repeatedly closes above the upper band → strong uptrend; continue holding long positions
- **Walk the lower band:** Price repeatedly closes below the lower band → strong downtrend; continue holding short positions or staying flat

This is the opposite use of the bands from mean reversion — same indicator, opposite interpretation, depending on regime.

### 3.3 The Bollinger Band Squeeze (Volatility Contraction Signal)

The most powerful Bollinger Band pattern:

**Definition:** A "squeeze" occurs when the bandwidth (UB − LB as a percentage of the middle band) narrows dramatically, falling below its own historical minimum over some look-back period (e.g., lowest bandwidth in 6 months).

**Bandwidth formula:**
$$BW = \frac{UB - LB}{MB} = \frac{4\sigma_{20}}{MB}$$

When the bandwidth collapses, it means prices have been trading in an unusually narrow range. This is a coil being compressed — and coils release.

**The squeeze trade:**
1. Identify when BW is at its lowest in 6 months or more
2. Wait for price to break out of the narrow range decisively (close above UB or below LB with high volume)
3. Enter in the direction of the breakout
4. The target is proportional to the band width before the squeeze: large squeezes release more energy

**Rationale:** Low volatility periods are often followed by high volatility periods. The squeeze identifies *when* a big move might be coming (even if the direction is uncertain) and the breakout identifies *which* direction.

### 3.4 %B Indicator

%B normalizes price position relative to the bands on a 0–1 scale:

$$\%B = \frac{Close - LB}{UB - LB}$$

- %B = 1.0: price is exactly at the upper band
- %B = 0.5: price is exactly at the middle band
- %B = 0.0: price is exactly at the lower band
- %B > 1.0: price is above the upper band (extreme)
- %B < 0.0: price is below the lower band (extreme)

%B can be used programmatically in backtests as a continuous signal rather than a binary "above/below band" rule.

---

## 4. Average True Range (ATR)

### 4.1 What Is ATR?

The **Average True Range** measures the average daily price range, accounting for overnight gaps (the difference between yesterday's close and today's open).

**True Range (TR)** for each day is the maximum of:
1. Today's High − Today's Low (the normal intraday range)
2. |Today's High − Yesterday's Close| (gap up: today's high is above yesterday's close)
3. |Today's Low − Yesterday's Close| (gap down: today's low is below yesterday's close)

$$TR = \max(H - L, \; |H - C_{t-1}|, \; |L - C_{t-1}|)$$

**ATR** is a 14-period EMA of the True Range values:

$$ATR_{14} = EMA_{14}(TR)$$

### 4.2 Using ATR for Stop-Loss Placement

ATR is the premier tool for setting stop-loss distances that adapt to current market volatility.

**ATR-based stop-loss formula:**
$$\text{Stop distance} = \text{multiplier} \times ATR$$

Common multipliers: 1.5×, 2×, 3× ATR

**Example:**
- Stock enters at $100
- Current 14-day ATR = $3.50
- Using 2× ATR stop: Stop = $100 − (2 × $3.50) = $100 − $7.00 = $93

**Why ATR stops are superior to fixed-percentage stops:**

A fixed 5% stop on a stock with ATR = $8 (8% of price) will be triggered by normal market volatility almost immediately — it's too tight. A fixed 5% stop on a stock with ATR = $1 (1% of price) may be too wide, risking too much capital.

ATR stops scale with the actual volatility of the specific asset, maintaining consistent *probability* of being stopped out by noise rather than by a genuine adverse move.

### 4.3 ATR-Based Position Sizing

ATR can also be used for position sizing directly:

$$\text{Shares} = \frac{\text{Portfolio Risk \%} \times \text{Portfolio Value}}{\text{ATR} \times \text{ATR multiplier}}$$

This is the foundation of the "1% ATR" position sizing method used by many professional trend-following systems.

---

## 5. Combining Signals: Building a Multi-Factor Strategy

The most reliable quantitative strategies typically combine two to four signals that each contribute independent information. The goal: each additional signal should reduce false positives without significantly reducing true positives.

### 5.1 The Confirmation Framework

**Principle:** Use a trend indicator to determine the direction of the trade; use an oscillator to time the entry; use volatility to size the position and set the stop.

**Example: Three-Factor Long Strategy**

| Layer | Indicator | Condition | Purpose |
|-------|-----------|-----------|---------|
| 1. Trend filter | 200-day SMA | Price > 200-day SMA | Ensures we're in an uptrend |
| 2. Entry timing | RSI (14-day) | RSI < 40 | Buying a pullback in an uptrend |
| 3. Stop-loss | ATR (14-day) | Stop at 2× ATR below entry | Volatility-adaptive risk management |

All three conditions must be met simultaneously for a trade entry. This is significantly more selective than any single indicator alone.

**Why this combination works:**
- The 200-day SMA filter prevents buying into downtrends (eliminates "catching falling knives")
- RSI < 40 ensures we're buying on weakness rather than chasing price at the top of a move
- ATR stop adapts to the asset's actual volatility

### 5.2 Independence of Signals

For signal combination to add value, signals should be as **independent** as possible — capturing different aspects of price behavior.

Combining two trend indicators (e.g., 50-day SMA and 100-day SMA) does not provide much additional information — when one fires, the other usually does too. Their signals are highly correlated.

Combining a trend indicator, a momentum oscillator, and a volume-based signal provides more genuine confirmation — each is looking at a different dimension of market data.

### 5.3 Common Mistakes in Signal Combination

**Mistake 1: Using too many signals (indicator overload)**
Adding signal after signal until the strategy only takes 2 trades per year. Each additional filter reduces trade frequency; too many filters eliminate all opportunities.

**Mistake 2: Combining correlated signals**
Combining MACD and RSI, both momentum indicators derived from price, creates a false sense of confirmation. The second signal adds little independent information.

**Mistake 3: Optimizing each signal separately**
The best RSI threshold found in isolation may not be the best when combined with the other signals. Parameters must be optimized jointly (or, preferably, chosen based on first principles rather than optimization).

**Mistake 4: Ignoring transaction costs after adding filters**
Adding a filter that improves raw Sharpe ratio by 15% but reduces trade frequency by 70% may produce worse risk-adjusted returns after transaction costs are modeled realistically.

---

## 6. A Complete Strategy Specification: Bollinger + RSI + ATR

**Strategy Name:** BB Mean Reversion with ATR Stop

**Asset:** Single liquid stock or ETF
**Market regime requirement:** Use only when stock is rangebound (50-day and 200-day SMA roughly flat, within 5% of each other)

**Entry conditions (ALL must be true):**
1. Bollinger Band %B < 0.05 (price below or at the lower band)
2. 14-day RSI < 35 (momentum confirms oversold)
3. 200-day SMA slope is flat (not in strong downtrend)

**Entry execution:** Buy at next-day's open

**Exit conditions (FIRST to be hit):**
- Target: Close > middle Bollinger Band (mean reversion complete)
- Stop-loss: 2.0× ATR below entry price

**Position size:**
$$\text{Shares} = \frac{0.01 \times \text{Portfolio Value}}{2 \times ATR}$$

(Risk 1% of portfolio per trade, stop at 2× ATR)

---

## Key Takeaways

- Bollinger Bands = SMA ± 2σ; they dynamically adapt to current volatility levels
- The squeeze (bandwidth at multi-month low) signals a coming large move; the breakout direction determines the trade
- ATR measures average daily price range including gaps; it provides volatility-adaptive stop levels
- Multi-factor strategies combine trend, momentum, and volatility signals for more reliable entries
- Signal combination adds value only when signals are independent (measuring different dimensions of price behavior)
- Common mistakes: too many signals (over-filtering), correlated signals (false confirmation), separate optimization

---

## Exercises

**Exercise 1:** A stock's 20-day SMA is $75.00 and the 20-day standard deviation of closes is $2.80.
- (a) Compute the upper and lower Bollinger Bands
- (b) Today's close is $68.40. Compute the %B value
- (c) Is price inside the bands, above, or below? What signal type does this suggest?
- (d) What additional signal would you want to see before buying?

**Exercise 2:** Over the past 5 days, a stock's daily high, low, and previous close are:

| Day | High | Low | Prev Close |
|-----|------|-----|------------|
| 1 | $55 | $51 | $52 |
| 2 | $54 | $50 | $54 |
| 3 | $57 | $52 | $50 |
| 4 | $58 | $54 | $57 |
| 5 | $56 | $51 | $58 |

Compute the True Range for each of the 5 days and the 5-day SMA of True Range (a simplified ATR).

**Exercise 3:** Design a three-factor long entry signal combining any three indicators from M3b, M3c, and M3d. For each signal:
- (a) State the exact computation
- (b) Explain what independent information it provides
- (c) Explain why the combination is stronger than any single signal alone
- (d) Identify one regime where this combination would fail and explain why

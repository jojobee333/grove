# Lesson M6b: Computing Signals and Indicators in Python

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M6 | Weeks 14–15 | Lesson 2 of 3 | 100-Level
**Estimated Time:** 55 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Compute** daily returns, log returns, and cumulative returns using pandas
2. **Implement** Simple and Exponential Moving Averages using `.rolling()` and `.ewm()`
3. **Build** an RSI indicator from scratch in Python, step by step
4. **Compute** Bollinger Bands and ATR from OHLCV data
5. **Explain** why vectorized operations are preferred over loops in pandas

---

## 1. Returns and Cumulative Performance

### 1.1 Daily Returns

```python
import pandas as pd
import numpy as np
import yfinance as yf

# Download data
prices = yf.download('AAPL', start='2020-01-01', end='2024-01-01', progress=False)['Adj Close']

# Simple daily returns
daily_returns = prices.pct_change()

# Drop the first NaN (first day has no prior close)
daily_returns = daily_returns.dropna()

print(daily_returns.describe())
# count    1006.000000
# mean        0.001083
# std         0.018124
# min        -0.128647
# ...
```

### 1.2 Log Returns

```python
# Log returns: ln(P_t / P_{t-1})
log_returns = np.log(prices / prices.shift(1)).dropna()

# Compare for a typical day
print("Simple return:", daily_returns.mean().round(6))
print("Log return:   ", log_returns.mean().round(6))
# Very close for small daily moves
```

Log returns are additive across time:
```python
# Sum of daily log returns = cumulative log return
total_log_return = log_returns.sum()
total_simple_return = np.exp(total_log_return) - 1
print(f"Total return via log: {total_simple_return:.2%}")

# Verify directly
direct_total = prices.iloc[-1] / prices.iloc[0] - 1
print(f"Total return direct:  {direct_total:.2%}")
# Should be identical
```

### 1.3 Cumulative Returns and Equity Curve

```python
# Cumulative returns: (1 + r1)(1 + r2)...(1 + rt) - 1
cumulative = (1 + daily_returns).cumprod() - 1

# Equity curve (starting from $1)
equity_curve = (1 + daily_returns).cumprod()

print(f"Final cumulative return: {cumulative.iloc[-1]:.2%}")
```

---

## 2. Moving Averages

### 2.1 Simple Moving Average (SMA)

```python
# SMA — average of the last n periods
sma_20  = prices.rolling(window=20).mean()
sma_50  = prices.rolling(window=50).mean()
sma_200 = prices.rolling(window=200).mean()

# The first (n-1) values are NaN because there aren't enough prior periods
print(f"NaN count in SMA(20):  {sma_20.isna().sum()}")   # 19 NaN
print(f"NaN count in SMA(200): {sma_200.isna().sum()}")  # 199 NaN

# View side by side
comparison = pd.DataFrame({
    'Price':   prices,
    'SMA_20':  sma_20,
    'SMA_50':  sma_50,
    'SMA_200': sma_200
})
print(comparison.tail(5))
```

### 2.2 Exponential Moving Average (EMA)

```python
# EMA — weighted average giving more weight to recent prices
# span=n is roughly equivalent to an n-period SMA in terms of responsiveness
ema_12 = prices.ewm(span=12, adjust=False).mean()
ema_26 = prices.ewm(span=26, adjust=False).mean()

# Compare SMA vs EMA responsiveness
print("SMA(20) on recent prices:", sma_20.tail(5).values)
print("EMA(12) on recent prices:", ema_12.tail(5).values)
# EMA reacts faster to price changes
```

**Important parameter — `adjust=False`:** Uses the recursive EMA formula (the standard financial definition). `adjust=True` uses a weighted average that is mathematically equivalent for large samples but differs for short ones. Use `adjust=False` for standard financial indicators.

### 2.3 SMA Crossover Signal

```python
# Golden cross / death cross
# Signal = 1 (long) when SMA_50 > SMA_200; 0 (neutral) otherwise
sma_50  = prices.rolling(50).mean()
sma_200 = prices.rolling(200).mean()

signal_crossover = (sma_50 > sma_200).astype(int)

# Print: 1 = bullish (long), 0 = neutral
print(signal_crossover.tail(10))
```

---

## 3. MACD

```python
# MACD = EMA(12) - EMA(26)
ema_12 = prices.ewm(span=12, adjust=False).mean()
ema_26 = prices.ewm(span=26, adjust=False).mean()

macd_line   = ema_12 - ema_26
signal_line = macd_line.ewm(span=9, adjust=False).mean()
histogram   = macd_line - signal_line

# Long signal: MACD line crosses above signal line
macd_signal = (macd_line > signal_line).astype(int)

print(pd.DataFrame({
    'MACD':      macd_line,
    'Signal':    signal_line,
    'Histogram': histogram,
    'Position':  macd_signal
}).tail(5))
```

---

## 4. RSI from Scratch

RSI (Relative Strength Index) cannot be computed with a single rolling call — it requires computing average gains and average losses separately. Here is the complete step-by-step implementation.

### 4.1 Step 1: Daily Price Changes

```python
delta = prices.diff()
print(delta.tail(5))
# Positive = price went up that day
# Negative = price went down that day
```

### 4.2 Step 2: Separate Gains and Losses

```python
# Gains: positive daily changes; losses: negative changes (as positive values)
gains  = delta.clip(lower=0)           # Keeps only positive values, zeros out negatives
losses = (-delta).clip(lower=0)        # Converts negative values to positive, zeros positives

print("Sample gains:", gains.tail(5).values)
print("Sample losses:", losses.tail(5).values)
```

### 4.3 Step 3: Exponential Average of Gains and Losses

Standard RSI uses an exponential (Wilder's) smoothing with period $n = 14$:

```python
n = 14

# Wilder's smoothing is EMA with alpha = 1/n (span = 2n - 1 in pandas ewm)
avg_gain = gains.ewm(com=n-1, adjust=False).mean()
avg_loss = losses.ewm(com=n-1, adjust=False).mean()

# com=n-1 corresponds to alpha=1/n (Wilder's formula)
```

Note: `com=k` in pandas means alpha = 1/(1+k). For Wilder's RSI with period n, use `com=n-1` to get alpha = 1/n.

### 4.4 Step 4: Compute RS and RSI

```python
RS  = avg_gain / avg_loss
RSI = 100 - (100 / (1 + RS))

# Handle the edge case where avg_loss = 0 (all gains, no losses)
RSI = RSI.fillna(100)  # If no losses, RSI = 100

print(RSI.tail(10).round(2))
# Values will be between 0 and 100
# Typical range: 30 (oversold) to 70 (overbought)
```

### 4.5 RSI Trading Signal

```python
# Standard thresholds
RSI_OVERSOLD  = 30
RSI_OVERBOUGHT = 70

# Long when oversold (RSI crosses above 30), flat otherwise
signal_rsi = (RSI > RSI_OVERSOLD).astype(int)

# More nuanced: only enter on the cross
signal_rsi_cross = ((RSI > RSI_OVERSOLD) & (RSI.shift(1) <= RSI_OVERSOLD)).astype(int)
```

---

## 5. Bollinger Bands

```python
# Bollinger Bands: 20-day SMA ± 2 standard deviations
BB_PERIOD = 20
BB_STD    = 2

bb_mid  = prices.rolling(BB_PERIOD).mean()
bb_std  = prices.rolling(BB_PERIOD).std()
bb_upper = bb_mid + BB_STD * bb_std
bb_lower = bb_mid - BB_STD * bb_std

# Percent B: position of price within the bands
pct_b = (prices - bb_lower) / (bb_upper - bb_lower)
# pct_b > 1: price above upper band
# pct_b < 0: price below lower band
# pct_b = 0.5: price at middle band

# Bandwidth: width of bands relative to middle
bandwidth = (bb_upper - bb_lower) / bb_mid

# Mean reversion signal: buy when price touches lower band
signal_bb_long = (prices <= bb_lower).astype(int)

print(pd.DataFrame({
    'Price':     prices,
    'BB_Upper':  bb_upper,
    'BB_Mid':    bb_mid,
    'BB_Lower':  bb_lower,
    'Pct_B':     pct_b,
    'Signal':    signal_bb_long
}).tail(5))
```

---

## 6. Average True Range (ATR)

ATR requires OHLC data — not just Close prices. Download full OHLCV data:

```python
# Download OHLCV (not just Adj Close)
ohlcv = yf.download('AAPL', start='2020-01-01', end='2024-01-01', progress=False)

# True Range = max of three values:
# 1. High - Low (current day range)
# 2. |High - Close[t-1]| (gap up)
# 3. |Low  - Close[t-1]| (gap down)

high  = ohlcv['High']
low   = ohlcv['Low']
close = ohlcv['Close']  # Raw close is fine for ATR computation

prev_close = close.shift(1)

tr1 = high - low
tr2 = (high - prev_close).abs()
tr3 = (low  - prev_close).abs()

true_range = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
atr_14 = true_range.ewm(com=13, adjust=False).mean()  # Wilder's smoothing, period 14

print(f"Recent ATR values:")
print(atr_14.tail(5).round(2))
print(f"ATR as % of price:")
print((atr_14 / close.tail(5) * 100).tail(5).round(2))
```

### 6.1 Using ATR for Dynamic Stop-Loss

```python
# ATR-based stop: 2× ATR below the entry price
atr_multiplier = 2.0

entry_prices = close  # Simplified: assumes entry at today's close
stop_prices  = entry_prices - atr_multiplier * atr_14

print(pd.DataFrame({
    'Entry':  entry_prices,
    'ATR':    atr_14,
    'Stop':   stop_prices,
    'Risk%':  ((entry_prices - stop_prices) / entry_prices * 100)
}).tail(5).round(2))
```

---

## 7. Vectorized Operations vs. Loops

### 7.1 Why Loops Are Slow and Wrong

```python
# BAD: Python loop to compute SMA(20) — NEVER do this
sma_bad = []
for i in range(len(prices)):
    if i < 20:
        sma_bad.append(np.nan)
    else:
        sma_bad.append(prices.iloc[i-20:i].mean())

# For 1000 rows: ~10,000 operations
# For 100,000 rows (realistic backtesting universe): ~2,000,000 operations
# This is 100x–1000x slower than the vectorized equivalent
```

### 7.2 Vectorized Alternative

```python
# GOOD: vectorized SMA — single line, works on all rows simultaneously
sma_good = prices.rolling(20).mean()

# Timing comparison (rough):
# Loop: 450 ms for 5000 rows
# Vectorized: 0.8 ms for 5000 rows
# Speedup: ~560x
```

### 7.3 The Principle

pandas and NumPy operations work on entire arrays at once, using optimized C/Fortran code under the hood. The Python interpreter overhead is eliminated. For backtesting large universes (500 stocks × 10 years × multiple signals), vectorized code runs in seconds; loop-based code can take hours.

**Rule:** If you find yourself writing `for i in range(len(df)):`, stop and find the pandas/NumPy vectorized equivalent.

Common vectorized equivalents:

| Task | Loop approach (avoid) | Vectorized approach |
|------|-----------------------|---------------------|
| Daily returns | `for i in range(len(df)): ...` | `df.pct_change()` |
| Rolling average | `for i in range(len(df)): df[i-n:i].mean()` | `df.rolling(n).mean()` |
| Apply condition | `for i in range(len(df)): if condition: ...` | `(df > threshold).astype(int)` |
| Previous period | `df[i-1]` | `df.shift(1)` |
| Cumulative product | `for i in range(len(df)): ...` | `df.cumprod()` |

---

## Key Takeaways

- `prices.pct_change()` computes daily simple returns; `np.log(prices / prices.shift(1))` computes log returns
- `prices.rolling(n).mean()` computes SMA(n); `prices.ewm(span=n, adjust=False).mean()` computes EMA(n)
- RSI requires computing average gains and losses separately with Wilder's smoothing (`ewm(com=n-1)`)
- Bollinger Bands: `rolling_mean ± k * rolling_std` where k=2 is standard
- ATR requires the True Range (max of High-Low, |High-PrevClose|, |Low-PrevClose|); use `ewm(com=13)` for ATR(14)
- Vectorized pandas operations are 100–1000x faster than Python loops; always prefer `.rolling()`, `.ewm()`, `.shift()`, and boolean indexing

---

## Exercises

**Exercise 1:** Write complete Python code to compute the following for 5 years of SPY data, and print a summary table with the last 5 rows:
- SMA(20), SMA(50), and SMA(200)
- The SMA(50)/SMA(200) crossover signal (1 = above, 0 = below)
- MACD line, MACD signal line, and MACD histogram

**Exercise 2:** Implement RSI(14) from scratch (do not use any library that computes RSI for you). Verify your result by checking that:
- All values are between 0 and 100
- During a period of all-positive returns, RSI approaches 100
- During a period of all-negative returns, RSI approaches 0

**Exercise 3:** Download 3 years of daily OHLCV data for TSLA. Compute ATR(14) and generate an ATR-based stop-loss price series assuming:
- You entered the position at the Adj Close on each day
- Your stop is always 2× ATR below entry
Print the last 10 rows showing: Date, Close, ATR, Stop Price, and Stop as % of Close.

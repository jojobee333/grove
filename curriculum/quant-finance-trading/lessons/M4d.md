# Lesson M4d: Risk Management and Position Sizing

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M4 | Weeks 9–11 | Lesson 4 of 4 | 100-Level
**Estimated Time:** 50 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Explain** the asymmetry of losses and its implications for risk management
2. **Apply** multiple stop-loss types and select the appropriate type for a given strategy
3. **Calculate** position size using the risk-per-trade framework with different stop types
4. **Apply** the Kelly Criterion to a quantitative strategy with real backtest statistics
5. **Design** portfolio-level risk limits including maximum exposure and drawdown triggers

---

## 1. The Asymmetry of Losses

The most fundamental principle in risk management is not about maximizing return — it is about avoiding large losses.

**The mathematics of recovery:**

| Loss | Required gain to recover |
|------|--------------------------|
| −10% | +11.1% |
| −20% | +25.0% |
| −30% | +42.9% |
| −40% | +66.7% |
| −50% | +100.0% |
| −60% | +150.0% |
| −75% | +300.0% |

A 50% loss requires a 100% gain just to return to breakeven. This is not intuitive but follows directly from the mathematics of compound returns.

**Implication:** Preventing large losses is mathematically more valuable than chasing large gains. A strategy that never loses more than 15% in any year, but averages 12% annual return, will significantly outperform a strategy that averages 20% but occasionally loses 50% — both in absolute terms and in risk-adjusted terms.

---

## 2. Stop-Loss Orders: Types and Selection

A stop-loss is a pre-defined instruction to exit a position if price moves against you by a specified amount. The critical word is *pre-defined* — the stop must be set before the trade is entered, not after the price has already fallen.

### 2.1 Fixed Percentage Stop

**Rule:** Exit if price falls X% below entry.

$$\text{Stop Price} = \text{Entry} \times (1 - \text{stop\%})$$

**Example:** Entry at $100, stop at 5%: Stop = $100 × 0.95 = $95.

**Advantages:** Simple, easy to implement, consistent.
**Disadvantages:** Does not adapt to the volatility of the specific asset. A 5% stop is too tight for a volatile stock (normal volatility will trigger it repeatedly) and too wide for a very stable stock.

### 2.2 ATR-Based Stop

**Rule:** Exit if price falls (multiplier × ATR) below entry.

$$\text{Stop Price} = \text{Entry} - k \times ATR$$

Where $k$ is typically 1.5 to 3.0.

**Example:** Entry at $100, ATR = $4.20, $k = 2.0$: Stop = $100 − $8.40 = $91.60.

**Advantages:** Adapts to the specific asset's volatility. The probability of being stopped out by random noise is consistent across different assets.
**Disadvantages:** Requires computing ATR; stop width varies by asset.

This is the recommended stop type for most quantitative strategies.

### 2.3 Support/Resistance Stop

**Rule:** Place stop just below the most recent major support level (for long positions).

**Example:** Stock has strong support at $88. Entry at $95. Stop at $87 (just below support).

**Advantages:** Logically coherent — if support breaks, the technical thesis for the long position is invalidated.
**Disadvantages:** Support levels are somewhat subjective; hard to automate in a systematic strategy.

### 2.4 Trailing Stop

**Rule:** The stop price rises as the position profits, maintaining a fixed distance below the current price.

At entry: Stop = Entry − stop distance
As price rises: Stop = Current High − stop distance

**Example:** Entry at $100, trailing stop = $8.
- Price rises to $110: stop moves to $102 ($110 − $8)
- Price rises to $120: stop moves to $112 ($120 − $8)
- Price falls to $112: stop triggers — exit at $112

**Advantages:** Locks in profits automatically; allows maximum capture of strong trends.
**Disadvantages:** Normal pullbacks in a strong trend can trigger the trailing stop prematurely.

**When to use trailing stops:** Best for momentum strategies where capturing the full trend and then locking in gains is the primary objective.

---

## 3. Position Sizing: The Core Calculation

The risk-per-trade framework ties stop-loss distance directly to position size:

$$\text{Shares (or contracts)} = \frac{\text{Portfolio Value} \times \text{Risk\%}}{\text{Stop Distance per Share}}$$

Where:
$$\text{Stop Distance} = \text{Entry Price} - \text{Stop Price}$$

### 3.1 Worked Example: ATR Stop

Portfolio value: $50,000
Risk per trade: 1.5% = $750 ($50,000 × 0.015)
Stock entry price: $85.00
14-day ATR: $5.20
ATR multiplier: 2.0

Stop price: $85.00 − (2.0 × $5.20) = $85.00 − $10.40 = $74.60
Stop distance: $85.00 − $74.60 = $10.40

$$\text{Shares} = \frac{\$750}{\$10.40} = 72.1 \rightarrow 72 \text{ shares}$$

Total position value: 72 × $85 = $6,120 (12.2% of portfolio)
Maximum loss if stop is hit: 72 × $10.40 = $748.80 ≈ 1.5% of portfolio ✓

### 3.2 The Position Value Check

Always perform a secondary check: is the position value reasonable?

- Position > 20% of portfolio for a single stock: likely too concentrated; reconsider
- Position < 2% of portfolio: likely too small to move the needle; consider whether the trade is worth the transaction costs

If the ATR-based calculation gives a position greater than 15–20% of portfolio, override with a maximum position cap:
$$\text{Shares (capped)} = \min\left(\text{ATR-based shares}, \frac{0.15 \times \text{Portfolio Value}}{\text{Entry Price}}\right)$$

---

## 4. Applying the Kelly Criterion

We introduced Kelly in M2d as a theoretical maximum. Here we apply it to a real strategy using backtest statistics.

### 4.1 Kelly Inputs from Backtest

From a backtested strategy:
- Win rate: $p = 0.52$ (52 winning trades out of 100)
- Average win: $W = \$320$
- Average loss: $L = \$240$
- Net odds: $b = W/L = 320/240 = 1.333$

**Kelly fraction:**
$$f^* = p - \frac{1-p}{b} = 0.52 - \frac{0.48}{1.333} = 0.52 - 0.360 = 0.160 = 16.0\%$$

**Full Kelly says:** Risk 16% of portfolio per trade.

This is extremely aggressive for most traders. In practice:
- Half Kelly: 8% per trade
- Quarter Kelly: 4% per trade

For a beginner, use the lesser of (quarter Kelly) and (1.5% per trade as maximum): $\min(4\%, 1.5\%) = 1.5\%$.

### 4.2 What to Do When Kelly Exceeds 20%

A very high Kelly fraction signals that either:
1. The strategy has an exceptional edge (rare) — congratulations, but still use fractional Kelly
2. The backtest is overfitted — common; be suspicious and use conservative sizing until live track record develops

Rule: If Kelly > 20%, use 2.5–3% per trade until the strategy has at least 100 live trades confirming the backtest statistics.

---

## 5. Portfolio-Level Risk Management

Individual position sizing is necessary but not sufficient. Portfolio-level constraints prevent correlated positions from creating catastrophic losses.

### 5.1 Maximum Simultaneous Exposure

**Total portfolio heat:** Sum of all individual position risks.

If you have 10 positions each risking 1.5%: Total heat = 15%.

A maximum total heat of 10–20% is a common constraint. If you want to add a new position but heat is already at 18% (assuming 20% max), you cannot add more unless:
- You reduce an existing position to make room, OR
- You reduce the new position's size to keep total heat under 20%

### 5.2 Sector/Asset Class Concentration

Maximum allocation rules prevent catastrophic concentration:
- No more than 30% of portfolio in any single sector (all tech stocks, all energy stocks)
- No more than 50% in any single asset class
- These constraints apply independently of individual position sizing

**Why it matters:** During sector-specific crises (banking sector in 2008, energy sector in 2015–2016), all stocks in the sector fall together. Individual position stops may not prevent catastrophic portfolio-level losses if every position is in the same sector.

### 5.3 Drawdown-Based Circuit Breakers

A circuit breaker is a portfolio-level rule that forces trading to stop (or position sizes to shrink) when losses accumulate to a pre-defined threshold.

**Common structure:**
- If portfolio drawdown exceeds 10%: reduce all position sizes by 50%
- If portfolio drawdown exceeds 20%: stop trading entirely; reassess strategy
- Only resume full position sizes after portfolio recovers to within 5% of high-water mark

**Why circuit breakers are necessary:**
Without them, traders (even systematic ones) tend to increase position sizes after losses to "make it back faster" — exactly the wrong behavior. Circuit breakers enforce discipline in the worst moments.

### 5.4 Correlation-Adjusted Risk

If multiple open positions are highly correlated (same sector, same factor exposure), their individual risks must be aggregated with correlation adjustment.

**Simple approach:** Group positions by correlation cluster:
- All technology positions = one "meta-position"
- Total risk of the meta-position = 2% of portfolio regardless of how many individual positions
- This prevents running 5 tech positions each at 1% and having 5% exposure to tech crashes

---

## 6. A Complete Risk Management Overlay

**For any strategy, the risk management overlay includes:**

**Tier 1 — Individual position level:**
1. ATR-based stop-loss set at entry
2. Position size calculated from 1.5% risk and stop distance
3. Position cap: maximum 15% of portfolio in any single position
4. Trailing stop activated after +8% profit (locks in gains)

**Tier 2 — Portfolio level:**
1. Maximum portfolio heat: 18%
2. Maximum sector concentration: 25%
3. Maximum single asset class: 50%
4. Correlation check: no more than 3 highly correlated positions simultaneously

**Tier 3 — Strategy level:**
1. Circuit breaker at −10% portfolio drawdown: halve all position sizes
2. Circuit breaker at −20% drawdown: stop trading; contact review
3. Strategy retirement trigger: if out-of-sample Sharpe ratio drops below 0.2 for 3 consecutive months, retire and re-validate

---

## Key Takeaways

- The asymmetry of losses (−50% requires +100% to recover) makes loss prevention mathematically more important than gain maximization
- ATR-based stops are superior to fixed-percentage stops because they adapt to each asset's actual volatility
- Position size = (Portfolio × Risk%) / Stop Distance; the stop always determines position size, not the other way around
- Kelly Criterion sets the theoretical maximum; practitioners use quarter to half Kelly until live track record is established
- Portfolio-level constraints (max heat, sector concentration, correlation adjustments) prevent individual stops from being insufficient
- Circuit breakers (drawdown triggers that reduce or halt trading) enforce the discipline to preserve capital in adverse conditions

---

## Exercises

**Exercise 1:** Portfolio = $40,000, risk 1.5% per trade. Compute position sizes and maximum loss for each:
- (a) Entry $60, fixed stop at $55
- (b) Entry $120, ATR = $6.00, 2× ATR stop
- (c) Entry $35, support level at $30 → stop at $29.50
For each: compute shares bought, total position value, and verify the dollar risk.

**Exercise 2:** Your backtest shows: 60 winning trades (avg win $450), 40 losing trades (avg loss $300). 
- (a) Compute the win rate, profit factor, and Kelly fraction
- (b) What is your recommended position risk using quarter Kelly?
- (c) If your portfolio is $25,000, what is the dollar risk per trade at quarter Kelly?
- (d) If the ATR of your target stock is $4.50 and you use 2× ATR stop, how many shares does this sizing allow you to buy?

**Exercise 3:** You have 6 open positions, all in US technology stocks:
- AAPL: $5,000 position, 1.5% risk ($750)
- MSFT: $4,800 position, 1.5% risk ($720)
- NVDA: $5,200 position, 2.0% risk ($1,040)
- GOOGL: $4,500 position, 1.5% risk ($675)
- META: $5,100 position, 1.5% risk ($765)
- AMZN: $4,700 position, 1.5% risk ($705)

(a) Compute total portfolio heat.
(b) If your max heat is 12% and portfolio is $50,000, are you within your limit?
(c) All 6 stocks are in the technology sector. If your sector concentration limit is 30% and portfolio is $50,000, what is your current tech concentration? Are you within limits?
(d) What action would you take to bring the portfolio within all limits?

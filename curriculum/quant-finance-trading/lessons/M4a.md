# Lesson M4a: Strategy Archetypes and Market Regimes

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M4 | Weeks 9–11 | Lesson 1 of 4 | 100-Level
**Estimated Time:** 50 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Define** momentum and mean reversion as distinct strategy archetypes with different theoretical bases
2. **Describe** the empirical evidence for both momentum and mean reversion effects
3. **Identify** trending versus ranging market regimes using quantitative methods
4. **Explain** why no single archetype is universally superior
5. **Apply** regime detection to decide which archetype to deploy

---

## 1. The Two Fundamental Archetypes

All quantitative trading strategies — from simple moving average crossovers to sophisticated machine learning models — can ultimately be classified as either:

**Momentum (Trend-Following):** The bet that recent price trends will continue. Winners keep winning; losers keep losing. Buy what has recently gone up; sell short what has recently gone down.

**Mean Reversion:** The bet that extreme deviations from a "normal" price level will reverse. What goes up too fast comes back down; what has fallen too far will eventually recover.

These two archetypes represent fundamentally opposite predictions about the near-term behavior of prices. Yet both are empirically documented to work — in different market conditions.

Understanding *when* each archetype tends to succeed or fail is the central skill this module develops.

---

## 2. Momentum: Theory and Evidence

### 2.1 The Momentum Effect

**Definition:** Securities that have outperformed their peers over the past 3–12 months tend to continue outperforming over the next 1–3 months.

This is not a new observation. The momentum effect was formally documented by Narasimhan Jegadeesh and Sheridan Titman in 1993, in one of the most influential papers in empirical finance. They showed that portfolios of stocks that had the highest 12-month returns continued to outperform, while the worst-performing stocks continued to underperform, for the subsequent 3–12 months.

The effect has since been replicated:
- Across 40+ years of US data
- In international equity markets (Europe, Asia, emerging markets)
- In bonds, currencies, and commodities
- Using different formation and holding periods

AQR Capital Management's "Value and Momentum Everywhere" paper (Asness, Moskowitz, Pedersen, 2013) documented momentum in 8 markets and 4 asset classes simultaneously.

### 2.2 Why Does Momentum Exist?

Several complementary explanations:

**Investor underreaction:** When a company reports good news, analysts and investors don't immediately revise their valuations to reflect the full impact. They update slowly over weeks and months as the evidence accumulates. This creates a drift where prices gradually adjust upward long after the initial signal.

**Herding and trend chasing:** As a stock rises, more investors notice and buy. Trend-following investors and momentum funds amplify the trend. Institutions gradually build positions over multiple weeks or months (too large to buy all at once), creating sustained upward pressure.

**Anchoring bias:** Investors anchor to old price levels. When a stock breaks out to new highs, some investors initially resist, thinking "it's already gone up too much." As the price keeps rising, these skeptics gradually convert to buyers, extending the trend.

### 2.3 Momentum Failure Modes

Momentum is not risk-free:

**Crashes:** Momentum strategies can suffer catastrophic losses during "momentum crashes" — periods where the market reverses sharply and previously winning stocks fall the hardest. The 2009 recovery after the financial crisis saw massive momentum crashes as beaten-down stocks surged.

**Reversal after extreme runs:** Very long-running momentum eventually exhausts itself when all potential buyers have bought and the only remaining participants are sellers.

**Transaction costs:** High-turnover momentum strategies (monthly rebalancing) can have significant transaction costs that eat a substantial portion of gross returns.

---

## 3. Mean Reversion: Theory and Evidence

### 3.1 The Mean Reversion Effect

**Definition:** Securities that have deviated significantly from their historical average level tend to revert toward that average over time.

At the broadest level, this is a statement about equilibrium: prices cannot permanently diverge from fundamental value. If a stock becomes dramatically overvalued, buyers will stop buying and sellers will take profits; the price falls. If it becomes dramatically undervalued, buyers will recognize the value and the price rises.

**Evidence:**
- Long-horizon (3–5 year) stock returns show negative serial correlation — strong performance tends to be followed by weak performance and vice versa (DeBondt & Thaler, 1985)
- Short-horizon (daily/weekly) mean reversion exists for individual stocks: large single-day price drops often see partial recovery the following day
- Commodity prices exhibit strong mean reversion due to supply-response cycles: high oil prices lead producers to expand supply, eventually lowering prices

### 3.2 Why Does Mean Reversion Exist?

**Overreaction to news:** Investors overreact to earnings surprises and other news. A worse-than-expected earnings report causes excessive selling; over the following weeks, prices recover as investors realize the overreaction.

**Supply/demand equilibrium restoration:** In commodity markets, high prices trigger increased production. As new supply comes to market over months, prices fall back toward the cost of production.

**Statistical regression to the mean:** Any time series with a stable long-run average will exhibit mean reversion mathematically. The question for trading is whether the reversion is fast enough and predictable enough to trade profitably.

### 3.3 Mean Reversion Failure Modes

**Trending markets:** In a strong trend, "mean reversion" buys are simply buying into a sustained downtrend — catching a falling knife. The "mean" itself is moving.

**Fundamental change:** If the long-run average itself has shifted (a company's business model has deteriorated permanently, or a commodity has found a new structural supply/demand equilibrium), trading the reversion to the old mean will produce repeated losses.

**Slow reversion timing:** Some mean reversion processes take years to complete. A strategy designed for short-term reversion may run out of capital or patience before the reversion materializes.

---

## 4. Market Regimes: The Missing Context

Neither archetype works in all conditions. The key variable is the **market regime**: the current behavioral state of the market.

### 4.1 Trending vs. Ranging

**Trending regime:**
- Price makes a sustained series of higher highs and higher lows (uptrend) or lower highs and lower lows (downtrend)
- Momentum strategies perform well
- Mean reversion strategies generate repeated losing trades (selling too early or buying too early)

**Ranging (sideways) regime:**
- Price oscillates within a bounded range without clear directional movement
- Mean reversion strategies perform well
- Trend-following strategies generate whipsaw losses

**Volatile (chaotic) regime:**
- High volatility, frequent large moves in both directions
- Neither momentum nor mean reversion reliably works
- Capital preservation (reducing position sizes or sitting out) is often optimal

### 4.2 Quantitative Regime Detection

**Method 1: ADX (Average Directional Index)**

The ADX measures trend strength on a 0–100 scale:
- ADX > 25: trending market — favor momentum
- ADX 15–25: transition or weak trend
- ADX < 15: ranging market — favor mean reversion

ADX does not indicate direction (up or down), only trend *strength*.

**Method 2: Price-to-Moving Average Distance**

Compute the percentage distance between current price and a long-term SMA:
$$\text{Distance} = \frac{Close - SMA_{200}}{SMA_{200}}$$

- Large positive distance (> 10%): strong uptrend — momentum may be extended; watch for mean reversion opportunity
- Small distance (−5% to +5%): ranging; mean reversion may be appropriate
- Large negative distance (< −10%): strong downtrend — momentum (short) or don't trade

**Method 3: Historical Volatility Regime**

Compute the ratio of short-term to long-term volatility:
- If 20-day volatility >> 100-day volatility: volatile regime; reduce all positions
- If 20-day volatility ≈ 100-day volatility: stable regime; proceed normally

**Method 4: Hurst Exponent (Advanced)**

The Hurst exponent $H$ directly measures whether a time series is trending or mean-reverting:
- $H > 0.5$: trending (persistent) process
- $H = 0.5$: random walk (no predictability)
- $H < 0.5$: mean-reverting (anti-persistent) process

Computing the Hurst exponent is beyond the scope of this module but is worth understanding conceptually.

---

## 5. Combining Archetypes: Portfolio Diversification

Rather than trying to perfectly identify the current regime (difficult), many professional quantitative traders run both archetype strategies simultaneously in a portfolio.

**Why this works:**
- Momentum and mean reversion strategies are often negatively correlated (when one is performing well, the other is struggling)
- Combining them reduces portfolio volatility without reducing expected return — the diversification benefit from M2d
- Neither archetype has to be perfectly timed; the portfolio benefits from the combined Sharpe ratios

**Practical allocation:**
A simple allocation: 60% to momentum strategy, 40% to mean reversion strategy, rebalanced monthly.

This is not optimal but illustrates the principle. Sophisticated funds use optimization algorithms to determine the allocation that minimizes portfolio variance given the correlation structure.

---

## 6. A Framework for Strategy Selection

Before building any strategy, ask three questions:

**Question 1: What market regime are we in?**
- Assess ADX, price vs. SMA, recent volatility patterns
- If regime is clearly trending: momentum
- If clearly ranging: mean reversion
- If unclear: consider both or reduce position sizes

**Question 2: What is the time horizon?**
- Momentum works best over 1–12 month formation periods with 1–3 month holding periods
- Mean reversion works over shorter periods: hours to weeks (intraday to weekly data)
- Longer-term (multi-year) mean reversion exists but requires very patient capital

**Question 3: What is the asset class?**
- Equities: both momentum (cross-sectional) and mean reversion (single-stock) documented
- Commodities: strong mean reversion (supply cycles) and trend-following (macro)
- Currencies: trend-following dominant in major pairs
- Fixed income: trend-following works at the macro level

---

## Key Takeaways

- Momentum predicts trend continuation; mean reversion predicts return to average — opposite bets, both empirically valid
- Momentum evidence: Jegadeesh & Titman (1993), documented across 40+ years and multiple asset classes
- Mean reversion evidence: DeBondt & Thaler (1985), supply-cycle commodities, daily/weekly single-stock reversals
- Market regimes (trending vs. ranging) determine which archetype to deploy; no single strategy works in all regimes
- Regime detection tools: ADX, price vs. long-term SMA, volatility ratio
- Running both archetypes simultaneously in a portfolio exploits negative correlation between them for diversification
- Time horizon and asset class are as important as regime for archetype selection

---

## Exercises

**Exercise 1:** The S&P 500 is trading 18% above its 200-day SMA, and the ADX is at 42. A small-cap biotech stock is trading 3% below its 50-day SMA with an ADX of 11. For each asset, identify: (a) the current regime based on the metrics, (b) which strategy archetype is most appropriate, (c) which archetype would be most likely to fail and why.

**Exercise 2:** Describe a real-world economic mechanism that causes mean reversion in each of the following:
- (a) Oil prices after a supply shortage
- (b) A stock price after a short-term earnings overreaction
- (c) A currency pair after extreme interest rate divergence

**Exercise 3:** A fund runs two strategies simultaneously: Strategy A (momentum) and Strategy B (mean reversion). In a trending year, Strategy A returns +24% and Strategy B returns −4%. In a ranging year, Strategy A returns −8% and Strategy B returns +18%. If the fund allocates 50/50:
- (a) Compute the blended return in the trending year
- (b) Compute the blended return in the ranging year
- (c) Compare the worst single-year result of the blended portfolio vs. the worst single-year result of each strategy alone
- (d) What does this illustrate about multi-archetype portfolio construction?

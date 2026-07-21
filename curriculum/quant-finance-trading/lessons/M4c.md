# Lesson M4c: Mean Reversion and Statistical Arbitrage

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M4 | Weeks 9–11 | Lesson 3 of 4 | 100-Level
**Estimated Time:** 55 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Construct** a Z-score-based mean reversion strategy with complete entry and exit rules
2. **Explain** the concept of cointegration and why it is more appropriate than correlation for pairs trading
3. **Design** a pairs trading strategy for two cointegrated assets
4. **Identify** the risks specific to mean reversion strategies
5. **Calculate** the spread and Z-score for a pairs trade

---

## 1. Mean Reversion Mechanics

Mean reversion strategies bet that when a price (or price ratio) deviates significantly from its historical average, it will return toward that average. The two prerequisites for a viable mean reversion strategy:

1. **A measurable mean:** The asset must have a stable, identifiable historical average to revert to. This works for prices in trading ranges, price ratios between related assets, or spreads between cointegrated instruments.

2. **Sufficient speed of reversion:** The price must revert within a time frame that the strategy can profitably exploit. If reversion takes 3 years, a daily-frequency strategy will run out of capital or patience.

**Assets well-suited to mean reversion:**
- Individual stocks in established trading ranges (ranging regime from M4a)
- Pairs of companies in the same industry (their relative valuation should be stable)
- Commodity spot price vs. futures price (basis convergence)
- ETF price vs. its net asset value (arbitrage mechanism keeps them close)

---

## 2. The Z-Score Strategy

### 2.1 Complete Strategy Logic

**Step 1: Define the lookback window.** Typically 20–60 days. This window determines what "normal" means — prices within this window establish the mean and standard deviation.

**Step 2: Compute the rolling Z-score.**

$$Z_t = \frac{P_t - \mu_{t,n}}{\sigma_{t,n}}$$

Where $\mu_{t,n}$ and $\sigma_{t,n}$ are the mean and standard deviation of the last $n$ days' prices.

**Step 3: Define entry thresholds.**
- Buy when $Z < -2.0$ (price is 2 standard deviations below its recent average)
- Sell/short when $Z > +2.0$ (price is 2 standard deviations above its recent average)

**Step 4: Define exit thresholds.**
- Close long position when $Z > -0.5$ (price has reverted close to its mean)
- Close short position when $Z < +0.5$

**Step 5: Define the stop-loss.**
- Close long if $Z$ drops to −3.0 or below (the price is moving *further* from the mean, not reverting — something may be fundamentally wrong)
- Close short if $Z$ rises to +3.0 or above

### 2.2 Worked Example

A stock has been trading in a range. Over the past 20 days:
- Mean price: $100.00
- Standard deviation: $4.50

**Today's price: $90.75**

$$Z = \frac{90.75 - 100.00}{4.50} = \frac{-9.25}{4.50} = -2.056$$

Z < −2.0: **Buy signal fires.**

**Entry:** Next day's opening price.

Over the next 8 trading days, prices recover: $91, $93, $95, $97, $98, $99, $100, $101.

At $100, the rolling Z-score is approximately 0 (price is back at the 20-day mean).

Since Z > −0.5: **Exit signal fires.** Close the long position at next day's open.

**Profit:** Bought near $90.75, exited near $100 — approximately 10% gain.

### 2.3 Parameter Selection

**Lookback window:**
- Short window (10–20 days): more signals, faster reversion detection, but more noise
- Long window (40–60 days): fewer signals, more robust definition of "mean," but slower to adapt if the mean shifts

**Entry threshold (how many σ before entry):**
- Lower threshold (1.5σ): more frequent entries, lower quality signals, lower expected return per trade
- Higher threshold (2.5–3.0σ): rarer entries, more extreme conditions, higher expected return per trade but also higher risk of trending moves

**Exit threshold:**
- Exiting at Z = 0 (full mean reversion) vs. Z = −0.5 (partial reversion) is a trade-off between waiting for full profit vs. exiting before reversal

---

## 3. Pairs Trading: The Foundation

### 3.1 What Is Pairs Trading?

Pairs trading is a market-neutral strategy: simultaneously buy one asset and sell short a related asset when their prices diverge abnormally, then close both positions when prices converge.

**The logic:** If two companies are in the same industry, serve the same customers, and face the same macro conditions, their stock prices should move roughly together. When they temporarily diverge — one rises unusually fast while the other doesn't — the divergence will likely correct. We profit from the correction, regardless of which direction the overall market moves.

**Market neutrality:** Because we're simultaneously long one stock and short another, market-wide moves affect both positions roughly equally (if both have similar betas). We profit from the *relative* movement, not the absolute direction. This reduces correlation with overall market risk.

### 3.2 The Spread

For a pairs trade between Asset A and Asset B:

$$\text{Spread}_t = P_{A,t} - h \cdot P_{B,t}$$

Where $h$ is the **hedge ratio**: the number of shares of B per share of A that makes the spread stationary.

The simplest hedge ratio is the ratio of prices: $h = P_A / P_B$. More sophisticated methods (Ordinary Least Squares regression, the Engle-Granger test) estimate $h$ properly.

**Example:**
Coca-Cola (KO) and PepsiCo (PEP) are two beverage giants with similar business models. Their prices are often related.

If KO = $60 and PEP = $180, a simple dollar-neutral trade would short $60 worth of KO and buy $60 worth of PEP (or vice versa). But this ignores their historical price relationship.

A better approach: run a regression of KO prices on PEP prices. If the regression gives $h = 0.33$, then 1 share of KO is "worth" 0.33 shares of PEP in terms of their cointegrating relationship.

### 3.3 Cointegration vs. Correlation

This is a crucial distinction:

**Correlation** measures how similarly two price *returns* move day-to-day. Two stocks with correlation 0.90 tend to both go up and down together.

**Cointegration** means two *price series* are linked by a long-run equilibrium relationship. Their prices may diverge in the short run, but they cannot drift apart indefinitely — there is an economic force pulling them back together.

**Why correlation is insufficient for pairs trading:**
High correlation between two stocks means they tend to move in the same direction *now*. But correlation is not stable — it changes month to month. Two stocks can be correlated over 3 months and then diverge permanently as their business fundamentals change.

Cointegration is a stronger, more stable statistical property. If two stock prices are cointegrated, their spread (with the correct hedge ratio) is stationary — it reverts to a stable mean over time. This is exactly what a mean reversion strategy requires.

**How to test for cointegration:**
- **Augmented Dickey-Fuller (ADF) test** on the spread: if the spread is stationary (ADF test p-value < 0.05), the pair is cointegrated
- The `statsmodels` Python library implements this test with a few lines of code

---

## 4. Pairs Trade Implementation

### 4.1 Spread Z-Score Calculation

Once the spread is computed:

$$\text{Spread}_t = P_{A,t} - h \cdot P_{B,t}$$

Compute the rolling mean and standard deviation of the spread:
$$\mu_{spread,n} = \text{mean of last } n \text{ days' spread values}$$
$$\sigma_{spread,n} = \text{standard deviation of last } n \text{ days' spread values}$$

Z-score of the spread:
$$Z_t = \frac{\text{Spread}_t - \mu_{spread,n}}{\sigma_{spread,n}}$$

### 4.2 Entry and Exit Rules

**When spread Z-score < −2.0** (spread is abnormally low — A is cheap relative to B):
- Buy A, Short B
- The bet: spread will revert upward (A will rise relative to B)

**When spread Z-score > +2.0** (spread is abnormally high — A is expensive relative to B):
- Short A, Buy B
- The bet: spread will revert downward (B will rise relative to A, or A will fall)

**Exit when |Z| < 0.5** (spread has reverted to normal)

**Stop-loss when |Z| > 3.0** (spread is moving further away, not reverting — the relationship may have broken down)

### 4.3 Dollar Neutrality

A critical implementation detail: the trade must be dollar-neutral (roughly equal dollar amounts long and short) to achieve market neutrality.

If you buy 100 shares of A at $60 ($6,000 long), you should short approximately $6,000 worth of B.
If B trades at $120, short 50 shares of B ($6,000 short).

The dollar amounts should match the hedge ratio $h$: $\text{shares of B} = h \times \text{shares of A} \times (P_A / P_B)$

---

## 5. Worked Pairs Trade Example

**Pair:** Bank of America (BAC) and JPMorgan Chase (JPM) — two large US banks subject to the same macro interest rate environment.

**Setup:**
- Lookback: 30 days
- BAC price: $42.00, JPM price: $180.00
- Hedge ratio (from regression): $h = 0.22$ (BAC prices ≈ 0.22 × JPM prices historically)

**Spread today:**
$$\text{Spread} = 42.00 - 0.22 \times 180.00 = 42.00 - 39.60 = 2.40$$

**Historical spread statistics (last 30 days):**
- $\mu_{spread} = 1.50$
- $\sigma_{spread} = 0.35$

**Z-score:**
$$Z = \frac{2.40 - 1.50}{0.35} = \frac{0.90}{0.35} = 2.57$$

Z > +2.0: Spread is abnormally high — BAC is expensive relative to JPM.

**Trade:** Short BAC, Buy JPM (dollar-neutral)
- Short 238 shares BAC ($42 × 238 = $9,996)
- Buy 55 shares JPM ($180 × 55 = $9,900) — approximately dollar-neutral

**Exit:** When spread reverts toward $1.50 (Z falls below 0.5)

---

## 6. Failure Modes of Mean Reversion Strategies

### 6.1 Structural Breaks in the Relationship

The most dangerous risk: the mean itself shifts permanently. This is common in pairs trading when:
- One company in the pair has a major news event (acquisition, regulatory action, management scandal)
- The two companies' businesses diverge (one pivots to a new market)
- Macro conditions create a permanent difference in their relative valuations

**Mitigation:** Set a maximum holding period (e.g., 10 days). If the spread hasn't reverted within 10 days, exit regardless of Z-score. This prevents holding through a structural breakdown.

### 6.2 Trending Markets Disguised as Ranging

A stock that appears to be in a trading range may simply be in a slow downtrend. Every Z < −2.0 entry produces a small short-term bounce followed by continued decline. Repeated purchases into a dying stock will eventually cause severe loss.

**Mitigation:** Only trade mean reversion strategies on stocks that are above their 200-day SMA (or at minimum, are not in a clear downtrend). If the 200-day SMA is declining steeply, do not trade mean reversion on that stock.

### 6.3 Correlation Breakdown in Pairs

Two stocks that were cointegrated for 5 years may suddenly de-cointegrate. Classic example: United Airlines (UAL) and Delta Air Lines (DAL) are typically cointegrated. During the COVID-19 pandemic, both airline stocks crashed together — the pairs trade provided no benefit.

**Mitigation:** Re-run the ADF cointegration test every 3–6 months. If the pair fails the test, suspend trading and wait for cointegration to re-establish.

---

## Key Takeaways

- Mean reversion Z-score strategy: buy when Z < −2.0, sell/short when Z > +2.0, exit near Z = 0
- Lookback window (20–60 days) and entry threshold (1.5–2.5σ) are the primary parameters
- Pairs trading exploits temporary price divergence between cointegrated assets
- Cointegration (stable long-run equilibrium) is required for pairs trading; correlation alone is insufficient
- The spread = Price_A − h × Price_B; Z-score of the spread signals entry
- Maximum holding period constraint prevents catastrophic losses from structural relationship breakdowns
- Key failure modes: structural breaks, trending markets, correlation/cointegration breakdown

---

## Exercises

**Exercise 1:** Stock XYZ has been trading in a range. Over the past 20 days: mean price = $55.00, standard deviation = $3.20. Today's prices over the last 5 days were: $52, $50, $49, $48, $47.
- (a) Compute the Z-score for today's price ($47)
- (b) Should a mean reversion strategy trigger a buy? (Specify the threshold)
- (c) If you buy at $47 (round) and the exit target is Z = 0, what is your target exit price?
- (d) If your stop-loss is at Z = −3.0, what is your stop price?

**Exercise 2:** Two oil services companies, Company A and Company B, have daily closing prices for 5 days:

| Day | Company A | Company B |
|-----|-----------|-----------|
| 1 | $80 | $160 |
| 2 | $82 | $162 |
| 3 | $85 | $163 |
| 4 | $84 | $165 |
| 5 | $79 | $162 |

Using a simple hedge ratio $h = 0.50$:
- (a) Compute the spread for each of the 5 days
- (b) Compute the mean and standard deviation of the spread
- (c) Compute the Z-score for day 5
- (d) Does day 5 trigger a pairs trade? If so, which direction?

**Exercise 3:** You are running a pairs trade (Long A, Short B) when you see the following news: Company B's CEO just announced a strategic pivot that will double its target market. B's stock jumps 15% overnight while A is unchanged.
- (a) Using the spread Z-score framework, what has happened to the Z-score?
- (b) Should you add to your position (double down on the trade) or exit? Justify your answer.
- (c) What does this scenario illustrate about the limits of cointegration as a pairs trading foundation?

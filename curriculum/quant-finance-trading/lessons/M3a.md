# Lesson M3a: Foundations of Technical Analysis

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M3 | Weeks 6–8 | Lesson 1 of 4 | 100-Level
**Estimated Time:** 45 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **State** and explain the three foundational assumptions of technical analysis
2. **Describe** how candlestick charts encode OHLCV data
3. **Identify** support and resistance levels and explain their significance
4. **Explain** the efficient market hypothesis and its relationship to technical analysis
5. **Evaluate** the conditions under which technical analysis tends to work versus fail

---

## 1. What Is Technical Analysis?

Technical analysis is the study of historical price and volume data to forecast future price movements. It rests on the premise that market prices move in patterns shaped by the collective psychology of market participants, and that these patterns repeat because human behavior repeats.

Critically for quantitative traders: **technical analysis can be quantified.** Every technical indicator is a mathematical formula applied to price/volume data. This makes it directly compatible with systematic trading — the indicators become signals in our backtested strategies.

Technical analysis is distinct from fundamental analysis in a key way: fundamentalists ask "what is this asset worth?" while technical analysts ask "what will the price do next?" Technical analysts don't care whether a stock is "cheap" or "expensive" in absolute terms — they care only about the price trend and the probability that it continues.

---

## 2. The Three Core Assumptions

Every technique in technical analysis ultimately rests on three foundational assumptions:

### Assumption 1: Markets Discount Everything

All publicly available information — earnings reports, management changes, economic data, analyst upgrades, geopolitical events — is already fully reflected in the current market price.

**Implication:** There is no need to analyze financial statements or news because the price already incorporates all of that. If a company just reported excellent earnings, the stock price already moved to reflect that news (possibly before the announcement, as smart money anticipated it). The price is always "right" in the sense that it represents the aggregated beliefs of all market participants.

This assumption is borrowed from efficient market theory, which makes it philosophically ironic: technical analysts accept the premise that prices are informationally efficient, then proceed to argue that prices still have predictable patterns. The resolution is that the patterns arise not from information asymmetry but from *behavioral* regularities.

### Assumption 2: Prices Move in Trends

Price movements are not random walks. Once a trend is established — whether upward, downward, or sideways — it tends to persist longer than chance would predict.

**Why does this happen?** Several mechanisms:
- **Momentum from information flow:** News about a company doesn't arrive all at once. Analysts gradually revise earnings estimates, institutional investors gradually build positions — the adjustment process takes time, creating a price trend.
- **Positive feedback from trend-followers:** When traders observe an uptrend, they buy — which pushes the price higher — which attracts more trend-followers. This self-reinforcing mechanism extends trends beyond what fundamentals alone would justify.
- **Institutional position building:** A large fund wanting to buy $500 million of a stock cannot do it in a single day — it would move the market. They drip-feed their order over days or weeks, creating a sustained upward pressure.

**Implication for trading:** If prices trend, momentum strategies (buy what's going up; sell what's going down) should work. And empirically, momentum is one of the most robust and widely documented anomalies in financial markets.

### Assumption 3: History Tends to Repeat

Human psychology is relatively consistent across time. Fear and greed are not new inventions — they drove market behavior in the 1700s just as they do today. Because the same psychological forces create the same patterns, historical price patterns tend to recur.

**Practical implication:** A chart pattern (head and shoulders, double top, ascending triangle) that led to a price reversal in 2005 may lead to the same outcome in 2025 because the psychology of the participants creating the pattern is the same. Technical analysts study patterns not as magic but as evidence about the current psychological state of the market.

---

## 3. Reading Price Charts: OHLCV Data

Every piece of price data that technical analysis operates on comes from the OHLCV format:

| Field | Meaning |
|-------|---------|
| **O** | Open — price at the start of the trading period |
| **H** | High — highest price reached during the period |
| **L** | Low — lowest price reached during the period |
| **C** | Close — price at the end of the trading period |
| **V** | Volume — number of shares/contracts traded during the period |

### Candlestick Charts

Candlestick charts display OHLCV data visually. Each time period (day, hour, week) is represented by a "candlestick":

```
   |      ← Upper shadow (wick): from Close to High
 [   ]    ← Body: between Open and Close
   |      ← Lower shadow (wick): from Open to Low
```

**Bullish candle** (Close > Open): The body is typically colored green or white. Price rose during this period.

**Bearish candle** (Close < Open): The body is typically colored red or black. Price fell during this period.

**Candle anatomy interpretation:**
- A **long body** indicates strong directional conviction — buyers (or sellers) dominated the period
- A **small body with long wicks** (doji) indicates indecision — buyers and sellers were roughly balanced
- A **long lower wick** with small upper wick indicates strong buying pressure: price fell sharply intraday but buyers pushed it back up (hammer)
- A **long upper wick** with small lower wick indicates failed breakout: price rose but sellers took control (shooting star)

### Using OHLCV in Quantitative Strategies

Most quantitative strategies use only the **Close** price for signal calculation, since:
- It represents the final agreed price after a full day of trading
- It is the price at which you would execute a trade in most backtests (next-day open more precisely)
- It is available for free through data providers like yfinance

Volume data adds a confirmation layer. A price move on high volume indicates more conviction than the same move on low volume — more participants are agreeing with the direction.

---

## 4. Support and Resistance

Two of the most important concepts in technical analysis are support and resistance levels. These are price zones where price has historically tended to stop, reverse, or consolidate.

### 4.1 Support Levels

A **support level** is a price zone where downward price movement has historically been arrested and reversed upward. It represents a price at which buyers reliably step in to purchase because they consider the asset undervalued at that level.

**Why does support exist?**
- Many investors who missed an earlier price level are "waiting to buy at that price again"
- Stop-loss orders from short sellers are often clustered at round numbers or prior lows
- Institutional buyers have modeled "fair value" at approximately that level

**Example:** If a stock repeatedly bounces from $50 over the past year, $50 is a support level. Traders will buy near $50 expecting another bounce.

### 4.2 Resistance Levels

A **resistance level** is a price zone where upward price movement has historically been stopped and reversed downward. It represents a price at which sellers reliably step in because they consider the asset overvalued.

**Why does resistance exist?**
- Investors who bought at a prior high and are "underwater" will sell at breakeven to exit without loss
- Technical traders recognize the level and sell in anticipation of a reversal
- Institutional sellers execute their distribution programs at predefined price targets

### 4.3 Role Reversal

One of the most important observations in technical analysis: **when a support level is decisively broken, it typically becomes resistance, and vice versa.** If a stock breaks below $50 support after several bounces, the level "flips" — traders who bought at $50 now want to exit at breakeven ($50), turning it into resistance.

### 4.4 Quantifying Support and Resistance

For a systematic approach, support and resistance can be quantified as:
- **N-period highs and lows:** The highest high and lowest low over the past N days as dynamic support/resistance
- **Pivot points:** Calculated from prior-day OHLC as a standard set of support/resistance levels
- **Percentage from 52-week high/low:** A stock trading within 5% of its 52-week high is near resistance; near its 52-week low it is near support

---

## 5. The Efficient Market Hypothesis (EMH) and Technical Analysis

The **Efficient Market Hypothesis**, developed by Eugene Fama (1970), holds that current prices fully reflect all available information. In its strong form, no type of analysis (fundamental or technical) should consistently beat the market.

This creates an apparent paradox: if markets are efficient, how can technical analysis work?

### 5.1 Three Forms of Market Efficiency

| Form | What Is Incorporated | Implication |
|------|----------------------|-------------|
| **Weak form** | All historical price data | Technical analysis cannot produce consistent alpha |
| **Semi-strong form** | All public information | Fundamental analysis also cannot produce consistent alpha |
| **Strong form** | All information (including insider information) | Nothing can beat the market consistently |

Most academic and empirical evidence supports weak-to-semi-strong efficiency for large, heavily-traded markets. This would suggest technical analysis cannot work.

### 5.2 The Resolution: Behavioral Market Anomalies

Yet technical patterns demonstrably persist in the data. The resolution offered by behavioral finance:

Markets are not fully efficient because participants are not fully rational. When enough participants exhibit the same behavioral biases (momentum chasing, anchoring to round numbers, overreaction to news), these biases create predictable patterns. As long as human psychology remains consistent, some of these patterns will persist.

This does not contradict weak-form efficiency in the strict sense — it challenges the rationality assumption that underlies it.

**Empirical evidence for technical analysis working:**
- Momentum effect: documented across 40+ years and markets (Jegadeesh & Titman, 1993; Asness et al., 2013)
- 52-week high proximity effect: stocks near their 52-week high outperform (George & Hwang, 2004)
- Moving average strategies: outperform buy-and-hold in some market conditions (Faber, 2007)

**Empirical evidence against:**
- Many technical patterns (head and shoulders, cup-and-handle) have not survived rigorous statistical testing
- The more popular a pattern becomes, the less it tends to work (because everyone trades it simultaneously, the edge is arbitraged away)

### 5.3 The Self-Fulfilling Prophecy Problem (and Opportunity)

Here is the most interesting aspect of technical analysis: **a pattern can "work" simply because enough traders believe it will work**.

If millions of traders watch the 50-day moving average and buy when price crosses above it, that collective buying creates the very upward price movement they were predicting. The pattern works not because of genuine predictive power but because of widespread belief in it.

For a quantitative trader, this is not a problem — it's a feature. We don't need to know *why* a pattern works; we need to know *if* it has worked consistently in the data. If enough traders follow a signal that it becomes self-fulfilling, the signal works. The risk is that the self-fulfilling prophecy breaks down when the crowd stops believing in it.

---

## 6. Where Technical Analysis Works and Where It Fails

Technical analysis is not a universal tool. Understanding its scope of applicability prevents costly misapplication:

### Works Well When:
- **Trend persistence:** Trending markets (bull markets, sustained sector rotations) where momentum indicators shine
- **Range-bound markets:** Where mean reversion and support/resistance strategies are effective
- **Liquid, heavily-traded assets:** Where price discovery is efficient and patterns are clean
- **Shorter time horizons:** Daily to weekly charts where price action reflects current market psychology

### Works Poorly When:
- **Structural breaks:** A regulatory change, technological disruption, or major macro event can permanently alter the price behavior of an asset
- **Illiquid markets:** Low-volume assets can be easily manipulated; technical patterns are unreliable
- **Very long time horizons:** Over years and decades, fundamental value increasingly dominates behavioral price action
- **After a pattern becomes overcrowded:** When everyone knows about and trades the same pattern, it stops working

---

## Key Takeaways

- Technical analysis rests on three assumptions: markets discount everything, prices trend, and history repeats
- OHLCV data (Open, High, Low, Close, Volume) is the raw material for all technical indicators
- Candlestick bodies show the direction of price movement in a period; wicks show the range and intraday rejection
- Support is a price level where buyers historically step in; resistance is where sellers step in; they flip roles when broken
- The EMH predicts technical analysis shouldn't work; behavioral market anomalies explain why some patterns persist
- Technical patterns can be self-fulfilling: if enough traders follow them, the collective action creates the predicted outcome
- Technical analysis works best in trending or range-bound liquid markets; fails in structural breaks and illiquid assets

---

## Exercises

**Exercise 1:** Explain the "markets discount everything" assumption using a specific example: an analyst who studies a company's earnings report and concludes the earnings were excellent but the stock price didn't move on the announcement. What does technical analysis say about why the stock didn't move, and what does this imply about whether the analyst's research should have been traded before the announcement?

**Exercise 2:** Draw or describe (in words) what each of these candlestick patterns tells you about the psychology of buyers and sellers during that trading period:
- (a) A very small body with equal upper and lower wicks (doji)
- (b) A large bullish body with almost no wicks
- (c) A small body near the top with a very long lower wick (hammer)

**Exercise 3:** A stock has repeatedly bounced between $42 (support) and $56 (resistance) over the past 6 months. Today, the stock closes at $55.80 — very close to resistance. Using the concepts in this lesson, describe three different types of traders who might place orders tomorrow morning, what orders they would place, and what effect their aggregate action might have on the price.

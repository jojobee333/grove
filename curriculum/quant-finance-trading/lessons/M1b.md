# Lesson M1b: Three Approaches to Trading

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M1 | Weeks 1–2 | Lesson 2 of 3 | 100-Level
**Estimated Time:** 45 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Define** a trading "edge" and explain why every consistent strategy requires one
2. **Compare** fundamental, discretionary, and quantitative approaches to trading along five dimensions
3. **Identify** the cognitive biases that systematic trading is designed to eliminate
4. **Explain** why quantitative approaches are particularly suited to certain types of market opportunities
5. **Describe** the conditions under which each approach tends to outperform the others

---

## 1. The Concept of an Edge

Every trader, investor, or analyst is implicitly making the same claim: "My assessment of this security's future price is more accurate than the current market price." This is a strong claim. In an efficient market, the current price already incorporates all publicly available information. So where does the advantage come from?

In trading and investment, this advantage is called an **edge**: a systematic reason why a trading strategy should generate above-market returns over time.

An edge can come from several sources:
- **Informational edge:** Access to data or analysis others don't have (rare for retail traders; common at institutional firms)
- **Analytical edge:** Processing available information better than the market does (the primary edge for most quants)
- **Behavioral edge:** Exploiting the consistent psychological biases of other market participants (the classic source of statistical anomalies)
- **Execution edge:** Executing trades faster, cheaper, or more precisely than competitors (the domain of HFT)

Without a genuine edge, a trading strategy will underperform after transaction costs — essentially transferring money from the trader to the market makers who facilitate the trades. Understanding *what your edge is* before deploying capital is a prerequisite for quantitative trading.

---

## 2. Fundamental Analysis

Fundamental analysis is the practice of determining a security's **intrinsic value** by analyzing the underlying business or asset — then buying when the market price is below that value and selling when it's above.

### 2.1 How It Works

For equities, a fundamental analyst examines:
- **Financial statements:** Income statement (revenue, expenses, profit), balance sheet (assets, liabilities, equity), cash flow statement
- **Competitive position:** Does the company have durable advantages (brand, network effects, cost advantages) that protect margins?
- **Management quality:** Do leaders have strong track records? Is capital allocation sound?
- **Industry dynamics:** Is the industry growing or shrinking? What is the competitive intensity?
- **Macroeconomic context:** How do interest rates, inflation, and economic growth affect this business?

From this analysis, the analyst constructs a **valuation model** — most commonly a Discounted Cash Flow (DCF) model — to estimate what the company is actually worth. If the estimated intrinsic value is $150 per share and the stock is trading at $90, it represents a margin of safety and a buying opportunity.

### 2.2 Strengths

- **Grounded in economic reality:** Prices ultimately converge toward intrinsic value over long time horizons
- **Durable edges:** A deep understanding of a specific industry is hard to replicate and can provide a genuine informational/analytical edge
- **Works well in inefficient areas:** Small-cap stocks and special situations (spinoffs, bankruptcies, mergers) are often under-researched and can offer genuine mispricings
- **Long time horizons reduce transaction costs:** Fewer trades means lower total friction

### 2.3 Weaknesses

- **Labor-intensive and difficult to scale:** Thoroughly analyzing one company takes days to weeks. A fundamental analyst can cover perhaps 20–30 companies deeply at most. A quant system can screen thousands of securities simultaneously.
- **Time horizon uncertainty:** Even if intrinsic value is correctly estimated, the market may take years to recognize it. Holding a fundamentally sound position through a 40% paper loss requires exceptional conviction.
- **Susceptible to narrative bias:** Analysts who spend weeks immersed in a company's story can fall in love with it and ignore disconfirming evidence.
- **Non-systematic:** If the same analyst analyzes the same company twice under different emotional conditions, they may reach different conclusions.

---

## 3. Discretionary Trading

A discretionary trader makes real-time decisions based on personal judgment — reading charts, monitoring news, feeling the "rhythm" of the market, and acting when something looks right. There are no explicit rules; every trade is a fresh decision.

### 3.1 How It Works

Experienced discretionary traders typically integrate multiple information streams simultaneously:
- **Price action:** What is the chart telling me right now? Is the price making higher highs and higher lows (uptrend)? Is there a key support level nearby?
- **Market context:** What is the macro environment? Is the broader market risk-on or risk-off? What have earnings reports looked like this quarter?
- **News and catalysts:** Is there an upcoming event (earnings, Fed meeting, economic report) that could move this security?
- **Order flow and tape reading:** Are large orders accumulating on the buy side (institutional buying) or is selling pressure increasing?

The best discretionary traders have pattern-recognition skills that are genuinely impressive. They have seen thousands of market situations and can quickly categorize "this looks like a distribution top" or "this looks like a climactic selling event."

### 3.2 Strengths

- **Can incorporate qualitative information:** A discretionary trader can respond to a surprising CEO departure or a sudden geopolitical event in ways that a pre-programmed model cannot
- **Flexibility:** Market regimes change. A discretionary trader can quickly recognize when a previously reliable setup is no longer working and stop trading it
- **Nuance in execution:** An experienced trader can read order flow and time entries more precisely than mechanical rules

### 3.3 Weaknesses — The Cognitive Bias Problem

Here is where discretionary trading faces its most fundamental challenge: **the human brain is not a reliable trading machine.**

Decades of behavioral finance research (Kahneman, Tversky, Thaler) has documented systematic, predictable ways that human judgment deviates from rationality under uncertainty:

**Loss aversion (Kahneman & Tversky, 1979):** The pain of losing $100 is approximately twice as powerful psychologically as the pleasure of gaining $100. This causes traders to hold losing positions too long (hoping for recovery) and cut winning positions too early (locking in gains before they reverse).

**Overconfidence bias:** The vast majority of traders believe they are above-average performers. By definition, most of them are wrong. Overconfidence leads to under-estimation of risk and over-sizing of positions.

**Confirmation bias:** Once a trader has taken a position, they unconsciously seek out information that confirms their view and discount information that contradicts it. This impairs the ability to recognize when a trade thesis has been invalidated.

**Recency bias:** Recent events are weighted too heavily relative to historical base rates. After a market crash, traders become overly fearful; after a long bull run, they become overly confident.

**Availability heuristic:** Events that are vivid, recent, or emotionally salient are judged as more probable than their actual frequency. A trader who experienced a flash crash last year may over-estimate the probability of another one.

**Sunk cost fallacy:** "I'm already down 20% in this position, so I can't sell now." The purchase price is irrelevant to what the position will do in the future. But human psychology treats it as relevant.

These biases are not character flaws — they are built into human cognition. The problem for discretionary trading is that they operate unconsciously and consistently, producing systematic errors in judgment.

---

## 4. Quantitative (Systematic) Trading

Quantitative trading replaces human judgment with explicit, mathematical rules. A quantitative trader does not ask "does this trade feel right?" — they ask "does my model generate a signal for this trade?" Emotions are structurally removed from the decision-making process.

### 4.1 How It Works

The quantitative process has five stages:

1. **Hypothesis formation:** Identify a potential market anomaly or inefficiency. "Stocks that have risen over the past 12 months tend to continue rising over the next month" (momentum hypothesis).

2. **Signal definition:** Translate the hypothesis into a precise, computable rule. "Buy stocks in the top decile of 12-month total returns, hold for 1 month, then rebalance."

3. **Historical validation (backtesting):** Test the rule on historical data to see if it would have been profitable in the past. Measure risk-adjusted performance (Sharpe ratio, max drawdown) and check for robustness across different time periods and market conditions.

4. **Risk management:** Define position sizing, stop-losses, portfolio constraints, and maximum drawdowns before deploying.

5. **Live execution and monitoring:** Implement the strategy with real capital. Monitor for performance degradation (signal decay) — if the strategy stops working, a decision process for modification or retirement must be pre-defined.

### 4.2 Strengths

**Systematic removal of bias:** The same rule applied to the same data will always produce the same signal. The system never second-guesses itself due to fear or greed.

**Scalability:** A human analyst can evaluate perhaps 30 securities per day with deep attention. A quantitative system can evaluate 3,000 — screening for the same patterns simultaneously across the entire market.

**Reproducibility:** A quantitative strategy is fully documented. Another person running the same code on the same data will get the exact same result. This is impossible with discretionary trading.

**Speed of execution:** Quantitative systems can react to market data in milliseconds. While this matters less for daily-frequency strategies, it is essential for intraday and high-frequency approaches.

**Historical measurability:** Before deploying real capital, you can estimate how the strategy would have performed over the past 10–20 years. This provides evidence (though not certainty) about expected performance.

### 4.3 Weaknesses

**Only quantifies the quantifiable:** Market-moving events that don't appear in historical price/volume data — a surprise product launch, a regulatory change, a pandemic — cannot be captured by most quantitative models.

**Regime sensitivity:** A model trained on bull market data may fail badly in a bear market or a liquidity crisis. Market regimes change, and historical patterns may not persist into the future.

**Requires technical skills:** Building and testing a quantitative strategy requires programming (typically Python), statistics, and data analysis skills — a higher barrier to entry than opening a chart.

**Risk of over-fitting:** It is always possible to construct a rule that would have worked perfectly in the past by accident. Without careful validation methodology, a backtested strategy may simply be a curve-fitted artifact with no genuine predictive power.

---

## 5. The Three Approaches Compared

| Dimension | Fundamental | Discretionary | Quantitative |
|-----------|-------------|---------------|--------------|
| **Decision basis** | Intrinsic value analysis | Pattern recognition + judgment | Mathematical rules |
| **Scalability** | Low (deep but narrow) | Low-medium | High (broad and fast) |
| **Emotion control** | Moderate | Weak (biases operate) | Strong (rules remove discretion) |
| **Time horizon** | Long (months–years) | Short–medium (days–weeks) | Flexible (seconds–months) |
| **Data required** | Financial statements, qualitative | Price/volume, news | Price/volume, alternative data |
| **Backtestable?** | Partially | No | Yes |
| **Typical practitioner** | Value investors, analysts | Active retail traders | Hedge funds, prop desks |

### Which Approach Is "Best"?

There is no universally superior approach. The right answer depends on:
- **Your skills:** Strong programming skills favor quant. Deep industry knowledge favors fundamental.
- **Your temperament:** Can you sit on an underwater position for two years (fundamental) or do you need systematic rules to prevent emotional decisions (quant)?
- **Your time availability:** Quant strategies can be automated; fundamental analysis requires continuous active research.
- **Market access:** Retail traders without institutional research resources tend to do better with systematic approaches that don't require proprietary data advantages.

For this course, we focus entirely on the quantitative approach — but a well-rounded market participant understands all three.

---

## 6. The Cognitive Science Foundation of Quantitative Trading

The behavioral finance research that motivates quantitative trading is not just abstract theory. Key empirical findings:

**The disposition effect (Shefrin & Statman, 1985):** Investors systematically sell winners too early and hold losers too long — the exact opposite of optimal behavior. This is directly caused by loss aversion. Quantitative strategies with pre-defined exit rules eliminate this.

**Overreaction and momentum (DeBondt & Thaler, 1985; Jegadeesh & Titman, 1993):** Markets overreact to negative news (creating too much pessimism) and underreact to persistent positive trends (not buying momentum quickly enough). These systematic errors create exploitable patterns.

**Herding (Bikhchandani et al., 1992):** Market participants cluster together in positions, amplifying trends beyond what fundamentals justify and then reversing violently when sentiment shifts. Quantitative strategies can detect and trade these clustering effects.

The implication: the aggregate behavior of millions of human traders who are subject to behavioral biases creates systematic, measurable patterns in price data. A quantitative strategy that correctly identifies and trades these patterns is genuinely exploiting a behavioral edge.

---

## Key Takeaways

- Every profitable strategy requires an edge — a systematic reason to expect above-market returns
- Fundamental analysis evaluates intrinsic value: powerful for long-term investors with deep sector knowledge, but hard to scale
- Discretionary trading is flexible but structurally exposed to cognitive biases that create systematic errors
- Quantitative trading eliminates emotional bias through pre-defined rules, scales across thousands of securities, and produces fully measurable, reproducible results
- The weaknesses of quantitative trading are overfitting, regime sensitivity, and the inability to model non-quantifiable events
- Behavioral finance research provides the theoretical foundation for many quantitative strategies: systematic biases in human behavior create systematic patterns in price data

---

## Exercises

**Exercise 1:** List five cognitive biases described in this lesson. For each, write one specific example of how a day trader might be affected by that bias during an actual trade. Then describe what rule-based constraint a quantitative system would use to prevent that error.

**Exercise 2:** A fundamental analyst spends three weeks building a detailed financial model for a pharmaceutical company. She concludes the stock is worth $80 per share; it currently trades at $55. She buys a large position. Over the next six months, the stock falls to $40 as the market continues to ignore the thesis. Identify which cognitive biases she is most at risk of experiencing as she holds the position, and explain why systematic trading would handle this situation differently.

**Exercise 3:** Consider the following strategy: "Buy a stock when it appears in the financial news and the headline contains the word 'innovative'; sell after 30 days." Is this a fundamental, discretionary, or quantitative strategy? Justify your answer. What would you need to change about it to make it fully quantitative?

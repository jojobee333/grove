# Narrative — quant-finance-trading

## Chapter 1: The Systematic Trader's Mindset

Financial markets have always rewarded insight, but insight in traditional investing means reading a balance sheet, knowing a CEO, or sensing a market shift before others do. Quantitative trading is built on a different premise: that mathematical patterns in price and volume data repeat predictably enough to be exploited systematically.

The key word is *systematically*. A quantitative trader does not look at a chart and feel a hunch. They encode a hypothesis — "if the 50-day moving average crosses above the 200-day, the stock tends to rise over the next 30 days" — into a rule, test that rule against decades of historical data, measure its performance with precision, and only then deploy capital. The entire workflow, from signal generation to trade execution, is governed by explicit rules with no exceptions.

This is why quant trading eliminates emotional bias. The computer does not panic. It does not get greedy. It does not override the stop-loss because "I'm sure it'll come back." The rules execute identically on day one and day one thousand. This systematic discipline is the core value proposition — not necessarily superior knowledge about markets, but superior consistency in applying whatever knowledge the model captures (C1).

## Chapter 2: The Language of Quantitative Finance

Before a trader can build a strategy, they need a vocabulary. Quantitative finance speaks in statistics: returns (how much did the price change?), volatility (how much do returns vary?), correlation (how do two assets move together?), and probability (what is the expected distribution of outcomes?).

The Sharpe ratio crystallizes this vocabulary into a single, actionable concept: return per unit of risk. Developed by Nobel laureate William Sharpe, it answers the question "Was this strategy's performance worth the risk taken?" by dividing the excess return (above the risk-free rate) by the standard deviation of returns (C2). A strategy returning 20% annually with Sharpe 0.5 is less attractive than one returning 12% with Sharpe 1.8 — because the second one achieves those returns with far less volatility.

These mathematical concepts extend to every asset class. Stocks, ETFs, futures, forex, and options — all can be analyzed with the same statistical toolkit (C3). The specific instruments differ in liquidity, leverage, trading hours, and complexity, but the underlying quantitative methods are portable across all of them.

## Chapter 3: Reading the Market Through Indicators

Technical analysis is the bridge between raw price data and tradeable signals. Its core premise — that price movements follow patterns that tend to repeat, and that past trading activity contains information about future price behavior — has been contested by academic finance for decades. The Efficient Market Hypothesis says it shouldn't work. The empirical record says it does, at least some of the time.

The resolution may be that technical indicators don't reveal hidden market truths — they coordinate trader behavior. When millions of traders watch the same 200-day moving average and place stop-losses just below it, the indicator becomes self-fulfilling: the price does fall when it hits that level, because everyone's sell orders are clustered there. Whether this is a "real" signal or a coordination effect matters less to a practitioner than whether it's tradeable.

The practical toolkit of technical indicators spans several categories (C4): trend-following indicators (moving averages, MACD), momentum oscillators (RSI, stochastic), volatility bands (Bollinger Bands), and volume-based signals. Each indicator answers a slightly different question about the market's current condition. A moving average asks "What direction is the trend?" RSI asks "Is the asset overbought or oversold?" Bollinger Bands ask "How far from normal is the current price?"

## Chapter 4: Strategy Archetypes — Momentum and Mean Reversion

The vast catalog of quantitative trading strategies reduces to two fundamental bets about how prices behave:

**Momentum** bets that prices in motion stay in motion. If a stock has been rising for the last 12 months, momentum says it's likely to keep rising for the next few months. The theoretical foundation is behavioral: investors systematically underreact to news, causing price trends to continue past their fundamental justification. The empirical evidence is strong — Jegadeesh and Titman's 1993 Journal of Finance paper showed that buying recent winners and selling recent losers generated significantly higher near-term returns from 1965 to 1989.

**Mean reversion** bets the opposite: that prices stretched far from their historical average will snap back. The intuition is statistical — extreme deviations are inherently temporary. A Z-score of 4 (four standard deviations from the mean) says a price is in extremely unusual territory. By this logic, Company XYZ's stock at $70 when its historical average is $50 and standard deviation is $5 should be expected to revert toward $52–55.

These two archetypes are complementary, not competing (C5). Momentum thrives in directional, trending markets. Mean reversion thrives in range-bound, sideways markets. An educated quant trader recognizes the current market regime and selects the appropriate approach — or builds a portfolio of strategies that performs across regimes.

## Chapter 5: Building and Validating a Strategy

Building a strategy is a seven-stage engineering process, not an act of inspiration. The stages are: conceptualize → identify opportunities → develop and tune → conduct practicality study → go live or restart → prepare for failure → implement risk management (C6).

But the most dangerous stage is validation. Backtesting — running the strategy against historical data — is where most strategies die, or should die. The research literature is unusually consistent about how backtests mislead:

**Look-ahead bias** uses future data that wasn't available at the time of the simulated trade. It's easy to accidentally include future prices in a calculation when building a backtesting framework.

**Survivorship bias** tests only on securities still trading today, excluding the vast graveyard of companies that went bankrupt. The survivorship-free dataset systematically underperforms the curated one — by as much as several percentage points annually.

**Data dredging** (overfitting) tests so many parameter combinations on the same dataset that a profitable configuration emerges by pure chance. A strategy that works on past data because parameters were tuned to it will fail on new data.

**Transaction costs** that seem trivial in isolation — a $2.50 commission on a $2 theoretical profit — make a strategy unprofitable in practice (C7, C8).

The antidote is rigorous out-of-sample testing: train the strategy on one data period, test it on a different period. Paper trade it in live markets before deploying real capital. Require strong correlation between all three results.

## Chapter 6: Metrics, Tools, and the Python Workflow

A validated strategy still needs performance metrics beyond "did it make money?" Raw returns are misleading — a strategy returning 40% might have involved a 70% drawdown that would have caused any rational person to abandon it. Professional evaluation uses risk-adjusted metrics (C9):

- **Sharpe ratio:** Return per unit of total volatility
- **Sortino ratio:** Return per unit of *downside* volatility only
- **Maximum drawdown:** Largest peak-to-trough decline — the "pain" metric
- **Calmar ratio:** Return divided by maximum drawdown
- **Profit factor:** Gross profit divided by gross loss (must exceed 1.0)

And finally, the democratizing force: Python (C10). The ecosystem of free tools — `yfinance` for downloading market data, `pandas` for data manipulation, `NumPy` for mathematical operations, `matplotlib` for visualization, and backtesting libraries like `Backtrader` — means that a beginner with a laptop can run the same analyses that institutional quant desks ran with proprietary systems a decade ago. The workflow is repeatable, auditable, and free.

The end-to-end journey — from systematic mindset, through statistical vocabulary, through indicator-based signals, through strategy design and rigorous validation, to Python implementation — is the map this course follows.

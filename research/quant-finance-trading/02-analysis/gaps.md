# Gaps — quant-finance-trading

## G1: Market Microstructure and Order Types Not Covered
The sources focus on strategy logic and performance metrics but do not cover how orders are actually executed: market orders vs. limit orders, bid-ask spreads, slippage, market impact. A beginner building their first live strategy needs to understand why the price they backtested ≠ the price they get. This gap is critical for bridging simulation to live trading.

## G2: Python Implementation Details Are Absent
S007 mentions using "computer programming" and Yahoo Finance, but none of the sources show actual code. A beginner course must include practical Python demonstrations: using yfinance to download data, pandas for OHLCV manipulation, NumPy for indicator calculation, and a simple backtesting loop. This is the largest practical gap in the sourced material.

## G3: Portfolio-Level Thinking vs. Single-Strategy Thinking
All sources discuss individual strategy performance in isolation. Modern portfolio construction (diversification across strategies, correlation between strategies, how to combine mean reversion and momentum strategies in the same portfolio) is not addressed. The Kelly Criterion touches on this but the sources don't develop portfolio-level quant methods.

## G4: Walk-Forward Testing and Out-of-Sample Validation Are Underdeveloped
S002 mentions in-sample/out-of-sample testing but doesn't explain walk-forward optimization (rolling window revalidation) in detail. This is the most robust anti-overfitting technique but is absent from the sourced material.

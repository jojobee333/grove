# Contradictions — quant-finance-trading

## C1: Backtesting "Proves" Strategies That Then Fail in Live Trading
**Sources in tension:** S002 (backtesting is essential for validation) vs. S002, S007 (backtesting is also the primary source of false confidence and live trading failures)

A well-conducted backtest that shows strong results is simultaneously the best evidence for a strategy AND a red flag if the developer relied on the same data to build the strategy. The contradiction is embedded in the methodology itself: you must use historical data to test, but using the same data to both build and test guarantees overfitting. There is no perfect resolution — only best practices (in-sample/out-of-sample split, walk-forward testing, paper trading).

## C2: Technical Analysis Is Both Rigorous and a Self-Fulfilling Prophecy
**Sources in tension:** S006 (technical analysis has a rigorous theoretical foundation based on three assumptions) vs. S006 (critics argue it only works because enough traders use it, not because it identifies genuine market signals)

The EMH critique suggests that technical patterns only "work" because they cause the predicted behavior when widely adopted. A stop-loss below the 200-day MA causes stocks to fall when they reach that level because everyone placed their stop there. This creates a paradox: does technical analysis work because it identifies real market dynamics, or only because it coordinates market participants into a self-confirming pattern?

## C3: Momentum Both Confirms and Violates the Efficient Market Hypothesis
**Sources in tension:** S005 (momentum works — documented in academic literature, has beaten the S&P 500 over long periods) vs. S005 (it's "a thumb in the eye" of the EMH, which says past prices shouldn't predict future returns)

If markets are efficient and all information is priced in, momentum shouldn't exist. Yet it does, consistently, across multiple decades and global markets. Academic finance has not resolved this. Behavioral explanations (herding, FOMO, loss aversion) provide partial accounts, but the fundamental tension between momentum's empirical success and efficient market theory remains unresolved.

## C4: Sharpe Ratio Is the Industry Standard but Has Fundamental Flaws
**Sources in tension:** S003 (Sharpe ratio is the most widely used risk-adjusted return metric) vs. S003 (it assumes normal distributions, can be manipulated, and fails to capture tail risk)

The industry relies on Sharpe ratio for performance evaluation despite knowing it underestimates the risk of strategies with fat-tailed return distributions (like options selling). The "nickels in front of a steamroller" problem is well-understood but the metric remains dominant — likely because of its simplicity and universality rather than its accuracy.

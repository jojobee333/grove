# Module 5 Reflections — Backtesting, Validation, and Risk Management

## Prompt 1
A classmate shows you a backtest with a Sharpe ratio of 3.2, win rate of 88%, and no losing months over 7 years. They say, "This is the best strategy I've ever seen — I'm going to invest everything in it." List three specific questions you would ask about the backtest methodology before drawing any conclusions.

**Model answer guidance:** Strong questions include: (1) What was the in-sample vs. out-of-sample split — was this entire period used to develop AND test? (2) How many parameter combinations were tested (data dredging risk)? (3) Was survivorship bias present — does the universe include stocks that later went bankrupt? (4) Were transaction costs included? (5) Is an 88% win rate with a Sharpe of 3.2 plausible — this profile resembles options selling with hidden tail risk.

---

## Prompt 2
You have 5 years of daily stock data (approximately 1,250 trading days). How would you divide this data for strategy development and validation? Explain your reasoning and identify the trade-offs in your choice.

**Model answer guidance:** Common split: 70/30 or 80/20 — e.g., 875 days in-sample, 375 days out-of-sample. Trade-off: more in-sample data gives a more stable model but less holdout for validation; more out-of-sample provides stronger validation but less data for development. Walk-forward testing (rolling windows) is mentioned as a more rigorous alternative to a single split.

---

## Prompt 3
Explain the "nickels in front of a steamroller" metaphor in your own words and explain why a strategy with this profile would appear to have an excellent Sharpe ratio.

**Model answer guidance:** The strategy earns small, consistent profits (picking up nickels) almost every period, but is exposed to rare, catastrophic losses (being run over by the steamroller). Because the catastrophic event is rare, the return distribution shows high mean and low standard deviation — both components of a high Sharpe ratio. The strategy *appears* safe until the tail event materializes. Classic examples: selling uncovered options, carry trades.

---

## Prompt 4
Design a paper trading protocol for validating a 50/200-day MA crossover momentum strategy. Specify: duration, number of trades required, comparison metrics, and the criterion you'll use to decide whether to proceed to live trading.

**Model answer guidance:** Example: run for 6 months or 15 trades minimum. Track: number of trades generated, win rate, average win/loss ratio, max drawdown. Compare to backtest: paper trading Sharpe should fall within ±0.5 of backtest Sharpe. Decision criterion: if paper trading performance is within reasonable range of backtest expectations AND max drawdown has not exceeded backtest max drawdown, proceed to live trading with 25% of intended capital for 3 months before full deployment.

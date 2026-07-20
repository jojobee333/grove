# Module 6 Reflections — Python Tools and Workflow

## Prompt 1
You download AAPL data using yfinance and notice a day where the Adj Close drops 45% but the raw Close price only drops 2%. What is the most likely explanation, and why does this validate the importance of always using Adj Close?

**Model answer guidance:** A large discrepancy between Close and Adj Close on a single day suggests a stock split or large dividend. In a 2-for-1 split, the raw close price halves, but Adj Close is retroactively adjusted so the entire history reflects the post-split price consistently. Using raw Close would make the split appear as a 50% loss, completely distorting return and volatility calculations.

---

## Prompt 2
You run your backtesting loop and forget to include `shift(1)` on the signals. Your results show a Sharpe ratio of 4.2. You then add the shift and get Sharpe 1.1. Explain in plain language what was happening without the shift and why the Sharpe dropped so dramatically.

**Model answer guidance:** Without the shift, the strategy uses today's closing price to generate a signal AND assumes it can trade at today's closing price. In reality, if the signal is generated at today's close, you can only execute at tomorrow's open. The "extra" Sharpe was coming from impossible trades — effectively predicting the close using the close itself. This is a form of look-ahead bias.

---

## Prompt 3
Describe the structure of a well-organized quantitative analysis project folder. Why is it important to separate raw data, processed data, source code, and reports — rather than keeping everything in a single script?

**Model answer guidance:** Separation enables: (1) reproducibility (anyone can rerun the analysis from raw data); (2) debugging (errors are traceable to specific modules); (3) version control (changes to indicators don't overwrite original data); (4) collaboration (team members can work on different components). "Raw data should never be modified" is a key principle — it ensures all transformations are documented in code.

---

## Prompt 4
You've completed a full momentum strategy backtest in Python showing Sharpe 1.4 and max drawdown -18% over 5 years. What are the NEXT three steps you would take before putting real money in this strategy? Be specific.

**Model answer guidance:** Step 1 — Out-of-sample test: verify the strategy was not optimized on the full 5-year dataset; test on a reserved holdout period and compare results. Step 2 — Paper trade for 3 months: run the strategy on live market data with hypothetical execution, tracking all signals and comparing to expected behavior. Step 3 — Scale analysis: determine appropriate starting capital, position sizes consistent with 1–2% risk rule, and maximum portfolio exposure. Only then consider live trading with minimal capital.

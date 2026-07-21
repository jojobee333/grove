# Module 2 Reflections — Statistics and Financial Mathematics

## Prompt 1
A hedge fund advertises a 35% annual return over the past 3 years. A second fund advertises 18% annual return over the same period. A reporter says the first fund is "twice as good" as the second. What information is missing from this comparison, and how would you use the Sharpe ratio to provide a fairer assessment?

**Model answer guidance:** Missing information: risk (standard deviation), maximum drawdown, whether returns are net of fees, sample size (3 years is short). Sharpe ratio incorporates the risk taken to achieve the return — the 18% fund might have higher Sharpe if it was achieved with much lower volatility.

---

## Prompt 2
Explain in plain language why annualized volatility is calculated by multiplying daily standard deviation by √252 rather than by 252. Why does volatility scale with the *square root* of time rather than linearly?

**Model answer guidance:** Variance (squared standard deviation) scales linearly with time — if you have n independent periods, total variance = n × single-period variance. Standard deviation is the square root of variance, so it scales with √n. This assumes returns are independent across periods — a simplification that may not hold in practice.

---

## Prompt 3
You have two strategies. Strategy A has Sharpe 1.8, max drawdown 12%. Strategy B has Sharpe 2.1, max drawdown 45%. A colleague says Strategy B is better because it has a higher Sharpe. Do you agree? What would you say to a client about Strategy B's maximum drawdown?

**Model answer guidance:** Strong answers recognize that Sharpe ratio measures volatility, not worst-case experience. A 45% drawdown means the strategy lost nearly half its value at some point — psychologically very difficult to hold through. Strategy A may be more appropriate for most investors despite lower Sharpe. The Sharpe ratio doesn't capture tail risk.

---

## Prompt 4
Using the 1–2% risk-per-trade rule, you have $25,000 in capital and want to risk 1.5% per trade. You've identified a stock entry at $75 with a stop-loss at $69. How many shares do you buy? Show your calculation and explain what the stop-loss means in practical terms.

**Model answer guidance:** Max risk = $25,000 × 1.5% = $375. Loss per share = $75 − $69 = $6. Shares = $375 / $6 = 62.5 → round down to 62 shares. The stop-loss means: if the price falls to $69, you automatically sell all 62 shares, accepting a $372 loss (≈ 1.5% of portfolio) to prevent larger losses.

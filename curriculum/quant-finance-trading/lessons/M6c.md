# Lesson M6c: Building and Evaluating a Complete Backtest

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M6 | Weeks 14–15 | Lesson 3 of 3 | 100-Level
**Estimated Time:** 60 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Implement** the shift(1) pattern correctly in a complete backtest
2. **Compute** a strategy's return series from positions and price returns
3. **Calculate** all key performance metrics — Sharpe ratio, CAGR, max drawdown — programmatically
4. **Visualize** an equity curve and drawdown chart
5. **Write** a complete, runnable momentum strategy backtest from scratch

---

## 1. The Anatomy of a Backtest in Code

Every backtest, regardless of strategy complexity, follows the same structural sequence:

```
prices (DataFrame)
    ↓
returns = prices.pct_change()
    ↓
signal = compute_signal(prices)          # Based on prices through day t
    ↓
positions = signal.shift(1)              # Act on day-t signal at day t+1 open
    ↓
strategy_returns = positions * returns   # Returns earned by the strategy
    ↓
metrics = compute_metrics(strategy_returns)
```

The `shift(1)` step is the most important anti-bias measure. Without it, the strategy uses future information (today's close) to trade at today's close — which is impossible in practice.

---

## 2. A Minimal Working Backtest

Here is the simplest possible complete backtest — a SMA(20) momentum strategy:

```python
import pandas as pd
import numpy as np
import yfinance as yf

# ── 1. DATA ──────────────────────────────────────────────────────────
prices = yf.download('SPY', start='2010-01-01', end='2024-01-01',
                     progress=False)['Adj Close']

# ── 2. SIGNAL ─────────────────────────────────────────────────────────
# Signal: 1 (long) when price is above 20-day SMA; 0 (flat) otherwise
sma20  = prices.rolling(20).mean()
signal = (prices > sma20).astype(int)

# ── 3. POSITIONS ──────────────────────────────────────────────────────
# Shift by 1: act on yesterday's signal today
positions = signal.shift(1)

# ── 4. RETURNS ────────────────────────────────────────────────────────
daily_returns    = prices.pct_change()
strategy_returns = (positions * daily_returns).dropna()

# ── 5. PERFORMANCE ────────────────────────────────────────────────────
print(f"Total return:  {((1 + strategy_returns).prod() - 1):.2%}")
print(f"Avg daily ret: {strategy_returns.mean():.4%}")
```

This is a complete backtest in 12 lines of logic. Now let's build it out properly.

---

## 3. Computing Performance Metrics in Python

### 3.1 CAGR (Compound Annual Growth Rate)

```python
def compute_cagr(strategy_returns):
    """Compound Annual Growth Rate from daily returns series."""
    total_return   = (1 + strategy_returns).prod()
    n_years        = len(strategy_returns) / 252
    cagr           = total_return ** (1 / n_years) - 1
    return cagr

cagr = compute_cagr(strategy_returns)
print(f"CAGR: {cagr:.2%}")
```

### 3.2 Annualized Volatility

```python
def compute_ann_vol(strategy_returns):
    """Annualized volatility from daily returns."""
    return strategy_returns.std() * np.sqrt(252)

ann_vol = compute_ann_vol(strategy_returns)
print(f"Annualized Volatility: {ann_vol:.2%}")
```

### 3.3 Sharpe Ratio

```python
def compute_sharpe(strategy_returns, risk_free_rate=0.04):
    """Annualized Sharpe ratio."""
    rf_daily = risk_free_rate / 252
    excess   = strategy_returns - rf_daily
    sharpe   = excess.mean() / excess.std() * np.sqrt(252)
    return sharpe

sharpe = compute_sharpe(strategy_returns)
print(f"Sharpe Ratio: {sharpe:.2f}")
```

### 3.4 Maximum Drawdown

```python
def compute_max_drawdown(strategy_returns):
    """Maximum peak-to-trough drawdown."""
    equity_curve = (1 + strategy_returns).cumprod()
    rolling_max  = equity_curve.cummax()
    drawdown     = (equity_curve - rolling_max) / rolling_max
    max_dd       = drawdown.min()
    return max_dd, drawdown

max_dd, drawdown_series = compute_max_drawdown(strategy_returns)
print(f"Maximum Drawdown: {max_dd:.2%}")
```

### 3.5 Calmar Ratio

```python
def compute_calmar(strategy_returns):
    """Calmar ratio = CAGR / abs(MaxDrawdown)."""
    cagr        = compute_cagr(strategy_returns)
    max_dd, _   = compute_max_drawdown(strategy_returns)
    calmar      = cagr / abs(max_dd)
    return calmar

calmar = compute_calmar(strategy_returns)
print(f"Calmar Ratio: {calmar:.2f}")
```

### 3.6 Full Performance Report Function

```python
def performance_report(strategy_returns, name="Strategy", risk_free=0.04):
    """Print a full performance summary."""
    cagr       = compute_cagr(strategy_returns)
    ann_vol    = compute_ann_vol(strategy_returns)
    sharpe     = compute_sharpe(strategy_returns, risk_free)
    max_dd, _  = compute_max_drawdown(strategy_returns)
    calmar     = compute_calmar(strategy_returns)
    n_years    = len(strategy_returns) / 252

    print(f"\n{'='*45}")
    print(f"  PERFORMANCE REPORT: {name}")
    print(f"{'='*45}")
    print(f"  Period:              {n_years:.1f} years")
    print(f"  CAGR:                {cagr:>10.2%}")
    print(f"  Ann. Volatility:     {ann_vol:>10.2%}")
    print(f"  Sharpe Ratio:        {sharpe:>10.2f}")
    print(f"  Max Drawdown:        {max_dd:>10.2%}")
    print(f"  Calmar Ratio:        {calmar:>10.2f}")
    print(f"{'='*45}")

performance_report(strategy_returns, name="SMA-20 Momentum")
```

---

## 4. Visualizing Results

### 4.1 Equity Curve

```python
import matplotlib.pyplot as plt
import matplotlib.dates as mdates

def plot_equity_curve(strategy_returns, benchmark_returns=None, title="Equity Curve"):
    equity = (1 + strategy_returns).cumprod()

    fig, ax = plt.subplots(figsize=(12, 5))
    ax.plot(equity.index, equity, label="Strategy", linewidth=1.5, color='#2196F3')

    if benchmark_returns is not None:
        bench_equity = (1 + benchmark_returns.reindex(strategy_returns.index).dropna()).cumprod()
        ax.plot(bench_equity.index, bench_equity, label="Buy & Hold", linewidth=1,
                color='#FF9800', linestyle='--', alpha=0.8)

    ax.set_title(title, fontsize=14, fontweight='bold')
    ax.set_ylabel("Portfolio Value ($1 invested)", fontsize=12)
    ax.legend(fontsize=11)
    ax.grid(True, alpha=0.3)
    ax.xaxis.set_major_formatter(mdates.DateFormatter('%Y'))
    plt.tight_layout()
    plt.show()
    return fig

# Buy & hold benchmark returns
bh_returns = daily_returns

plot_equity_curve(strategy_returns, benchmark_returns=bh_returns,
                  title="SMA-20 Momentum vs. Buy & Hold (SPY)")
```

### 4.2 Drawdown Chart

```python
def plot_drawdown(strategy_returns, title="Drawdown"):
    _, drawdown = compute_max_drawdown(strategy_returns)

    fig, ax = plt.subplots(figsize=(12, 3))
    ax.fill_between(drawdown.index, drawdown * 100, 0,
                    color='#F44336', alpha=0.4, label="Drawdown")
    ax.plot(drawdown.index, drawdown * 100,
            color='#F44336', linewidth=0.8)
    ax.set_title(title, fontsize=14, fontweight='bold')
    ax.set_ylabel("Drawdown (%)", fontsize=12)
    ax.grid(True, alpha=0.3)
    ax.xaxis.set_major_formatter(mdates.DateFormatter('%Y'))
    plt.tight_layout()
    plt.show()
    return fig

plot_drawdown(strategy_returns, title="SMA-20 Momentum — Drawdown History")
```

---

## 5. A Complete Momentum Strategy: End to End

This is the capstone code example: a 12-1 cross-sectional momentum strategy applied to a small universe of ETFs. Every element from M4b (strategy design), M5a–M5c (backtesting rigor), and M6a–M6b (Python tools) is incorporated.

### 5.1 Strategy Specification

- **Universe:** 10 sector ETFs (diversified across sectors)
- **Signal:** 12-month return, excluding last month (12-1 momentum)
- **Rule:** Each month, rank ETFs by momentum signal. Hold top 3 (long only). Equal-weight.
- **Rebalance:** Monthly (first trading day of each month)
- **Costs:** 0.1% per round trip
- **Position sizing:** Equal weight (1/3 each)

### 5.2 Complete Runnable Code

```python
import pandas as pd
import numpy as np
import yfinance as yf
import matplotlib.pyplot as plt

# ── CONFIGURATION ────────────────────────────────────────────────────
UNIVERSE = ['XLK', 'XLF', 'XLV', 'XLE', 'XLC',
            'XLI', 'XLY', 'XLP', 'XLRE', 'XLB']
START    = '2015-01-01'
END      = '2024-01-01'
TOP_N    = 3          # Hold top N ETFs by momentum
COST     = 0.001      # 0.1% round-trip transaction cost

# ── DATA ─────────────────────────────────────────────────────────────
raw    = yf.download(UNIVERSE, start=START, end=END, progress=False)
prices = raw['Adj Close'].dropna(how='all')

# ── COMPUTE MONTHLY PRICES FOR SIGNAL ────────────────────────────────
# Resample to month-end prices for momentum computation
monthly_prices = prices.resample('ME').last()

# ── MOMENTUM SIGNAL: 12-1 ────────────────────────────────────────────
# 12-month return, skip last month
# Return from t-12 to t-1
mom_12_1 = monthly_prices.shift(1) / monthly_prices.shift(12) - 1

# ── MONTHLY POSITIONS ─────────────────────────────────────────────────
def get_positions(row):
    """For each month-end, return equal-weight for top-N ETFs by momentum."""
    valid = row.dropna()
    if len(valid) < TOP_N:
        return pd.Series(0.0, index=row.index)
    top_n = valid.nlargest(TOP_N).index
    pos   = pd.Series(0.0, index=row.index)
    pos[top_n] = 1.0 / TOP_N
    return pos

monthly_positions = mom_12_1.apply(get_positions, axis=1)

# ── FORWARD-FILL POSITIONS TO DAILY ──────────────────────────────────
# Each month's position is held daily until the next month-end
daily_positions = monthly_positions.reindex(prices.index, method='ffill')

# ── APPLY shift(1) — CRITICAL ANTI-LOOK-AHEAD ────────────────────────
# Positions established at month t are entered on the first day of month t+1
daily_positions = daily_positions.shift(1)

# ── TRANSACTION COSTS ─────────────────────────────────────────────────
# Cost applied on days when positions change
pos_change = daily_positions.diff().abs().sum(axis=1)
daily_costs = pos_change * COST  # Cost proportional to turnover

# ── DAILY RETURNS ─────────────────────────────────────────────────────
daily_returns_all = prices.pct_change()

# Strategy return = sum of (position × return) for each ETF, minus costs
gross_return   = (daily_positions * daily_returns_all).sum(axis=1)
strategy_ret   = gross_return - daily_costs
strategy_ret   = strategy_ret.dropna()

# ── BENCHMARK: SPY BUY & HOLD ─────────────────────────────────────────
spy_prices = yf.download('SPY', start=START, end=END, progress=False)['Adj Close']
spy_ret    = spy_prices.pct_change().reindex(strategy_ret.index).dropna()

# ── PERFORMANCE REPORT ────────────────────────────────────────────────
def compute_cagr(r):
    return (1 + r).prod() ** (252 / len(r)) - 1

def compute_sharpe(r, rf=0.04):
    rf_d = rf / 252
    return (r - rf_d).mean() / r.std() * np.sqrt(252)

def compute_max_dd(r):
    ec = (1 + r).cumprod()
    return ((ec - ec.cummax()) / ec.cummax()).min()

print("=" * 45)
print("  MOMENTUM STRATEGY vs. SPY BUY & HOLD")
print("=" * 45)
print(f"{'Metric':<22} {'Strategy':>10} {'SPY':>10}")
print("-" * 45)
print(f"{'CAGR':<22} {compute_cagr(strategy_ret):>10.2%} {compute_cagr(spy_ret):>10.2%}")
print(f"{'Sharpe Ratio':<22} {compute_sharpe(strategy_ret):>10.2f} {compute_sharpe(spy_ret):>10.2f}")
print(f"{'Max Drawdown':<22} {compute_max_dd(strategy_ret):>10.2%} {compute_max_dd(spy_ret):>10.2%}")
print("=" * 45)

# ── EQUITY CURVE ──────────────────────────────────────────────────────
strat_equity = (1 + strategy_ret).cumprod()
spy_equity   = (1 + spy_ret).cumprod()

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(12, 8), gridspec_kw={'height_ratios': [3, 1]})

ax1.plot(strat_equity, label='Momentum Strategy', linewidth=1.5, color='#2196F3')
ax1.plot(spy_equity,   label='SPY Buy & Hold',    linewidth=1,   color='#FF9800', linestyle='--')
ax1.set_title('Cross-Sectional Momentum vs. Buy & Hold', fontsize=13, fontweight='bold')
ax1.set_ylabel('Portfolio Value')
ax1.legend()
ax1.grid(alpha=0.3)

dd = ((strat_equity - strat_equity.cummax()) / strat_equity.cummax()) * 100
ax2.fill_between(dd.index, dd, 0, color='#F44336', alpha=0.4)
ax2.set_ylabel('Drawdown (%)')
ax2.grid(alpha=0.3)

plt.tight_layout()
plt.savefig('momentum_backtest.png', dpi=150)
plt.show()
print("Chart saved as momentum_backtest.png")
```

### 5.3 Interpreting the Output

When you run this code, look for:

1. **CAGR above SPY:** Does the strategy outperform buy-and-hold on an absolute basis?
2. **Sharpe above SPY:** Is it a better risk-adjusted bet?
3. **Max drawdown better than SPY:** Does it protect better during downturns?
4. **Equity curve behavior:** Does the strategy outperform in strong bull markets, underperform, or both?

Cross-sectional momentum on sector ETFs typically:
- Outperforms in trending markets (2017, 2020–2021)
- Underperforms in rapid reversals (2020 COVID crash recovery)
- Has lower max drawdown than buy-and-hold in sustained bear markets

---

## 6. Common Bugs and How to Fix Them

| Bug | Symptom | Fix |
|-----|---------|-----|
| Missing `shift(1)` | Unrealistically high Sharpe (> 3) | Add `positions = signal.shift(1)` |
| Using `.sum(axis=1)` without aligning returns | Incorrect strategy returns | Ensure `daily_returns.reindex(positions.index)` |
| Forgetting `dropna()` | NaN contamination propagates | `.dropna()` after computing strategy returns |
| Using raw Close for returns | Incorrect returns around splits | Use `Adj Close` always |
| Resampling to daily without ffill | Gaps in positions | `.reindex(prices.index, method='ffill')` |
| Plotting cumsum instead of cumprod | Incorrect equity curve growth | Use `(1 + returns).cumprod()` not `returns.cumsum()` |

---

## Key Takeaways

- Every backtest follows: prices → returns → signal → shift(1) → positions → strategy returns → metrics
- `shift(1)` applied to signals is the single most important anti-look-ahead-bias step
- CAGR: `(1+returns).prod() ** (252/n) - 1`; Sharpe: `mean(excess) / std(excess) * sqrt(252)`; max drawdown: `min((equity - equity.cummax()) / equity.cummax())`
- Visualize both equity curve and drawdown chart together — performance without drawdown context is incomplete
- The complete momentum strategy example demonstrates universe selection, signal computation, monthly rebalancing, transaction costs, and comparison to benchmark in ~60 lines
- Common bugs: missing shift(1), using raw Close, forgetting ffill on monthly positions, using cumsum instead of cumprod

---

## Exercises

**Exercise 1:** Extend the minimal SMA-20 momentum backtest to add:
- (a) Transaction cost of 0.1% on each position change (days when signal changes from 0 to 1 or 1 to 0)
- (b) A comparison table showing performance with and without transaction costs
- (c) Does the strategy still outperform buy-and-hold after costs?

**Exercise 2:** Implement the `performance_report()` function from Section 3.6 and run it on:
- (a) The SMA-20 strategy
- (b) The SPY buy-and-hold baseline
- (c) The SMA-20 strategy restricted to only 2015–2019 (in-sample)
- (d) The SMA-20 strategy applied to 2020–2023 (out-of-sample)
What do the in-sample and out-of-sample Sharpe ratios tell you?

**Exercise 3:** Modify the cross-sectional momentum strategy to use RSI(14) as the signal instead of 12-1 momentum:
- Rank ETFs by RSI at month end (highest RSI = strongest momentum)
- Hold the top 3 ETFs
- Apply the same shift(1) and transaction cost logic
Run the backtest and compare results to the 12-1 momentum strategy. Which performs better on CAGR? On Sharpe? On max drawdown?

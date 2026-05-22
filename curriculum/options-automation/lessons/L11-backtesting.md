# Backtesting — Testing Your Strategy on Historical Data

**Module**: M04 · Automation in Practice  
**Type**: core  
**Estimated time**: 28 minutes  
**Claims**: CA11

---

## Think of it this way

Before a pilot flies a real aircraft, they spend hundreds of hours in a flight simulator. The simulator uses real physics, real instrument behaviour, and real weather scenarios — but none of the crashes matter. The pilot builds intuition, tests their responses to emergencies, and identifies gaps in their technique before the stakes are real.

Backtesting is your flight simulator. You replay your strategy's logic over historical data to see how it would have performed. The crashes don't cost real money. And — critically — you use the simulation results to refine your rules before you go live.

The catch: a bad simulator teaches bad habits. A backtest with forward bias (accidentally using future data), overfitting (tuning rules to match history perfectly), or unrealistic fill assumptions will give you false confidence. Learning to build an honest backtest is as important as learning to build the strategy.

---

## The core idea

A backtest loops through historical dates, applies your signal logic, simulates orders, tracks positions, and records P&L. The output tells you: win rate, average profit per trade, maximum drawdown, and how the strategy behaved in different market regimes.

**The three rules of honest backtesting:**
1. **No forward bias**: On date D, only use data available on date D. Never look at tomorrow's price.
2. **Realistic fills**: Use bid/ask midpoints; add a slippage assumption (2–5 cents per leg).
3. **Don't overfit**: Test on a holdout period you never optimised against.

## The backtest data structure

```python
from dataclasses import dataclass, field
from datetime import date
from typing import List, Optional

@dataclass
class HistoricalOptionData:
    date: date
    underlying: str
    underlying_price: float
    expiration: date
    strike: float
    option_type: str            # "put" or "call"
    bid: float
    ask: float
    iv: float                   # implied volatility
    delta: float
    theta: float

@dataclass
class BacktestTrade:
    entry_date: date
    expiration: date
    underlying: str
    entry_credit: float         # net credit collected at entry (per share)
    close_date: Optional[date]
    close_debit: Optional[float]  # net debit to close (per share); None if held to expiry
    close_reason: str           # "profit_target", "stop_loss", "expiry", "roll"
    
    @property
    def pnl_per_share(self) -> float:
        if self.close_debit is not None:
            return self.entry_credit - self.close_debit
        # Held to expiry — assume expired worthless (max profit) or max loss
        return self.entry_credit
```

## The backtest loop

```python
def run_backtest(
    historical_data: List[HistoricalOptionData],
    start_date: date,
    end_date: date,
    strategy_params: dict
) -> dict:
    """
    Run a backtest over historical option data.
    
    strategy_params: {
        "short_put_delta": 0.16,
        "short_call_delta": 0.16,
        "spread_width": 5.0,
        "target_dte": 45,
        "profit_target_pct": 50,
        "stop_loss_multiplier": 2.0
    }
    
    Returns backtest summary statistics.
    """
    completed_trades = []
    open_positions = {}     # date → BacktestTrade
    
    trading_dates = [d for d in get_trading_dates(start_date, end_date)]
    
    for current_date in trading_dates:
        # Step 1: Update and manage open positions (exits before entries)
        for pos_id in list(open_positions.keys()):
            pos = open_positions[pos_id]
            
            current_value = get_position_value(pos, current_date, historical_data)
            
            # Check profit target (50% of entry credit)
            if current_value is not None:
                pnl_pct = (1 - current_value / pos.entry_credit) * 100
                
                if pnl_pct >= strategy_params["profit_target_pct"]:
                    pos.close_date = current_date
                    pos.close_debit = current_value + 0.05  # 5-cent slippage
                    pos.close_reason = "profit_target"
                    completed_trades.append(pos)
                    del open_positions[pos_id]
                    continue
                
                # Check stop loss
                if current_value >= pos.entry_credit * strategy_params["stop_loss_multiplier"]:
                    pos.close_date = current_date
                    pos.close_debit = current_value + 0.05
                    pos.close_reason = "stop_loss"
                    completed_trades.append(pos)
                    del open_positions[pos_id]
                    continue
            
            # Check expiry
            if pos.expiration <= current_date:
                pos.close_date = current_date
                final_value = get_position_value(pos, current_date, historical_data) or 0.0
                pos.close_debit = final_value
                pos.close_reason = "expiry"
                completed_trades.append(pos)
                del open_positions[pos_id]
        
        # Step 2: Check entry signal for new position
        if len(open_positions) == 0:     # simple: only one position at a time
            iv_rank = calculate_iv_rank_historical(current_date, historical_data)
            
            if iv_rank >= strategy_params.get("min_iv_rank", 30):
                trade = build_simulated_trade(
                    current_date, historical_data, strategy_params
                )
                if trade is not None:
                    open_positions[current_date.isoformat()] = trade
    
    return calculate_backtest_statistics(completed_trades)
```

## Interpreting results

```python
def calculate_backtest_statistics(trades: List[BacktestTrade]) -> dict:
    """Compute summary statistics from completed trades."""
    if not trades:
        return {"error": "No completed trades"}
    
    pnls = [t.pnl_per_share * 100 for t in trades]  # per contract P&L
    winners = [p for p in pnls if p > 0]
    losers = [p for p in pnls if p <= 0]
    
    win_rate = len(winners) / len(pnls) * 100
    avg_win = sum(winners) / len(winners) if winners else 0
    avg_loss = sum(losers) / len(losers) if losers else 0
    total_pnl = sum(pnls)
    
    # Max drawdown calculation
    cumulative = []
    running = 0
    for p in pnls:
        running += p
        cumulative.append(running)
    
    peak = cumulative[0]
    max_drawdown = 0
    for val in cumulative:
        if val > peak:
            peak = val
        drawdown = peak - val
        if drawdown > max_drawdown:
            max_drawdown = drawdown
    
    return {
        "total_trades": len(trades),
        "win_rate_pct": round(win_rate, 1),
        "avg_win_dollars": round(avg_win, 2),
        "avg_loss_dollars": round(avg_loss, 2),
        "profit_factor": abs(sum(winners) / sum(losers)) if losers else float('inf'),
        "total_pnl_dollars": round(total_pnl, 2),
        "max_drawdown_dollars": round(max_drawdown, 2),
        "expectancy_per_trade": round(total_pnl / len(pnls), 2)
    }
```

Sample output:
```
{
  "total_trades": 48,
  "win_rate_pct": 72.9,
  "avg_win_dollars": 180.50,
  "avg_loss_dollars": -412.00,
  "profit_factor": 1.48,
  "total_pnl_dollars": 3240.00,
  "max_drawdown_dollars": 840.00,
  "expectancy_per_trade": 67.50
}
```

A 72.9% win rate with a profit factor of 1.48 means: for every $1 lost, $1.48 is gained on average. Positive expectancy ($67.50 per trade) suggests the strategy was profitable in this historical period.

## Common beginner mistakes

**Mistake 1 — Overfitting: tuning parameters until historical performance looks perfect**  
"I found that using an IV rank of 42 and a 32-delta short strike gives a 91% win rate in my data." If you tried 50 different parameter combinations and kept the best one, your result is likely overfitted — it fits the historical data but will underperform live. Always hold out a test period (e.g., the last year) that you never optimised against, and validate the best parameters there.

**Mistake 2 — Ignoring bid/ask spread in simulated fills**  
Backtesting at the midpoint with no slippage is unrealistic. Multi-leg strategies have 4-leg bid/ask spreads to cross. Add at least 5 cents per leg ($0.20 per condor) as slippage to get realistic fill assumptions.

**Mistake 3 — Treating backtest results as a forecast**  
"My backtest made $3,240 over 3 years — so I'll make $1,080/year going forward." Backtests show how a strategy would have behaved in a specific historical period. They cannot predict future volatility regimes, liquidity conditions, or black swan events. Use backtests to validate logic and identify failure modes — not to forecast returns.

---

## Key points

- A backtest replays signal, entry, management, and exit logic over historical option data
- Forward bias: only use data available on date D when simulating day D — never peek ahead
- Add realistic slippage (5 cents/leg); use bid/ask midpoints, not last-traded prices
- Key metrics: win rate, average win/loss, profit factor, max drawdown, expectancy per trade
- Always validate final parameters on a holdout test period you never optimised against

---

*[← Previous lesson: Rolling Positions Programmatically](./L10-automated-rolling.md)*  
*[Next lesson: The Complete Automated System →](./L12-complete-system.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
# Delta Management — Monitoring and Adjusting Portfolio Greeks

**Module**: M03 · Position Management and Risk  
**Type**: applied  
**Estimated time**: 25 minutes  
**Claims**: CA09

---

## Think of it this way

Imagine you're steering a ship across the ocean. Wind and currents push you off course constantly. You don't steer once and then walk away — you make continuous small adjustments to stay on heading. A GPS shows your current position and drift, so you know when to correct.

Portfolio delta monitoring is that GPS for your options book. Delta measures your directional exposure — how much you gain or lose for each dollar move in the underlying. If your portfolio delta drifts too far in one direction, you're no longer executing the neutral strategy you intended. The monitoring system flags the drift; you (or the system) makes the adjustment.

---

## The core idea

Each options position has a delta. The **portfolio delta** is the sum of all individual position deltas. For a neutral income strategy (covered calls, iron condors), you want the portfolio delta to stay near zero — meaning you don't have significant directional exposure that could be damaged by a large market move in one direction.

**Portfolio delta ≠ zero** tells you:
- **Positive delta**: you gain when the market rises, lose when it falls
- **Negative delta**: you gain when the market falls, lose when it rises

Neither is inherently wrong — but if you're running a neutral strategy and discover you're heavily long delta, your system is not behaving as designed.

## Calculating aggregate portfolio Greeks

```python
def calculate_portfolio_greeks(register: dict) -> dict:
    """
    Sum delta, theta, and vega across all open positions.
    
    Returns:
        dict with 'delta', 'theta', 'vega' totals for the portfolio
    """
    total_delta = 0.0
    total_theta = 0.0
    total_vega = 0.0
    
    for position in register.values():
        for leg in position.legs:
            # Short legs have inverted sign
            sign = -1 if leg.action == "SHORT" else 1
            multiplier = sign * leg.quantity * 100  # 100 shares per contract
            
            total_delta += multiplier * leg.delta
            total_theta += multiplier * leg.theta
            total_vega += multiplier * leg.vega
    
    return {
        "delta": round(total_delta, 2),
        "theta": round(total_theta, 2),
        "vega": round(total_vega, 2)
    }


# Example output
greeks = calculate_portfolio_greeks(register)
print(f"Portfolio delta: {greeks['delta']:+.1f}")  # Portfolio delta: +18.4
print(f"Daily theta:     ${greeks['theta']:+.2f}") # Daily theta: +$45.20
print(f"Vega:            {greeks['vega']:+.2f}")   # Vega: -320.50
```

In this example, the portfolio is slightly long delta (+18.4) — meaning for every $1 SPY rises, the portfolio gains approximately $18.40. For a truly neutral iron condor strategy, this might be acceptable. If it reached +100 or -100, that would signal a significant drift requiring attention.

## Setting delta limits and triggering alerts

```python
def check_delta_limits(
    portfolio_greeks: dict,
    delta_limit_abs: float = 50.0,     # alert if |portfolio delta| > 50
    delta_warning_abs: float = 30.0    # warning if |portfolio delta| > 30
) -> dict:
    """
    Check whether portfolio delta is within acceptable bounds.
    
    Returns:
        dict with 'status' ('ok', 'warning', 'alert') and 'message'
    """
    abs_delta = abs(portfolio_greeks["delta"])
    
    if abs_delta > delta_limit_abs:
        return {
            "status": "alert",
            "message": f"Portfolio delta {portfolio_greeks['delta']:+.1f} exceeds limit ±{delta_limit_abs}"
        }
    elif abs_delta > delta_warning_abs:
        return {
            "status": "warning",
            "message": f"Portfolio delta {portfolio_greeks['delta']:+.1f} approaching limit (warning at ±{delta_warning_abs})"
        }
    else:
        return {
            "status": "ok",
            "message": f"Portfolio delta {portfolio_greeks['delta']:+.1f} within acceptable range"
        }
```

## Why theta and vega matter too

**Theta** (daily decay collection) is your income rate. For a short-premium portfolio, theta should be positive — you're collecting time decay. If theta turns negative, you're a net buyer of time value, which means you need the market to move significantly to profit.

```python
def summarise_portfolio_health(portfolio_greeks: dict, account_value: float) -> str:
    """Generate a plain-English portfolio health summary."""
    
    annualised_theta = portfolio_greeks["theta"] * 252  # trading days per year
    theta_on_capital = (annualised_theta / account_value) * 100
    
    lines = [
        f"Portfolio delta: {portfolio_greeks['delta']:+.1f} (directional exposure)",
        f"Daily theta: ${portfolio_greeks['theta']:+.2f} ({theta_on_capital:.1f}% annualised yield on capital)",
        f"Vega: {portfolio_greeks['vega']:+.1f} (IV exposure — negative = hurt by IV expansion)"
    ]
    
    return "\n".join(lines)
```

Sample output:
```
Portfolio delta: +18.4 (directional exposure)
Daily theta: +$45.20 (8.3% annualised yield on capital)
Vega: -320.5 (IV exposure — negative = hurt by IV expansion)
```

## When to act on delta drift

For a neutral income portfolio, a practical management rule:

| Portfolio delta | Action |
|----------------|--------|
| ±0 to ±25 | No action — within normal range |
| ±25 to ±50 | Monitor closely — consider adjusting the most delta-heavy position |
| > ±50 | Active adjustment required — roll the most breached position or reduce exposure |

The threshold depends on account size and strategy. A $100k account running iron condors might tolerate ±75 delta; a $25k account might trigger at ±25.

## Common beginner mistakes

**Mistake 1 — Thinking each condor is perfectly delta-neutral**  
An iron condor at entry might have near-zero delta. But as the underlying moves, the short side that's now closer to the money gains delta rapidly (due to gamma). A condor that was neutral at entry can have significant directional exposure 2 weeks later. Monitoring delta continuously is what catches this drift.

**Mistake 2 — Ignoring vega exposure**  
If your portfolio is short vega (negative vega), an IV spike hurts you even if the underlying hasn't moved. A sudden VIX spike from 15 to 25 can turn a profitable iron condor book into a large unrealized loss overnight. Set vega limits alongside delta limits.

**Mistake 3 — Acting on every small delta fluctuation**  
Portfolio delta will move slightly every day as the market ticks up and down. Rebalancing every time delta moves by ±5 generates unnecessary transaction costs. Set a meaningful threshold (e.g., ±50 or ±10% of account notional) below which you don't act.

---

## Key points

- Portfolio delta = sum of all leg deltas × quantity × ±sign × 100; positive = net long, negative = net short
- Daily theta should be positive for short-premium strategies; negative theta means you're net long time value
- Vega should be monitored — negative vega means an IV spike hurts the portfolio even without price movement
- Set delta limits with a warning zone and an action zone; typical range for neutral income: ±25/±50
- Don't act on small fluctuations — only rebalance when delta drift is meaningful relative to account size

---

*[← Previous lesson: Risk Management](./L08-risk-management.md)*  
*[Next lesson: Rolling Positions Programmatically →](./L10-automated-rolling.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
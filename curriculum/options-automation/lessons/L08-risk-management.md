# Risk Management — Sizing, Limits, and Stop Conditions

**Module**: M03 · Position Management and Risk  
**Type**: core  
**Estimated time**: 22 minutes  
**Claims**: CA08

---

## Think of it this way

Imagine you're running a poker tournament. You start with 1,000 chips. If you bet everything on one hand and lose, you're out. Smart players never go all-in unless the math is overwhelmingly in their favour — they bet a small, defined fraction of their stack on each hand to survive long enough to let their edge play out.

Risk management in automated options trading is the same discipline: define how much of your total capital goes into any single trade, set hard rules for cutting losers, and ensure no single bad outcome can wipe out months of gains.

---

## The core idea

Risk management is not optional — it is the difference between a system that survives and one that blows up. There are three risk layers every automated system needs:

1. **Position sizing** — how much capital to allocate per trade
2. **Per-position stop loss** — when to close a losing trade
3. **Portfolio-level limits** — maximum aggregate exposure

## Position sizing

The most common method for options is **percent of capital per max loss**:

```python
def calculate_position_size(
    account_value: float,
    max_loss_per_contract: float,
    risk_per_trade_pct: float = 2.0
) -> int:
    """
    Calculate how many contracts to trade based on risk per trade.
    
    Args:
        account_value: Total account value in dollars
        max_loss_per_contract: Maximum possible loss per contract in dollars
                               For a spread: (spread_width - credit) × 100
        risk_per_trade_pct: Percentage of account to risk per trade (e.g., 2.0 = 2%)
    
    Returns:
        Number of contracts (minimum 1, or 0 if trade is too large)
    """
    if max_loss_per_contract <= 0:
        raise ValueError("max_loss_per_contract must be positive")
    
    dollar_risk_allowed = account_value * (risk_per_trade_pct / 100)
    contracts = int(dollar_risk_allowed / max_loss_per_contract)
    
    return max(0, contracts)  # Return 0 if even 1 contract exceeds risk budget


# Worked example
account_value = 50_000          # $50,000 account
spread_width = 5.00             # $5-wide iron condor
credit_received = 2.20          # $2.20 credit collected
max_loss_per_contract = (spread_width - credit_received) * 100  # = $280

contracts = calculate_position_size(
    account_value=account_value,
    max_loss_per_contract=max_loss_per_contract,
    risk_per_trade_pct=2.0      # risk 2% of $50k = $1,000
)

print(f"Max loss per contract: ${max_loss_per_contract:.2f}")
print(f"Risk budget per trade: ${account_value * 0.02:.2f}")
print(f"Contracts to trade: {contracts}")
# Max loss per contract: $280.00
# Risk budget per trade: $1000.00
# Contracts to trade: 3
```

## Per-position stop loss

Every position needs a rule that forces closure when the loss exceeds a predefined limit:

```python
def check_stop_loss(position: "Position", stop_loss_multiplier: float = 2.0) -> bool:
    """
    Returns True if the position should be closed due to stop loss.
    
    Standard rule: close when loss equals 2× the original credit received.
    E.g., collected $2.20 credit → close if position value rises to $4.40
    (you'd lose $2.20 more than you collected = 2× the premium)
    """
    entry_credit = position.entry_net_credit
    current_value = position.current_net_value
    
    # For short premium: current_value rising means we owe more to close
    loss_threshold = entry_credit * stop_loss_multiplier
    
    if current_value >= loss_threshold:
        print(f"Stop loss triggered: current value ${current_value:.2f} >= threshold ${loss_threshold:.2f}")
        return True
    
    return False
```

## Portfolio-level limits

Individual stops protect single positions. Portfolio limits prevent over-concentration:

```python
def check_portfolio_limits(
    register: dict,
    new_position_max_loss: float,
    account_value: float,
    max_portfolio_risk_pct: float = 15.0,   # max 15% total exposure
    max_concurrent_positions: int = 5
) -> dict:
    """
    Check whether adding a new position would violate portfolio limits.
    
    Returns dict with 'approved' (bool) and 'reason' (str)
    """
    # Check position count
    if len(register) >= max_concurrent_positions:
        return {
            "approved": False,
            "reason": f"At maximum concurrent positions ({max_concurrent_positions})"
        }
    
    # Check total portfolio max loss
    total_max_loss = sum(
        (p.spread_width - p.entry_net_credit) * 100 * p.legs[0].quantity
        for p in register.values()
    )
    total_max_loss += new_position_max_loss
    
    portfolio_risk_pct = (total_max_loss / account_value) * 100
    
    if portfolio_risk_pct > max_portfolio_risk_pct:
        return {
            "approved": False,
            "reason": f"Would bring portfolio risk to {portfolio_risk_pct:.1f}% (max {max_portfolio_risk_pct}%)"
        }
    
    return {
        "approved": True,
        "reason": f"Approved — portfolio risk would be {portfolio_risk_pct:.1f}%"
    }
```

## Hard stop conditions

Beyond individual position stops, some system-level conditions should halt all trading immediately:

```python
def check_hard_stops(
    account_value: float,
    starting_account_value: float,
    max_daily_loss_pct: float = 3.0,     # halt trading if account drops 3% in a day
    max_drawdown_pct: float = 10.0       # halt trading if account is down 10% from start
) -> dict:
    """
    Check system-level hard stop conditions.
    These override all normal trading logic — if triggered, the system halts.
    """
    daily_loss_pct = (starting_account_value - account_value) / starting_account_value * 100
    
    if daily_loss_pct >= max_daily_loss_pct:
        return {
            "halt": True,
            "reason": f"Daily loss limit hit: {daily_loss_pct:.1f}% (max {max_daily_loss_pct}%)"
        }
    
    total_drawdown_pct = (starting_account_value - account_value) / starting_account_value * 100
    
    if total_drawdown_pct >= max_drawdown_pct:
        return {
            "halt": True,
            "reason": f"Maximum drawdown hit: {total_drawdown_pct:.1f}% (max {max_drawdown_pct}%)"
        }
    
    return {"halt": False, "reason": "All clear"}
```

## Common beginner mistakes

**Mistake 1 — Sizing positions by "how much I want to make" rather than "how much I can lose"**  
"I want to make $500 this week, so I'll trade 10 condors." This ignores the max loss. 10 condors at $280 max loss each = $2,800 of risk for $2,200 of potential gain. Define how much you can lose first, then calculate how many contracts that allows.

**Mistake 2 — Not having a stop loss because "it's defined risk anyway"**  
Yes, buying a spread has defined risk. But "defined risk" means you know the maximum — it doesn't mean you should hold to that maximum. A 2× stop (close when you've lost 2× the credit) prevents you from holding a condor with a breached side all the way to expiration and realising the maximum loss every time.

**Mistake 3 — Ignoring portfolio-level concentration**  
Having 10 iron condors on 10 different stocks feels diversified. But if those stocks all fall together in a market crash, all 10 put sides get hit simultaneously. Diversify across uncorrelated underlyings and watch aggregate delta exposure to ensure you're genuinely neutral, not accidentally directionally biased.

---

## Key points

- Position sizing: `risk_per_trade_pct × account_value ÷ max_loss_per_contract = number of contracts`
- Per-position stop: close when current value ≥ entry credit × stop_loss_multiplier (typically 2×)
- Portfolio limits: cap total concurrent positions (5–8 for beginners) and total portfolio max loss (10–15%)
- Hard stop conditions: halt all trading if daily loss or total drawdown exceeds defined thresholds
- Always size for the loss, never for the desired gain

---

*[← Previous lesson: Position Tracking](./L07-position-tracking.md)*  
*[Next lesson: Delta Management →](./L09-delta-management.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
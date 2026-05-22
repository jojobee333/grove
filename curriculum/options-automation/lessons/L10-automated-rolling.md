# Rolling Positions Programmatically — Automating the Roll Decision

**Module**: M04 · Automation in Practice  
**Type**: applied  
**Estimated time**: 25 minutes  
**Claims**: CA10

---

## Think of it this way

Think of an automatic subscription renewal. Your streaming service checks each month: is this subscription still active? Does it meet the renewal criteria (credit card valid, customer still subscribed)? If yes, it renews. If not, it cancels and notifies you.

Automating a position roll is the same logic. The system checks each position every day: does this position meet the roll criteria? (DTE ≤ 7, delta < 0.70, sufficient credit available in the next cycle.) If yes, execute the roll: close the current position and open a new one with the same strategy parameters. If the minimum credit isn't available, don't roll — just close.

This lesson implements that logic. For the manual rolling strategy rationale, review [strategies L06 — Rolling](../../options-strategies/lessons/L06-rolling.md).

---

## The core idea

Rolling a position means simultaneously:
1. Closing the existing position (buy to close all legs)
2. Opening a new position with the same strategy in the next expiration cycle

The critical rule: **only roll for a net credit**. Rolling for a net debit extends a losing trade and accumulates losses. If you can't collect a meaningful credit to roll, accept the close and move on.

## Determining whether to roll

```python
from datetime import date

def should_roll(position: "Position", min_roll_credit: float = 0.50) -> dict:
    """
    Determine whether a position meets the criteria to roll.
    
    Roll when:
    - DTE is at or below the roll threshold (typically 7 days)
    - The position has not yet hit the profit target (if it has, just close)
    - A minimum credit is available for the roll
    
    Args:
        position: Current open position
        min_roll_credit: Minimum net credit required to justify rolling ($0.50 default)
    
    Returns:
        dict with 'should_roll' (bool) and 'reason' (str)
    """
    # Not yet in roll window
    if position.days_to_expiry > 7:
        return {
            "should_roll": False,
            "reason": f"{position.days_to_expiry} DTE — not in roll window yet"
        }
    
    # At profit target — just close, don't roll
    pnl_pct = (position.unrealized_pnl / position.entry_net_credit) * 100
    if pnl_pct >= 50:
        return {
            "should_roll": False,
            "reason": f"At {pnl_pct:.0f}% profit — close for profit, don't roll"
        }
    
    # Check if a roll credit is available (needs live quote — see next section)
    return {
        "should_roll": True,
        "reason": f"In roll window ({position.days_to_expiry} DTE), not yet at target"
    }
```

## Checking available roll credit

Before executing the roll, fetch the potential credit for the next expiry at the same strike width and delta target:

```python
def estimate_roll_credit(
    underlying: str,
    strategy_params: dict,
    current_position: "Position",
    target_dte: int = 45,
    headers: dict = None
) -> float:
    """
    Fetch the estimated credit for rolling to the next cycle.
    
    Returns the net credit available (positive = credit, negative = debit)
    """
    from L03_fetching_option_chain import fetch_option_chain, find_target_expiry, find_target_strike
    
    chain = fetch_option_chain(underlying, headers)
    expiry = find_target_expiry(chain, target_dte=target_dte)
    
    if expiry is None:
        return 0.0  # No suitable expiry available
    
    # Find the same delta targets as the original strategy
    short_put = find_target_strike(chain, expiry, "put", 
                                    target_delta=strategy_params["short_put_delta"])
    short_call = find_target_strike(chain, expiry, "call",
                                     target_delta=strategy_params["short_call_delta"])
    
    if short_put is None or short_call is None:
        return 0.0
    
    # Rough credit estimate: short midpoints minus long spread cost
    put_credit = short_put["mid"]
    call_credit = short_call["mid"]
    long_put_debit = put_credit * 0.3   # Long leg ~30% of short for a 5-wide spread
    long_call_debit = call_credit * 0.3
    
    net_credit = (put_credit + call_credit) - (long_put_debit + long_call_debit)
    return round(net_credit, 2)
```

## Executing the roll

```python
def execute_roll(
    position: "Position",
    new_order: dict,
    headers: dict,
    register: dict
) -> dict:
    """
    Execute a roll: close the existing position, open the new one.
    
    Returns:
        Updated position register after the roll
    """
    print(f"Rolling {position.strategy_name} on {position.underlying}...")
    
    # Step 1: Build the close order (all legs reversed)
    close_legs = []
    for leg in position.legs:
        close_action = "BUY_TO_CLOSE" if leg.action == "SHORT" else "SELL_TO_CLOSE"
        close_legs.append({
            "symbol": leg.symbol,
            "action": close_action,
            "quantity": leg.quantity
        })
    
    close_order = {
        "order_type": "COMBO",
        "time_in_force": "DAY",
        "legs": close_legs,
        "net_price_type": "NET_DEBIT"  # paying to close a short-premium position
    }
    
    # Step 2: Submit the close
    close_order_id = submit_order(close_order, headers)
    close_result = wait_for_fill(close_order_id, headers, max_wait_seconds=120)
    print(f"Closed at net debit ${close_result['avg_fill_price']:.2f}")
    
    # Step 3: Remove old position from register
    del register[position.position_id]
    
    # Step 4: Submit the new position order
    new_order_id = submit_order(new_order, headers)
    new_result = wait_for_fill(new_order_id, headers, max_wait_seconds=120)
    print(f"Opened new position at net credit ${new_result['avg_fill_price']:.2f}")
    
    # Step 5: Register the new position (new Position object would be created here)
    print(f"Roll complete for {position.underlying}")
    return register
```

## The daily roll check loop

```python
def run_daily_roll_check(register: dict, strategy_params: dict, headers: dict) -> None:
    """
    Check all positions for roll eligibility and execute if criteria are met.
    This runs once per trading day, typically at market open.
    """
    for position_id, position in list(register.items()):
        roll_check = should_roll(position)
        
        if not roll_check["should_roll"]:
            print(f"{position.underlying}: {roll_check['reason']}")
            continue
        
        # Check available credit for the roll
        available_credit = estimate_roll_credit(
            underlying=position.underlying,
            strategy_params=strategy_params,
            current_position=position,
            headers=headers
        )
        
        min_credit = strategy_params.get("min_roll_credit", 0.50)
        
        if available_credit < min_credit:
            print(f"{position.underlying}: Roll credit ${available_credit:.2f} < minimum ${min_credit:.2f} — closing instead")
            # Close-only logic would go here
            continue
        
        print(f"{position.underlying}: Rolling — available credit ${available_credit:.2f}")
        # Build and execute the new position order...
        # (new_order construction is the same as the original entry logic)
```

## Common beginner mistakes

**Mistake 1 — Rolling for a net debit to "salvage" a losing trade**  
"The position is under water, but if I roll 60 days out I can collect more credit and eventually recover." This is averaging down on a broken thesis. Every debit roll increases your total capital at risk. If the original thesis is wrong, closing for a defined loss is almost always better than rolling for a debit.

**Mistake 2 — Automating rolls without a minimum credit threshold**  
If you automatically roll any position in the roll window, you'll sometimes roll for $0.05 or even a small debit just because code says "roll at ≤ 7 DTE." The minimum credit check ensures each roll generates meaningful compensation for the additional time and risk of another 45-day cycle.

**Mistake 3 — Not logging every roll with full details**  
A roll is two orders (close + open). Each should be logged: the original entry, the closing fill price, the opening fill price, the net credit/debit for the roll, and the reason it was triggered. Without this log you cannot audit system behaviour or calculate your true P&L across rolling cycles.

---

## Key points

- Roll criteria: ≤ 7 DTE and not yet at profit target and roll credit ≥ minimum
- Always check that a meaningful credit is available before executing a roll
- The roll is two orders: close (buy to close all legs) + open (new position, same strategy, next cycle)
- Never roll for a net debit — accept the loss and close if a credit roll isn't available
- Log every roll with both the close and open fill details for auditing

---

*[← Previous lesson: Delta Management](./L09-delta-management.md)*  
*[Next lesson: Backtesting →](./L11-backtesting.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
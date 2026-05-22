# Position Tracking — Monitoring Open Positions

**Module**: M03 · Position Management and Risk  
**Type**: applied  
**Estimated time**: 22 minutes  
**Claims**: CA07

---

## Think of it this way

Imagine you own several rental properties. You need to know, at any moment: which properties are rented, at what monthly rate, and what the current market value is compared to what you paid. You check in every month (or more often if you're active).

A position register is that property ledger for your automated options system. For each open position, it tracks what you own, what you paid (entry credit or debit), what it's worth right now (mark-to-market), and what the key risk metrics (delta, theta, DTE) currently are.

Without this register, your system is flying blind — it can't make exit decisions, check risk limits, or verify that positions match what you think you hold.

---

## The core idea

A position register is a data structure that tracks every open position with:
- **Identity**: what contract(s), position size, entry date
- **Entry data**: entry credit/debit, entry Greeks
- **Current data**: current mark-to-market value, current Greeks, DTE
- **P&L**: unrealized gain/loss vs. entry

The register is updated by polling the broker API at regular intervals (every 1–5 minutes during market hours).

## The position data structure

```python
from dataclasses import dataclass, field
from datetime import date
from typing import List, Optional

@dataclass
class OptionLeg:
    symbol: str                 # e.g., "SPY_240620P440"
    action: str                 # "LONG" or "SHORT"
    quantity: int               # number of contracts
    entry_price: float          # per-share price at entry
    current_price: float        # current mark-to-market per share
    delta: float                # current delta
    theta: float                # current theta (daily decay)
    vega: float                 # current vega


@dataclass 
class Position:
    strategy_name: str          # e.g., "iron_condor"
    underlying: str             # e.g., "SPY"
    entry_date: date
    expiration: date
    legs: List[OptionLeg]
    entry_net_credit: float     # total credit received at entry (per share)
    position_id: str            # unique identifier
    
    @property
    def current_net_value(self) -> float:
        """Current market value of the position (positive = we owe money to close)."""
        total = 0.0
        for leg in self.legs:
            multiplier = -1 if leg.action == "SHORT" else 1
            total += multiplier * leg.current_price
        return total
    
    @property
    def unrealized_pnl(self) -> float:
        """Unrealized P&L per share. Positive = gain."""
        return self.entry_net_credit - self.current_net_value
    
    @property
    def unrealized_pnl_dollars(self) -> float:
        """Unrealized P&L in dollars (assumes 100-share contracts)."""
        return self.unrealized_pnl * 100 * self.legs[0].quantity
    
    @property
    def days_to_expiry(self) -> int:
        return (self.expiration - date.today()).days
    
    @property
    def portfolio_delta(self) -> float:
        """Net delta exposure of this position."""
        total_delta = 0.0
        for leg in self.legs:
            multiplier = -1 if leg.action == "SHORT" else 1
            total_delta += multiplier * leg.delta * leg.quantity * 100
        return total_delta
    
    @property
    def portfolio_theta(self) -> float:
        """Net daily theta for this position (positive = collecting decay)."""
        total_theta = 0.0
        for leg in self.legs:
            multiplier = -1 if leg.action == "SHORT" else 1
            total_theta += multiplier * leg.theta * leg.quantity * 100
        return total_theta
```

## Updating the register from the broker API

```python
import requests

def refresh_position(position: Position, headers: dict) -> Position:
    """
    Update a position's current prices and Greeks from the broker API.
    Returns the updated position.
    """
    for leg in position.legs:
        response = requests.get(
            f"https://api.example-broker.com/v1/quotes/{leg.symbol}",
            headers=headers
        )
        
        if response.status_code != 200:
            print(f"Warning: Could not refresh {leg.symbol} — skipping")
            continue
        
        quote = response.json()
        
        # Use midpoint for current price
        leg.current_price = (quote["bid"] + quote["ask"]) / 2
        leg.delta = quote["delta"]
        leg.theta = quote["theta"]
        leg.vega = quote["vega"]
    
    return position


def refresh_all_positions(register: dict, headers: dict) -> dict:
    """
    Refresh all positions in the register. register is a dict keyed by position_id.
    """
    for position_id, position in register.items():
        try:
            register[position_id] = refresh_position(position, headers)
        except Exception as e:
            print(f"Error refreshing position {position_id}: {e}")
    
    return register
```

## Worked example — printing a position summary

```python
def print_position_summary(position: Position) -> None:
    print(f"\n{'='*50}")
    print(f"Strategy: {position.strategy_name} on {position.underlying}")
    print(f"Expiry: {position.expiration} ({position.days_to_expiry} DTE)")
    print(f"Entry credit: ${position.entry_net_credit:.2f}/share")
    print(f"Current value: ${position.current_net_value:.2f}/share")
    print(f"Unrealized P&L: ${position.unrealized_pnl_dollars:+.2f}")
    print(f"Portfolio delta: {position.portfolio_delta:+.1f}")
    print(f"Daily theta: ${position.portfolio_theta:+.2f}")
    
    # Check management thresholds
    pnl_pct = position.unrealized_pnl / position.entry_net_credit * 100
    print(f"P&L as % of max profit: {pnl_pct:.1f}%")
    
    if pnl_pct >= 50:
        print("⚡ ACTION: At 50% profit target — consider closing")
    if position.days_to_expiry <= 7:
        print("⚡ ACTION: Under 7 DTE — close to avoid gamma risk")
```

## Common beginner mistakes

**Mistake 1 — Treating broker account positions as the ground truth**  
The broker's account positions page is the ultimate source of truth — but polling it too frequently hits rate limits, and it can have slight delays. Keep a local position register that's updated regularly, but reconcile it against the broker account at start of day and end of day to catch any discrepancies.

**Mistake 2 — Using the last traded price for P&L calculations**  
Options don't trade constantly. The `last` price might be from 30 minutes ago when the underlying was $5 away. Always use the midpoint of the current bid and ask for mark-to-market calculations.

**Mistake 3 — Not tracking entry data alongside current data**  
If you only store the current price, you can't calculate P&L. Store both entry credit/debit and current mark-to-market from the moment you open the position. Update only the current side; never overwrite the entry data.

---

## Key points

- A position register tracks every open position: identity, entry data, current mark-to-market, Greeks
- `unrealized_pnl = entry_credit − current_net_value` for short premium strategies
- Update the register by polling current bid/ask midpoints for each leg
- Track `days_to_expiry`, `portfolio_delta`, and `portfolio_theta` as computed properties
- Reconcile the local register against the broker account daily to catch discrepancies

---

*[← Previous lesson: Executing Multi-Leg Orders](./L06-executing-multi-leg-orders.md)*  
*[Next lesson: Risk Management →](./L08-risk-management.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
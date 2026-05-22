# Executing Multi-Leg Orders — Spreads and Combinations

**Module**: M02 · Signal Generation and Order Execution  
**Type**: applied  
**Estimated time**: 25 minutes  
**Claims**: CA06

---

## Think of it this way

Imagine you're buying a car and a warranty together as a package deal. You want both — or neither. You don't want to accidentally buy the car but miss the warranty because that desk was busy. The dealer offers a combined package price: $35,000 for the car and warranty together.

A multi-leg order works the same way. You're buying/selling a package (iron condor = four contracts). You specify the net price for the whole package. The broker fills all four legs together — or none of them. You never end up with half an iron condor by accident.

---

## The core idea

A multi-leg order (also called a combo order or spread order) submits all legs of a multi-contract strategy simultaneously as a single instruction to the broker. The key property: **all legs fill together or none fill**.

This eliminates leg risk — the scenario where one leg fills and the other(s) don't, leaving you with an unintended naked or partially-hedged position.

## Assembling a complete iron condor order

Step 1: Fetch the chain and select strikes (L03)  
Step 2: Calculate the net credit you want  
Step 3: Assemble the combo order and submit  
Step 4: Monitor and handle the fill

```python
import requests
import os
import time

def build_iron_condor_order(
    short_put_symbol: str,
    long_put_symbol: str,
    short_call_symbol: str,
    long_call_symbol: str,
    quantity: int,
    net_credit: float
) -> dict:
    """
    Assemble an iron condor as a combo order dict.
    
    All prices represent per-share amounts (multiply by 100 for contract value).
    net_credit: minimum credit per share to accept (e.g., 2.20 = $220 per condor)
    """
    return {
        "order_type": "COMBO",
        "time_in_force": "DAY",
        "legs": [
            {
                "symbol": short_put_symbol,
                "action": "SELL_TO_OPEN",
                "quantity": quantity
            },
            {
                "symbol": long_put_symbol,
                "action": "BUY_TO_OPEN",
                "quantity": quantity
            },
            {
                "symbol": short_call_symbol,
                "action": "SELL_TO_OPEN",
                "quantity": quantity
            },
            {
                "symbol": long_call_symbol,
                "action": "BUY_TO_OPEN",
                "quantity": quantity
            }
        ],
        "net_price": net_credit,
        "net_price_type": "NET_CREDIT"
    }


def submit_order(order: dict, headers: dict) -> str:
    """
    Submit an order to the broker API. Returns order_id.
    Raises on failure.
    """
    response = requests.post(
        "https://api.example-broker.com/v1/orders",
        headers=headers,
        json=order
    )
    
    if response.status_code not in (200, 201):
        raise Exception(f"Order submission failed: {response.status_code} — {response.text}")
    
    data = response.json()
    return data["order_id"]
```

## Monitoring fill status and handling partial fills

After submitting, you must poll the order status. Options combo orders typically fill within seconds if the limit price is reasonable — but not always.

```python
def wait_for_fill(order_id: str, headers: dict, 
                   max_wait_seconds: int = 120,
                   poll_interval: int = 10) -> dict:
    """
    Poll order status until filled, cancelled, or timeout.
    
    Returns:
        Final order status dict
    Raises:
        Exception if order is rejected or times out
    """
    elapsed = 0
    
    while elapsed < max_wait_seconds:
        response = requests.get(
            f"https://api.example-broker.com/v1/orders/{order_id}",
            headers=headers
        )
        status = response.json()
        
        if status["fill_status"] == "FILLED":
            filled_credit = status["avg_fill_price"]
            print(f"Order {order_id} filled at ${filled_credit:.2f} net credit")
            return status
        
        elif status["fill_status"] == "REJECTED":
            raise Exception(f"Order {order_id} rejected: {status.get('rejection_reason')}")
        
        elif status["fill_status"] in ("PENDING", "WORKING"):
            print(f"Order {order_id} still pending ({elapsed}s elapsed)...")
            time.sleep(poll_interval)
            elapsed += poll_interval
        
        else:
            raise Exception(f"Unexpected fill status: {status['fill_status']}")
    
    # Timeout — cancel the order
    print(f"Order {order_id} timed out after {max_wait_seconds}s — cancelling")
    cancel_order(order_id, headers)
    raise Exception(f"Order {order_id} did not fill within {max_wait_seconds}s")


def cancel_order(order_id: str, headers: dict) -> None:
    """Cancel a pending order."""
    requests.delete(
        f"https://api.example-broker.com/v1/orders/{order_id}",
        headers=headers
    )
```

## Working the limit price

If the order doesn't fill at the midpoint, the standard approach is to "work" the price — gradually adjusting toward the unfavorable side every 30–60 seconds:

```python
def submit_with_price_improvement(order: dict, headers: dict,
                                    original_credit: float,
                                    min_credit: float,
                                    step: float = 0.05) -> dict:
    """
    Try to fill at the midpoint, then work down to min_credit if needed.
    
    Args:
        original_credit: Starting limit price (midpoint)
        min_credit: Minimum acceptable credit (stop working below this)
        step: Amount to reduce credit per attempt (e.g., $0.05)
    """
    current_credit = original_credit
    
    while current_credit >= min_credit:
        order["net_price"] = round(current_credit, 2)
        order_id = submit_order(order, headers)
        
        try:
            return wait_for_fill(order_id, headers, max_wait_seconds=60)
        except Exception as e:
            if "timed out" in str(e):
                # Reduce credit and try again
                current_credit -= step
                print(f"Not filled. Trying at ${current_credit:.2f}...")
            else:
                raise
    
    raise Exception(f"Could not fill at or above minimum credit ${min_credit:.2f}")
```

## Common beginner mistakes

**Mistake 1 — Sending legs as separate individual orders**  
"I'll place the short put first, wait for it to fill, then place the short call." This is legging in. Between your first and second fill, the market can move significantly. You're exposed to directional risk with only half your hedge in place. Always use combo orders for multi-leg strategies.

**Mistake 2 — Not cancelling unfilled orders before the market closes**  
If you submitted a DAY order and it didn't fill, DAY orders expire at close. But if you submitted a GTC order and it didn't fill, it remains open the next day when market conditions may have completely changed. Always reconcile open orders at end of day in your system.

**Mistake 3 — Assuming a submitted order is a filled position**  
Your signal fired, your order was submitted, your system records a new position. But the order status is "PENDING" — it hasn't filled yet. If the market moves away before it fills and the order is cancelled, your system incorrectly believes it holds a position it doesn't. Always confirm fill status before updating the position register.

---

## Key points

- Multi-leg (combo) orders fill all legs together or none — this prevents leg risk
- Build orders with explicit leg definitions: symbol, action (BUY_TO_OPEN / SELL_TO_OPEN), quantity
- Specify net credit/debit for the entire combo, not individual leg prices
- Poll order status after submission; handle filled, pending, rejected, and timeout states
- Work the limit price from the midpoint toward the unfavorable side if not filling immediately

---

*[← Previous lesson: Order Types](./L05-order-types.md)*  
*[Next lesson: Position Tracking →](./L07-position-tracking.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
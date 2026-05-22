# Order Types for Options — Market, Limit, and Complex Orders

**Module**: M02 · Signal Generation and Order Execution  
**Type**: core  
**Estimated time**: 20 minutes  
**Claims**: CA05

---

## Think of it this way

Imagine buying a rare painting at auction. You could shout "I'll pay whatever it takes!" (market order) — you'll definitely get the painting, but the final price might be shocking. Or you could say "I'll pay up to $5,000" (limit order) — you might not get it if the bidding goes higher, but you'll never overpay.

For options with wide bid-ask spreads, using a market order is like the first option — guaranteed fill, but often at a terrible price. Limit orders at the midpoint give you control. The risk is that your order might not fill if the market moves away from your limit — but for options, that's almost always the better trade-off.

---

## The core idea

For stock traders, the difference between market and limit orders is usually small — stocks often have $0.01 spreads. For options, the bid-ask spread can be $0.10–$0.50 wide or more. On 10 contracts, a $0.30 wide spread means $300 in immediate slippage if you use a market order.

**Rule**: Never use market orders for options. Always use limit orders.

## The three order types you need

### Market order

- **What it does**: Fill immediately at whatever price the market offers
- **For options**: Almost always a mistake. You'll fill at the ask (when buying) or bid (when selling), giving up the full spread as immediate loss
- **When to use**: Only in true emergencies when you need an immediate fill at any cost (e.g., closing a position during a fast market that's moving against you rapidly)

### Limit order

- **What it does**: Fill only at your specified price or better
- **For options**: The standard. Set your limit price at the midpoint (`(bid + ask) / 2`)
- **Practical issue**: The midpoint may not fill immediately. A common approach: start at the midpoint, then "work" the order by adjusting toward the unfavorable side every 30–60 seconds until filled

```python
def calculate_limit_price(bid: float, ask: float, aggression: float = 0.0) -> float:
    """
    Calculate a limit price for an options order.
    
    Args:
        bid: Current bid price
        ask: Current ask price
        aggression: 0.0 = midpoint (least aggressive)
                    1.0 = full spread (most aggressive, guarantees fill)
                    Use 0.1-0.3 to slightly favor fill probability
    
    Returns:
        Limit price rounded to nearest $0.01
    """
    midpoint = (bid + ask) / 2
    spread = ask - bid
    limit = midpoint + (aggression * spread / 2)
    return round(limit, 2)

# Example: SPY call with bid $1.20, ask $1.40
limit = calculate_limit_price(bid=1.20, ask=1.40, aggression=0.0)
print(f"Limit price: ${limit}")  # Limit price: $1.30 (midpoint)
```

### Complex (combo) order

- **What it does**: Submits multiple legs as a single order — the broker only fills if all legs can be filled simultaneously
- **Why it matters**: For spreads and condors, you don't want one leg to fill and the other to fail. That's called **leg risk** — you end up with a partial position that has different (often worse) risk than the strategy you intended
- **The net debit/credit**: You specify the total net price for the entire spread, not prices for individual legs

```python
# Iron condor as a complex order (pseudocode)
combo_order = {
    "order_type": "combo",
    "legs": [
        {"symbol": "SPY_240620P440", "action": "SELL", "quantity": 1},  # short put
        {"symbol": "SPY_240620P435", "action": "BUY",  "quantity": 1},  # long put
        {"symbol": "SPY_240620C462", "action": "SELL", "quantity": 1},  # short call
        {"symbol": "SPY_240620C467", "action": "BUY",  "quantity": 1},  # long call
    ],
    "net_credit": 2.20,       # we want at least $2.20 credit for all 4 legs together
    "limit_type": "net_credit",
    "time_in_force": "DAY"    # cancel if not filled by end of day
}
```

## Placing a limit order via API

```python
def place_limit_order(symbol: str, action: str, quantity: int, 
                       limit_price: float, headers: dict) -> dict:
    """
    Place a single-leg limit order.
    
    Args:
        symbol: Option contract symbol (e.g., "SPY_240620C462")
        action: "BUY" or "SELL"
        quantity: Number of contracts
        limit_price: Limit price per share (will be multiplied by 100 internally by broker)
        headers: Auth headers
    
    Returns:
        Order confirmation dict with order_id
    """
    import requests
    
    order_payload = {
        "symbol": symbol,
        "action": action,
        "quantity": quantity,
        "order_type": "LIMIT",
        "limit_price": limit_price,
        "time_in_force": "DAY"
    }
    
    response = requests.post(
        "https://api.example-broker.com/v1/orders",
        headers=headers,
        json=order_payload
    )
    
    if response.status_code not in (200, 201):
        raise Exception(f"Order failed: {response.status_code} — {response.text}")
    
    confirmation = response.json()
    print(f"Order placed: {confirmation['order_id']} — status: {confirmation['status']}")
    return confirmation
```

## Time in force

Every order must specify how long it remains active if not immediately filled:

- **DAY**: Cancel at end of the trading day if not filled (most common for options)
- **GTC** (Good Till Cancelled): Remains active until filled or manually cancelled
- **IOC** (Immediate or Cancel): Fill immediately or cancel entirely

For automated systems, **DAY** is almost always correct. GTC orders can become stale — market conditions change and you might forget an order is sitting open.

## Common beginner mistakes

**Mistake 1 — Using market orders because "I want to make sure I get filled"**  
The guarantee of a market order fill comes with a real cost: you fill at the worst available price. On a $0.40 wide spread over 5 contracts, that's $200 in immediate slippage. Use limit orders at the midpoint and work the price toward the ask if needed.

**Mistake 2 — Placing separate single-leg orders instead of combo orders for spreads**  
If you submit the short put and then the short call as two separate orders, there's a window where only one leg is filled. That's called legging in — and it leaves you with naked exposure while waiting for the second leg. Always use combo orders for multi-leg strategies.

**Mistake 3 — Not checking order status after placing**  
Placing an order doesn't mean it fills. Your system must check the order status (pending, filled, partially filled, rejected) and handle each case. An order that was silently rejected leaves your system thinking it has a position that doesn't actually exist.

---

## Key points

- Never use market orders for options — the wide bid-ask spread makes slippage significant
- Limit orders at the midpoint are the standard; work toward the ask if not filling
- Complex (combo) orders submit all legs simultaneously, preventing leg risk
- Always specify time in force — DAY is correct for most automated options strategies
- Check order status after placing; handle filled, pending, and rejected states explicitly

---

*[← Previous lesson: Signal Generation](./L04-signal-generation.md)*  
*[Next lesson: Executing Multi-Leg Orders →](./L06-executing-multi-leg-orders.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
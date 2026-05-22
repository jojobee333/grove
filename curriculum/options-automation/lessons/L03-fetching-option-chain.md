# Fetching and Parsing an Option Chain

**Module**: M01 · The Automation Foundation  
**Type**: applied  
**Estimated time**: 25 minutes  
**Claims**: CA03

---

## Think of it this way

An option chain is like a restaurant menu — but instead of food items, each row is a contract (a specific strike, expiry, call or put combination). The menu has sections: calls on one side, puts on the other, grouped by expiry. Each item lists its price (bid/ask), some nutritional info (delta, IV, open interest), and whether it's available.

Your job as an automated system is to open that menu, filter to the items you're interested in, and read the prices. This lesson is about fetching that menu and navigating it efficiently.

---

## The structure of an option chain

An option chain is a data structure containing all tradeable option contracts for a given underlying, typically organised by:

- **Expiration date** (e.g., 2026-06-20, 2026-07-18)
- **Strike price** (e.g., $440, $445, $450, ..., $470)
- **Type** (call or put)

For each contract, you get:
- `bid`, `ask`, `last` — current market prices
- `volume`, `open_interest` — liquidity indicators
- `delta`, `gamma`, `theta`, `vega` — the Greeks
- `implied_volatility` — the market's IV for this specific contract

## Fetching a chain via API

```python
import requests
import os

def fetch_option_chain(symbol: str, expiration: str) -> dict:
    """
    Fetch the option chain for a given symbol and expiration date.
    
    Args:
        symbol: The underlying ticker (e.g., "SPY")
        expiration: Expiration date in YYYY-MM-DD format (e.g., "2026-06-20")
    
    Returns:
        Dictionary with 'calls' and 'puts' lists, each containing contract data
    """
    headers = {"Authorization": f"Bearer {os.environ['BROKER_API_KEY']}"}
    
    response = requests.get(
        "https://api.example-broker.com/v1/options/chain",
        headers=headers,
        params={"symbol": symbol, "expiration": expiration}
    )
    
    if response.status_code != 200:
        raise Exception(f"Chain fetch failed: {response.status_code} — {response.text}")
    
    return response.json()
```

## Parsing and filtering the chain

A raw chain response may contain hundreds of contracts across many strikes. Most of those are irrelevant to any given strategy. Filtering is essential:

```python
def find_target_strike(chain: dict, side: str, target_delta: float) -> dict:
    """
    Find the option contract closest to a target delta.
    
    Args:
        chain: Full option chain dict with 'calls' and 'puts'
        side: "calls" or "puts"
        target_delta: Desired delta (e.g., 0.30 for a 30-delta call)
    
    Returns:
        The contract dict closest to the target delta
    """
    contracts = chain[side]
    
    # Filter to contracts with meaningful liquidity
    liquid = [c for c in contracts if c["open_interest"] > 100 and c["bid"] > 0.05]
    
    if not liquid:
        raise Exception(f"No liquid contracts found for {side}")
    
    # Find the contract whose delta is closest to our target
    best = min(liquid, key=lambda c: abs(abs(c["delta"]) - target_delta))
    return best
```

## Working example — finding iron condor strikes

Iron condor target: sell 16-delta put and 16-delta call on SPY.

```python
# Fetch the chain
chain = fetch_option_chain("SPY", "2026-06-20")

# Find our target strikes
short_put = find_target_strike(chain, "puts", target_delta=0.16)
short_call = find_target_strike(chain, "calls", target_delta=0.16)

# Calculate the available credit
put_credit = (short_put["bid"] + short_put["ask"]) / 2   # use midpoint
call_credit = (short_call["bid"] + short_call["ask"]) / 2

print(f"Short put: ${short_put['strike']} put — credit: ${put_credit:.2f}, delta: {short_put['delta']:.3f}")
print(f"Short call: ${short_call['strike']} call — credit: ${call_credit:.2f}, delta: {short_call['delta']:.3f}")
print(f"Total credit available: ${(put_credit + call_credit):.2f} per share")
```

Sample output:
```
Short put: $440.0 put — credit: $1.15, delta: -0.162
Short call: $462.0 call — credit: $1.08, delta: 0.158
Total credit available: $2.23 per share
```

## Selecting an expiration programmatically

You don't just want *any* expiry — you want one with the right number of days to expiration (DTE). Most income strategies target 30–45 DTE at entry.

```python
from datetime import datetime, date

def find_target_expiry(available_expirations: list[str], target_dte: int, tolerance: int = 7) -> str:
    """
    Find the expiration closest to target DTE.
    
    Args:
        available_expirations: List of "YYYY-MM-DD" strings from the chain
        target_dte: Desired days to expiration (e.g., 30)
        tolerance: Accept expiries within ±tolerance days (default 7)
    
    Returns:
        Best matching expiration date string
    """
    today = date.today()
    best = None
    best_diff = float("inf")
    
    for exp_str in available_expirations:
        exp_date = datetime.strptime(exp_str, "%Y-%m-%d").date()
        dte = (exp_date - today).days
        diff = abs(dte - target_dte)
        
        if diff < best_diff and diff <= tolerance:
            best_diff = diff
            best = exp_str
    
    if best is None:
        raise Exception(f"No expiration found near {target_dte} DTE (±{tolerance} days)")
    
    return best
```

## Common beginner mistakes

**Mistake 1 — Parsing the chain into a list and iterating to find strikes**  
Fetching a full chain and iterating through all 200+ contracts every time you need a specific strike is slow and wasteful. Build a filtered, indexed version of the chain (e.g., a dict keyed by strike) once after fetching, then look up strikes directly.

**Mistake 2 — Ignoring liquidity filters before selecting strikes**  
If you select the strike closest to 16 delta without filtering for liquidity first, you might get a contract with zero open interest and a $0.50 wide bid-ask spread. Always filter for minimum open interest (>100) and minimum bid before selecting a strike.

**Mistake 3 — Using the last traded price instead of the midpoint**  
The `last` price for an option can be hours or days old if the contract hasn't traded recently. Always use the midpoint of the current bid/ask (`(bid + ask) / 2`) for P&L calculations, signal logic, and limit price estimation.

---

## Key points

- An option chain is a list of all contracts for a given underlying, organised by expiry, strike, and type
- Fetch chains via API; always check status code and handle errors
- Use delta as the strike selector — find the contract whose delta is closest to your target
- Filter for liquidity before selecting: minimum open interest > 100, minimum bid > $0.05
- Use midpoint (`(bid + ask) / 2`) not `last` for current price estimates

---

*[← Previous lesson: Broker API Fundamentals](./L02-broker-api-fundamentals.md)*  
*[Next lesson: Signal Generation Basics →](./L04-signal-generation.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
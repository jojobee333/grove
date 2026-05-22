# Identifying Opportunities — Signal Generation Basics

**Module**: M02 · Signal Generation and Order Execution  
**Type**: core  
**Estimated time**: 22 minutes  
**Claims**: CA04

---

## Think of it this way

Imagine you're a fisherman who only fishes when the conditions are right: the tide is in, the water temperature is within range, and the wind is calm. You don't cast your line every day — you cast it when your checklist is green.

A signal generator is your checklist. It scans the market every morning (or more frequently) and checks: "Are the conditions right to enter a trade?" If yes, it triggers the order executor. If no, it waits and checks again tomorrow.

Good signals are specific, measurable, and automatable. "It feels like a good time to sell a condor" is not a signal. "IV rank > 40 AND SPY is within 2% of its 20-day moving average AND no earnings within 14 days" is a signal.

---

## The core idea

A signal is a set of conditions that, when all true simultaneously, indicate an opportunity to enter a trade. For options, the most useful signals combine:

1. **IV rank** — is premium expensive or cheap relative to recent history?
2. **Directional outlook** — is the underlying trending, ranging, or in a neutral zone?
3. **Event avoidance** — is there an earnings release, dividend, or major event that would invalidate the strategy?

## IV rank: the most important options signal

**IV rank** (IVR) measures where the current IV sits relative to its 52-week range:

$$\text{IVR} = \frac{\text{Current IV} - \text{52-week Low IV}}{\text{52-week High IV} - \text{52-week Low IV}} \times 100$$

An IVR of 0 means IV is at its yearly low. An IVR of 100 means IV is at its yearly high.

```python
def calculate_iv_rank(current_iv: float, iv_52w_low: float, iv_52w_high: float) -> float:
    """
    Calculate IV rank as a percentage (0-100).
    Higher = more expensive options (better for selling premium)
    """
    if iv_52w_high == iv_52w_low:
        return 50.0  # Avoid division by zero; assume neutral
    
    iv_rank = ((current_iv - iv_52w_low) / (iv_52w_high - iv_52w_low)) * 100
    return round(iv_rank, 1)

# Example
current_iv = 0.22    # 22% IV
iv_52w_low = 0.12    # 12% was the yearly low
iv_52w_high = 0.40   # 40% was the yearly high

ivr = calculate_iv_rank(current_iv, iv_52w_low, iv_52w_high)
print(f"IV Rank: {ivr}%")  # IV Rank: 35.7%
```

An IVR of 35.7% means IV is in the lower-middle of its yearly range — conditions are moderate for selling premium (not ideal, but acceptable for some strategies).

## Building a complete entry signal

```python
from datetime import date, timedelta

def check_entry_signal(
    symbol: str,
    current_iv: float,
    iv_52w_low: float,
    iv_52w_high: float,
    price_vs_20d_ma_pct: float,   # % distance from 20-day moving average
    next_earnings_days: int,       # days until next earnings
    min_iv_rank: float = 40.0,
    max_price_deviation_pct: float = 3.0,
    min_earnings_buffer_days: int = 14
) -> dict:
    """
    Check whether entry conditions for an iron condor are met.
    
    Returns:
        dict with 'signal' (True/False), 'reason' (why), and 'iv_rank'
    """
    iv_rank = calculate_iv_rank(current_iv, iv_52w_low, iv_52w_high)
    
    # Condition 1: IV rank must be above minimum
    if iv_rank < min_iv_rank:
        return {
            "signal": False,
            "reason": f"IV rank too low: {iv_rank:.1f}% < {min_iv_rank}% required",
            "iv_rank": iv_rank
        }
    
    # Condition 2: Price must be near its moving average (range-bound)
    if abs(price_vs_20d_ma_pct) > max_price_deviation_pct:
        return {
            "signal": False,
            "reason": f"Price deviation too high: {price_vs_20d_ma_pct:.1f}% vs max {max_price_deviation_pct}%",
            "iv_rank": iv_rank
        }
    
    # Condition 3: No earnings within buffer period
    if next_earnings_days < min_earnings_buffer_days:
        return {
            "signal": False,
            "reason": f"Earnings too close: {next_earnings_days} days (need {min_earnings_buffer_days}+)",
            "iv_rank": iv_rank
        }
    
    # All conditions met
    return {
        "signal": True,
        "reason": f"All conditions met — IV rank {iv_rank:.1f}%, price near MA, no earnings for {next_earnings_days} days",
        "iv_rank": iv_rank
    }
```

## Worked example

```python
result = check_entry_signal(
    symbol="SPY",
    current_iv=0.25,
    iv_52w_low=0.12,
    iv_52w_high=0.42,
    price_vs_20d_ma_pct=0.8,    # SPY is 0.8% above its 20-day MA
    next_earnings_days=45        # No meaningful earnings for 45 days (index ETF)
)

print(result)
# {'signal': True, 'reason': 'All conditions met — IV rank 43.3%, price near MA, no earnings for 45 days', 'iv_rank': 43.3}
```

The signal is green: IV rank is 43.3% (above the 40% minimum), price is barely moving (0.8% from MA), no earnings catalyst. The iron condor entry proceeds.

## Common beginner mistakes

**Mistake 1 — Using a single condition as an entry signal**  
"IV rank > 40 → trade" ignores everything else. A stock with IV rank at 80% might have earnings in three days — exactly the wrong time for a neutral strategy. Always combine IV with at minimum an event calendar check.

**Mistake 2 — Setting signal thresholds too tight**  
If you set IV rank threshold at 60%, you may only get 5–8 valid signals per year for a given underlying. That's not enough sample size to evaluate the strategy. Set thresholds that produce at least 15–20 signals per year per underlying.

**Mistake 3 — Not logging why each signal fired or didn't fire**  
A signal that fires silently is invisible. If the strategy underperforms, you need to know whether the issue was the signal (too many false positives) or the execution. Always log the signal reason — especially rejections — to a file or database for later review.

---

## Key points

- A signal is a set of conditions that, when all true, trigger a trade entry
- IV rank is the most important options signal: IVR = (current IV − 52w low) / (52w high − 52w low) × 100
- Combine IV rank + directional check + earnings avoidance for a complete entry signal
- Set signal thresholds that produce enough signals to be statistically meaningful (15–20+ per year)
- Log all signal decisions (including rejections) for later analysis

---

*[← Previous lesson: Fetching an Option Chain](./L03-fetching-option-chain.md)*  
*[Next lesson: Order Types for Options →](./L05-order-types.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
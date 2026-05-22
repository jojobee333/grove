# Implied Volatility — The Master Lever

**Module**: M02 · Pricing, Volatility, and Time Decay  
**Type**: core  
**Estimated time**: 20 minutes  
**Claims**: C7/C8 (IV section) from Strata synthesis

---

## Think of it this way

Before a hurricane, everyone in the hurricane's path suddenly wants to buy home insurance. The insurance company — knowing a hurricane is coming — raises premiums dramatically. You might normally pay $1,000 for a year of coverage; during hurricane season, that same policy might cost $5,000.

After the hurricane passes (or misses), premiums drop back down — whether or not any damage occurred.

Implied volatility works the same way. Before an earnings announcement, everyone is uncertain whether the stock will soar or crash. Options prices spike because uncertainty is high. Immediately after the announcement (the "hurricane" has passed), uncertainty resolves and IV drops sharply — even if the stock moved in the direction you predicted. This is the "volatility crush."

---

## The core idea

Implied volatility (IV) is the single most important contextual signal for an options trader. It is not a fact about what volatility has been — it is the market's forward-looking consensus about what volatility will be. When IV is high, options are expensive. When IV is low, options are cheap. Every decision to buy or sell premium begins with reading IV relative to its recent history.

## Worked example — the volatility crush trap

AAPL is at $175 with earnings in 2 days. IV is at 80% (very elevated). You buy an ATM call for $8.00, predicting AAPL will beat earnings and pop.

**Earnings happen: AAPL beats estimates and rises to $180.**

You expected to profit. Instead, you might break even or lose:
- The $5 stock gain gives you roughly $4–5 of intrinsic value
- But IV collapses from 80% to 30% after the announcement
- That IV drop wipes out most of the time value you paid for
- Your $8.00 option may now be worth $5.50 despite the stock moving your way

**The lesson**: buying options before earnings means you are fighting the volatility crush. Income sellers (those who sold the call at $8.00) profit from this crush even when the stock moves.

---

## Common beginner mistakes

**Mistake 1 — Thinking "high IV means the stock will definitely move big"**  
IV measures uncertainty — the market's *expectation* of potential movement. A high-IV stock might barely move after the event. The market can be wrong, and often overestimates post-event moves.

**Mistake 2 — Buying calls or puts before earnings hoping to profit from the move**  
This is the most common beginner loss. By the time you buy before earnings, the options are already priced with the expected move baked in. Unless the stock moves *more* than the market expected, the IV crush will reduce your profit or create a loss.

**Mistake 3 — Ignoring IV when selecting strategies**  
The right strategy depends on whether IV is high or low relative to its recent history. Always check IV rank before entering any options trade. This one habit alone will prevent dozens of beginner mistakes.

---

## How IV is derived

The Black-Scholes model takes five inputs and produces a theoretical option price. Implied volatility inverts this process: given the market's current option price, what volatility assumption would the Black-Scholes model need to produce that price? That implied volatility is what you see in the option chain's IV column.

This means IV is entirely determined by the market — it is not a forecast you compute, it is what the collective trading of millions of participants implies about expected future volatility.

## IV as a "cheap/expensive" signal

Two options on different underlyings might both trade at $3.00 per contract, but one might be cheap and the other expensive — because the underlyings have different expected volatilities. IV strips out the underlying price level and lets you compare option prices on an apples-to-apples basis.

Professional traders often quote options in volatility terms (e.g., "IV is at 35") rather than dollar terms because IV captures relative value. For a retail automated trader, you compare current IV against:
- The underlying's historical IV range (IV rank: where is current IV in the past 52 weeks?)
- The underlying's historical realized volatility (is the market overpaying for moves that historically have not occurred?)

## IV expansion and contraction

IV expands when uncertainty increases: before earnings announcements, Fed decisions, major news events. IV contracts after the event resolves — this is called the "volatility crush" or "IV crush." An option bought before earnings will see its IV collapse immediately after the announcement, even if the stock moves in the predicted direction. This is why buying options into earnings is risky even when you correctly predict the direction — the IV crush can overwhelm the directional gain.

For income sellers (short premium strategies like iron condors), high IV is favorable: you collect more premium, and if IV subsequently falls, the position gains value even if the underlying does not move.

## The practical rule

Before entering any short-premium strategy:
1. Check current IV of the underlying
2. Compare to its 52-week range (IV rank)
3. If IV rank is below 30 (IV is relatively low), premium is thin — income strategies are less favorable
4. If IV rank is above 50–70, premium is elevated — income strategies are more favorable

## For automation: reading IV rank from the chain

Broker APIs return the current IV for each contract in the chain. To compute IV rank, your code needs the underlying's 52-week IV high and low (some brokers provide this; others require you to store it yourself):

```python
def iv_rank(current_iv, iv_52_week_low, iv_52_week_high):
    """Returns IV rank as a 0–100 score. Higher = more expensive options."""
    if iv_52_week_high == iv_52_week_low:
        return 50  # insufficient history
    return round((current_iv - iv_52_week_low) / (iv_52_week_high - iv_52_week_low) * 100, 1)

def iv_environment(current_iv, iv_52_week_low, iv_52_week_high):
    rank = iv_rank(current_iv, iv_52_week_low, iv_52_week_high)
    if rank >= 50:
        return 'favorable'   # sell premium
    elif rank >= 30:
        return 'neutral'     # proceed with caution, reduce size
    else:
        return 'unfavorable' # avoid income strategies; consider buying instead
```

Gate all short-premium entries behind an `iv_environment` check. An income strategy entered in a low-IV environment collects thin premium and is quickly underwater when IV expands.

## Key points

- IV is derived by inverting the Black-Scholes model: it is the market's implied volatility assumption at current prices
- High IV = expensive options; low IV = cheap options — independent of absolute premium level
- IV expands before uncertainty events (earnings, Fed); collapses immediately after ("volatility crush")
- Short-premium strategies (iron condors, covered calls) prefer high IV environments
- IV rank (current IV vs. 52-week range) is the practical signal for strategy timing

---

*[Next lesson: Time Decay — Why Theta Accelerates →](./L07-time-decay.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
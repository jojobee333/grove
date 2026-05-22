# Delta — The First and Most Important Greek

**Module**: M03 · The Greeks  
**Type**: core  
**Estimated time**: 20 minutes  
**Claims**: C9 (C9a) from Strata synthesis

---

## Think of it this way

Delta is like a shadow. On a clear day at noon, your shadow is short — it barely moves when you do. At golden hour, your shadow is long — it swings dramatically with every step.

For a deep OTM option, delta is low (the "short shadow") — the option barely responds to stock movement. For a deep ITM option, delta is close to 1.0 (the "long shadow") — it moves almost dollar-for-dollar with the stock. At-the-money is in between.

Another way to think about it: delta tells you how many shares of stock your option is "acting like" right now. An 0.50 delta call on 1 contract is behaving as if you own 50 shares of the stock.

---

## The core idea

Delta (Δ) is the rate of change of an option's price per $1 change in the underlying asset's price. If a call has a delta of 0.40 and the underlying rises by $1, the option price increases by approximately $0.40 ($40 per contract). Delta is the most immediately actionable Greek because it tells you how much you gain or lose on any given underlying move.

## Call and put deltas

- **Call options**: delta ranges from 0 to +1.0
  - Deep OTM call: delta ≈ 0.05 (barely moves when underlying moves)
  - ATM call: delta ≈ 0.50 (moves about $0.50 for each $1 underlying move)
  - Deep ITM call: delta ≈ 0.95 (moves almost like owning stock)
  
- **Put options**: delta ranges from −1.0 to 0
  - Deep OTM put: delta ≈ −0.05
  - ATM put: delta ≈ −0.50
  - Deep ITM put: delta ≈ −0.95

Note: calls and puts with the same strike have deltas that sum to approximately ±1.0 (put-call parity).

## Worked example — delta in action

You hold 2 contracts of a SPY call with delta 0.40. SPY rises by $3.

- Delta per contract: 0.40
- Price change per contract: 0.40 × $3 = **$1.20**
- Price change for 2 contracts: $1.20 × 2 × 100 = **$240 gain**

Now SPY falls by $2.

- Price change per contract: 0.40 × (−$2) = **−$0.80**
- Total change: −$0.80 × 2 × 100 = **−$160 loss**

Note: these are *approximate*. As SPY moved up $3, the delta increased slightly (because of gamma, covered in L09) — so the actual gain is a bit more than $240. As SPY fell, delta decreased slightly — so the loss is a bit less than $160. Delta is a snapshot, not a fixed rate.

**Using delta as a probability shortcut:**  
A 0.20 delta call has roughly a 20% chance of expiring in-the-money. A 0.80 delta call has roughly an 80% chance. When selecting income strategy strikes, this shortcut helps you quickly identify how aggressive or conservative a strike is.

---

## Common beginner mistakes

**Mistake 1 — Thinking delta is fixed**  
Delta changes as the stock price moves. That rate of change is gamma (L09). If you buy a 0.30 delta call and the stock rises sharply, your delta might now be 0.60. The option's sensitivity has increased — this is good if you're long (gains accelerate) and dangerous if you're short (losses accelerate).

**Mistake 2 — Treating the probability interpretation as exact**  
Delta ≈ probability of expiring ITM is a useful approximation, not a precise calculation. Real probability calculations use the actual implied distribution of the stock, not just the Black-Scholes lognormal assumption. Use it as a rough guide.

**Mistake 3 — Ignoring portfolio delta**  
Each individual option has a delta, but what matters for your overall risk is total portfolio delta — the sum across all positions. A portfolio with +100 net delta behaves like owning 100 shares of the underlying. Large directional imbalances can lead to unexpected losses when the market moves.

---

## Delta as probability approximation

Delta at a given strike also approximates the probability that the option will expire in-the-money:
- A 0.30 delta call has roughly a 30% chance of expiring ITM
- A 0.16 delta put has roughly a 16% chance of expiring ITM (approximately 1 standard deviation OTM)

This is why income traders target the "16-delta" short strike: it represents approximately a 1-standard-deviation OTM strike, giving roughly an 84% probability that the option expires worthless — the condition for maximum profit.

The probability interpretation is an approximation — it assumes a lognormal distribution and ignores the "volatility skew" adjustments that real markets apply. But it is a useful first approximation for strike selection.

## Delta for position sizing

Knowing the delta of a position lets you quantify your directional exposure:
- A +0.40 delta call position means you have approximately the same directional sensitivity as owning 40 shares of the underlying
- A collection of short puts with total delta of −0.80 means you have directional exposure equivalent to being short 80 shares

For automation: your position management code should track portfolio delta to ensure you are not inadvertently building large directional bets. An iron condor is designed to be delta-neutral at entry; if the position drifts to a large positive or negative delta, it may need adjustment.

## Delta-neutral strategies

Income strategies (iron condors, iron butterflies, covered calls at ATM strikes) aim for near-zero delta at entry. This means the position does not benefit strongly from the underlying going up or down — it profits from time passage and IV contraction. Delta neutrality is the starting point for "non-directional" trading.

## Key points

- Delta = $change in option price per $1 change in underlying
- Call deltas: 0 to +1; Put deltas: −1 to 0; ATM ≈ ±0.50
- Delta approximates the probability the option expires ITM
- 0.16 delta ≈ 1 standard deviation OTM ≈ 84% probability of expiring worthless
- Portfolio delta = sum of all position deltas; near-zero = non-directional

---

*[Next lesson: Gamma, Theta, Vega — The Supporting Greeks →](./L09-gamma-theta-vega.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
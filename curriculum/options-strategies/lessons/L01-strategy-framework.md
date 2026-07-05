# The Strategy Selection Framework

**Module**: M01 · Strategy Classification and Market Outlook  
**Type**: core  
**Estimated time**: 20 minutes  
**Claims**: CLAIM-S01 from Strata synthesis

---

## Think of it this way

Imagine you're a weather-based food vendor. Before you set up your stall, you ask two questions:
1. **What's the weather going to do?** (Market outlook — direction)
2. **How much can I afford to lose if I'm wrong?** (Risk tolerance)

If you expect sunshine (bullish), you sell ice cream. If rain (bearish), you sell umbrellas. If uncertain but expecting *something* big (high volatility), you sell both. And if you expect a perfectly calm, boring day (neutral), you sell steady staples that profit from foot traffic regardless of direction.

The strategy framework is exactly this: answer "what will the market do?" and "how wrong can I afford to be?" — then look up the right strategy on the map.

---

## Key Terms

This course assumes completion of **options-fundamentals**. Key terms defined there:

- **IV (Implied Volatility)** — Market's expectation of future price movement; high IV = expensive options
- **Delta** — Rate of change in option price per $1 move in the underlying; 5-delta = low probability of profit
- **Premium** — The price paid to buy an option contract
- **Strike price** — The fixed price at which the option can be exercised

---

## The core idea

Before you trade a single options contract, you need to answer two questions: *What do I think the underlying is going to do?* and *How much am I willing to lose if I am wrong?* Every options strategy is an answer to these two questions. Get clear on both before looking at a single strike or expiration.

## Common beginner mistakes

**Mistake 1 — Choosing a strategy based on the premium amount alone**  
"This call is only $0.50 — I'll buy 20 of them!" is strategy selection by price, not by framework. A $0.50 call might be a 5-delta option (delta = rate of change in option price per $1 move in the underlying; low delta = low probability) that needs a massive move to profit. Always choose strategy first (based on outlook + IV), then find the best contract within that strategy.

**Mistake 2 — Ignoring IV when picking directional strategies**  
Buying a long call when IV (implied volatility — the market's expectation of future price movement) is at a 52-week high means you're paying a premium inflated by fear/uncertainty. The stock might go up — but the IV collapse as uncertainty resolves will work against you. If you're bullish in a high-IV environment, a bull call spread (debit spread) is more appropriate than a naked long call.

**Mistake 3 — Using the same strategy regardless of market conditions**  
"I always sell covered calls" or "I always buy puts" is not a strategy — it's a habit. Iron condors work beautifully in high IV, range-bound markets. They get crushed in trending markets. Match strategy to conditions, not the other way around.

---

## The strategy map

Options strategies organize along two axes:

**Axis 1 — Market outlook:**
- Bullish: you expect the underlying to rise
- Bearish: you expect it to fall
- Neutral/range-bound: you expect it to stay within a range
- Volatility: you expect a large move but don't know the direction

**Axis 2 — Risk structure:**
- Defined risk: both maximum gain and maximum loss are fixed at trade entry
- Open-ended risk: losses can grow beyond the initial premium

Most professional retail traders and all well-designed automated systems use defined-risk structures exclusively. The reason is simple: if your maximum loss is capped and known at entry, your position sizing becomes deterministic. You can calculate exactly how many contracts to trade to risk no more than a set dollar amount.

## Why market outlook must include volatility

Beginners focus on direction: "I think AAPL is going up, so I'll buy calls." Professional traders ask a second question: "At what level is implied volatility right now, and does that favour buying or selling?"

If IV is high (elevated relative to historical ranges), options are expensive. Buying expensive options is a headwind — you need the stock to move *more* than the market already expects to profit. In high-IV environments, selling premium (selling covered calls, selling credit spreads) is the structurally advantaged approach.

If IV is low, options are cheap. Buying options costs less and you are not paying up for volatility that is unlikely to materialize. Low-IV environments are better for buying long options.

The complete strategy selection question is: **direction + volatility → strategy.**

## The strategy families

| Market View | IV Environment | Primary Strategy |
|-------------|---------------|-----------------|
| Bullish | Low IV | Long call or bull call spread |
| Bullish | High IV | Covered call (sell OTM call against stock) |
| Bearish | Low IV | Long put or bear put spread |
| Bearish | High IV | Bear call spread (sell credit spread) |
| Neutral | High IV | Iron condor, short strangle (sell premium) |
| Neutral | Low IV | Iron butterfly (careful — limited edge) |
| Volatility (any direction) | Low IV | Straddle or strangle (buy premium) |
| Volatility (any direction) | High IV | Avoid buying volatility — high entry cost |

## The automation angle

This framework is what an automated system uses to select strategies. You encode:
1. An IV measurement function (current IV vs. 52-week range)
2. A trend/direction signal (moving averages, momentum indicators)
3. A strategy lookup table mapping the combination to an approved strategy
4. A position sizing calculator using max loss per trade

The result is a rules-based system that selects and sizes positions without discretion.

## Key points

- Every strategy answers two questions: outlook (direction + volatility) and risk tolerance
- IV level is as important as price direction for strategy selection
- Defined-risk strategies cap your maximum loss at entry — the correct choice for retail traders
- The strategy map: bullish+high IV → income, neutral+high IV → range strategies, any direction+low IV → buy volatility

---

*[Next lesson: Bullish and Bearish Strategies →](./L02-directional-strategies.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
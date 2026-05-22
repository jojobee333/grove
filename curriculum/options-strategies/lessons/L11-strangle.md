# The Strangle — Cheaper Volatility, Wider Breakevens

**Module**: M04 · Volatility Strategies and Automation Hooks  
**Type**: core  
**Estimated time**: 20 minutes  
**Claims**: CLAIM-S05

---

## Think of it this way

A straddle is like booking two connected hotel rooms (one on each side) at the same floor — you pay full price but the rooms are right next door. A strangle is like booking two separate budget rooms on different floors — you pay less, but they're further apart and you need to walk further to "get value" from each.

The strangle's cheaper cost is appealing. But the wider breakevens mean the stock has to make a bigger move before you profit. You're not getting free savings — you're trading cost reduction for a harder-to-hit profit target.

---

## The core idea

The strangle is the cheaper cousin of the straddle. Instead of buying both the call and put at the same at-the-money strike, you buy an OTM call and an OTM put — different strikes, both out of the money. The result: lower cost, but wider breakevens. The stock must make a larger absolute move to profit. Strangles are useful when you want to bet on a large move but want to reduce the premium at risk.

## The structure

- **Buy one OTM call** (strike above current price)
- **Buy one OTM put** (strike below current price, different from call strike)
- Same expiration
- Net cost = call premium + put premium (always a net debit, always cheaper than equivalent straddle)

## P&L at expiration

- **Max profit** = unlimited on the call side; strike_put − (total debit) on the put side
- **Max loss** = total premium paid (if stock closes between the two strikes at expiration)
- **Upper breakeven** = call strike + total debit
- **Lower breakeven** = put strike − total debit

## Worked example — Starbucks (from CLAIM-S05)

- SBUX at $50
- Straddle comparison: $50C + $50P = $5.85 debit = $585 total
- **Strangle**: Buy $52C for $2.20; buy $48P for $2.20; total debit = $4.40 = **$440 per strangle**
- **Upper breakeven** = $52 + $4.40 = **$56.40**
- **Lower breakeven** = $48 − $4.40 = **$43.60**

The strangle costs $145 less per contract than the straddle. But the stock must move to $56.40 or $43.60 (vs. $55.85/$44.15 for the straddle) — a wider required move. You pay less, but need more movement.

## Common beginner mistakes

**Mistake 1 — Choosing a strangle over a straddle just because it's cheaper**  
"The strangle only costs $440 versus $585 — I'll save $145!" But the strangle needs the stock to move to $56.40 or $43.60, while the straddle breaks even at $55.85 or $44.15. You saved money but need the stock to move *further*. Neither is automatically better — choose based on your conviction level about the magnitude of the move, not the price alone.

**Mistake 2 — Selling a short strangle without understanding the unlimited loss risk**  
Selling a strangle (the inverse) looks like a great income strategy: collect premium from two OTM options. But unlike an iron condor, the short strangle has no wings. If the stock makes a massive move, your loss is theoretically unlimited on the call side. Short strangles require margin, experience, and active management — they are not a beginner income strategy.

**Mistake 3 — Not checking the implied move before entering**  
Most brokers and the options chain will display the "expected move" or "implied move" for a stock around an event. If the implied move is ±$7 and you're buying a strangle with $9-wide breakevens, you need an above-expected move to profit. Always compare your breakevens to the implied move before entering a strangle.

---

## Straddle vs. Strangle — choosing the right structure

| Dimension | Straddle | Strangle |
|-----------|----------|----------|
| Cost | Higher ($585) | Lower ($440) |
| Breakevens | Narrower ($44.15 / $55.85) | Wider ($43.60 / $56.40) |
| Profit zone | Starts from a smaller move | Requires a larger move |
| Risk if flat | Higher absolute loss ($585) | Lower absolute loss ($440) |
| Best for | High-conviction big move | Moderate-conviction big move; cost-sensitive |

Neither is universally better. The straddle has a higher probability of at least partial profit on a moderate move; the strangle risks more scenario-wide loss in exchange for lower premium exposure.

## Short strangle — the income version

Just as the straddle can be reversed (short straddle = sell both ATM options for income), the strangle can be reversed into a **short strangle**: sell an OTM call + sell an OTM put. This collects premium and profits from the underlying staying within the two strikes. Unlike the iron condor, a short strangle has no protective wings — losses are theoretically unlimited on the call side. This is a professional/margin-intensive structure not suitable for beginners.

## The same volatility timing rules apply

Everything from L10 applies here:
- Buy strangles when IV is relatively low
- Avoid buying strangles when IV rank is high (especially pre-earnings)
- IV crush will erode strangle value the same way it erodes straddle value

## Key points

- Strangle: buy OTM call + OTM put (different strikes, same expiry) = cheaper than straddle, wider breakevens
- SBUX example: buy $52C + $48P for $4.40 debit; breakevens $43.60 and $56.40; max loss $440
- Straddle vs. strangle: straddle costs more but has narrower breakevens; strangle is cheaper but needs larger move
- Short strangle: inverse structure; collect premium; no wings → theoretically unlimited loss (advanced only)
- Same IV timing rules as straddle — buy in low IV environments, avoid in high IV

---

*[← Previous lesson: The Straddle](./L10-straddle.md)*  
*[Next lesson: Strategies as Code →](./L12-strategies-as-code.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
# Vertical Spreads — Bull Call Spread and Bear Put Spread

**Module**: M03 · Spread Strategies  
**Type**: core  
**Estimated time**: 25 minutes  
**Claims**: CLAIM-S03, CLAIM-S04

---

## Think of it this way

Imagine you're buying a plane ticket. You can buy an open-ended first class seat (long call) — very expensive, unlimited comfort upgrade potential. Or you can buy economy with a pre-negotiated upgrade for a specific leg (bull call spread) — you pay less, you get most of what you wanted, but the upgrade is capped at business class. You can't upgrade to something that doesn't exist.

The vertical spread is the economy-plus-upgrade version of directional options. You pay less to enter, your losses are capped, your profits are capped — but for most trips, capped-but-certain profit is exactly what you need.

---

## The core idea

Naked long options (buying a call or put alone) are simple but wasteful: you pay for delta, time value, and volatility exposure that you may not need. A vertical spread addresses this by selling a farther-out-of-the-money option against your long option. The premium received from the short option reduces your cost of entry. The trade-off: you cap your maximum gain. But for most trades where your profit target is a specific price range — not "to the moon" — this trade-off makes the spread the more capital-efficient structure.

## The bull call spread

**Structure**: Buy a lower-strike call + sell a higher-strike call (same expiration)

You pay a net debit: the cost of the long call minus the credit from the short call.

**P&L at expiration**:
- Max profit = (higher strike − lower strike) − net debit paid = spread width − debit
- Max loss = net debit paid
- Breakeven = lower strike + net debit

**Worked example**:
- Stock at $100
- Buy $100C for $5.00; sell $110C for $2.00; net debit = $3.00
- Max profit = ($110 − $100) − $3.00 = $7.00 per share = **$700 per contract**
- Max loss = $3.00 = **$300 per contract**
- Breakeven = $100 + $3.00 = **$103**

This trade profits if the stock rises from $100 to at least $103 by expiration, with maximum profit if it hits $110 or above.

## The bear put spread

**Structure**: Buy a higher-strike put + sell a lower-strike put (same expiration)

Pay net debit. Profit if stock falls. Equivalent logic to bull call spread but inverted.

**Worked example**:
- Stock at $100
- Buy $100P for $5.00; sell $90P for $2.00; net debit = $3.00
- Max profit = ($100 − $90) − $3.00 = $7.00 = **$700 per contract**
- Max loss = $3.00 = **$300 per contract**
- Breakeven = $100 − $3.00 = **$97**

## Why spreads over naked longs

| Dimension | Long call | Bull call spread |
|-----------|-----------|-----------------|
| Cost | $500 (full premium) | $300 (net debit) |
| Max loss | $500 | $300 |
| Max gain | Unlimited | $700 |
| Break-even | $105 | $103 |
| Capital efficiency | Lower | Higher |
| IV sensitivity (vega) | High | Reduced |

The spread is cheaper, has a lower breakeven, and is less affected by changes in implied volatility (the short leg partially offsets vega risk). The only sacrifice is the unlimited upside of the naked call — which, for a trade with a specific price target, is rarely relevant.

## Common beginner mistakes

**Mistake 1 — Calculating max profit as the spread width alone**  
The max profit of a bull call spread is **spread width minus the debit paid**, not the spread width. Example: a $10-wide spread ($100/$110) for a $3 debit has a max profit of $7, not $10. Forgetting to subtract the debit leads to overestimated P&L expectations.

**Mistake 2 — Thinking "defined risk" means "small risk"**  
A $3 debit may seem small. But $3 × 100 = $300 per contract. Run 10 contracts and you've risked $3,000. Defined risk means you know exactly how much you can lose — not that the amount is trivially small. Still size appropriately.

**Mistake 3 — Forgetting about commissions on two-leg structures**  
Spreads require two fills (one buy + one sell). If your broker charges per-leg commissions, a $3 debit spread may actually cost $3.10–$3.20 after commissions, pushing your breakeven higher and reducing your maximum profit. Always factor commissions into your P&L calculations, especially on lower-priced spreads.

---

## Capital efficiency: why this matters for automation

In an automated system, capital efficiency is not optional — it determines how many positions you can run simultaneously and how granular your position sizing can be. A strategy that requires $500 per position versus $300 per position is 40% more capital-intensive for the same directional exposure. Over a portfolio of 20 positions, the difference is $4,000 in tied-up capital.

Encoding spreads as your default directional structure (rather than naked longs) is one of the most important architectural decisions in an automated options system.

## Key points

- Bull call spread: buy lower call + sell higher call = net debit; capped profit and loss
- Bear put spread: buy higher put + sell lower put = net debit; capped profit and loss
- Max profit = spread width − debit; Max loss = debit paid; Breakeven = long strike ± debit
- Spreads are more capital-efficient than naked longs and less sensitive to IV changes
- For automation: use spreads as the default directional structure to maximize capital efficiency

---

*[← Previous lesson: Rolling](./L06-rolling.md)*  
*[Next lesson: Credit Spreads →](./L08-credit-spreads.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
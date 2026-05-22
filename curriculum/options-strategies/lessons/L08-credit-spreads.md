# Credit Spreads — Collecting Premium with Defined Risk

**Module**: M03 · Spread Strategies  
**Type**: core  
**Estimated time**: 25 minutes  
**Claims**: CLAIM-S03

---

## Think of it this way

Imagine you're an insurance company. Someone wants to insure their car against a catastrophic crash. You think it's very unlikely — but not impossible — that their car gets completely totalled. So you do two things: you sell them the policy (collect the premium) and you buy a reinsurance policy yourself (your long put) to cap your exposure if things go catastrophically wrong.

You collect money upfront. If their car stays fine (stock stays away from your short strike), you keep it. If something bad happens, you're on the hook — but only up to your maximum exposure because of your reinsurance. You're the insurance company, not the reckless driver.

---

## The core idea

Debit spreads (L07) require the stock to move in your favour to profit. Credit spreads flip the model: you collect premium upfront and profit if the stock *stays away* from your short strike. You're selling probability — the chance that the stock will breach a strike that's already out of the money — and collecting money for accepting that defined risk. Used together on both sides, they form the iron condor (L09).

## The bull put spread (credit spread)

**Structure**: Sell a higher-strike put + buy a lower-strike put (same expiration)

You receive a net credit. The short put is your income-generating leg; the long put is your protection against a catastrophic move.

**P&L at expiration**:
- Max profit = net credit received (both puts expire worthless if stock stays above short strike)
- Max loss = (short strike − long strike) − credit = spread width − credit
- Breakeven = short strike − credit

**Worked example**:
- Stock at $100
- Sell $95P for $3.00; buy $90P for $1.00; net credit = $2.00
- Max profit = $2.00 = **$200 per contract** (stock stays above $95)
- Max loss = ($95 − $90) − $2.00 = $3.00 = **$300 per contract** (stock falls below $90)
- Breakeven = $95 − $2.00 = **$93**

This trade profits if the stock stays above $93. It profits maximally if the stock stays above $95. You lose maximally if the stock falls below $90.

## The bear call spread (credit spread)

**Structure**: Sell a lower-strike call + buy a higher-strike call (same expiration)

You receive a net credit. Profit if stock stays below the short call strike.

**Worked example**:
- Stock at $100
- Sell $105C for $3.00; buy $110C for $1.00; net credit = $2.00
- Max profit = $2.00 = **$200 per contract** (stock stays below $105)
- Max loss = ($110 − $105) − $2.00 = $3.00 = **$300 per contract** (stock rises above $110)
- Breakeven = $105 + $2.00 = **$107**

## Common beginner mistakes

**Mistake 1 — Entering credit spreads when IV is low**  
Credit spreads are short-premium strategies. When IV is low, the premium you collect is small, but your maximum loss hasn't changed. The risk/reward becomes even more unfavorable than usual. Always check IV rank before selling credit spreads — ideally IV rank > 30, and optimally > 50 for full-premium environments.

**Mistake 2 — Confusing the breakeven with the short strike**  
"I sold the $95 put, so I'm fine as long as the stock stays above $95" — this is wrong. Your true breakeven is **$95 − $2 credit = $93**. You start losing money when the stock falls below $93, not $95. Many beginners are surprised when a stock dips to $94 and they're already losing money.

**Mistake 3 — Treating credit received as free money**  
A $200 credit on a $5-wide spread feels like free income. But that same spread can lose $300. You need to win this trade 60% of the time just to break even. Credit spreads are not passive income — they require active management, position sizing, and loss rules to be profitable over time.

---

## Credit spreads vs. debit spreads

| Dimension | Debit spread | Credit spread |
|-----------|-------------|--------------|
| Premium flow | Pay (net debit) | Receive (net credit) |
| Profit requires | Stock moves toward long strike | Stock stays away from short strike |
| Best IV condition | Low IV (buying cheap options) | High IV (selling expensive options) |
| Theta effect | Hurts you (time decay works against) | Helps you (time decay works for) |
| Ideal market | Trending (stock needs to move) | Range-bound or trending away from strikes |

## Risk/reward and probability

Credit spreads typically offer risk/reward ratios that appear unfavorable (e.g., risk $3 to make $2). But this apparent disadvantage is offset by probability of profit: the short strike is OTM, so the market has already priced in a high probability that the stock stays away from it. Understanding that credit spreads trade a worse risk/reward ratio for a higher probability of profit is fundamental — it is the core trade-off in any short-premium strategy.

## Theta and IV considerations

Credit spreads benefit from:
1. **Theta decay**: as time passes, option value decays, and the spread narrows toward max profit
2. **IV contraction**: if IV drops after entry, the options lose value faster — your spread closes earlier at profit

Credit spreads are hurt by:
1. **Large underlying moves toward the short strike**
2. **IV expansion**: if IV rises, your spread widens in price, making it harder to close at profit

## Key points

- Bull put spread: sell higher put + buy lower put = net credit; profit if stock stays above short strike
- Bear call spread: sell lower call + buy higher call = net credit; profit if stock stays below short strike
- Max profit = net credit; Max loss = spread width − credit; Breakeven = short strike ± credit
- Credit spreads trade worse risk/reward for higher probability of profit — this is the core trade-off
- Best conditions: high IV (more credit collected), range-bound or trending-away underlying, theta as an ally

---

*[← Previous lesson: Vertical Spreads](./L07-vertical-spreads.md)*  
*[Next lesson: The Iron Condor →](./L09-iron-condor.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
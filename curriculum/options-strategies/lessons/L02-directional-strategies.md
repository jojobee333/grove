# Bullish and Bearish Strategies — The Directional Tier

**Module**: M01 · Strategy Classification and Market Outlook  
**Type**: applied  
**Estimated time**: 25 minutes  
**Claims**: CLAIM-S01 from Strata synthesis

---

## Think of it this way

A directional strategy is like placing a bet on which horse will win — except you can choose how much downside you're willing to accept. Buying a long call is like betting on a horse to win with your full stake at risk. A bull call spread is like betting on a horse to win but also hedging by betting another horse won't win — you cap your winnings, but you also pay less to enter.

Both strategies are bullish. The difference is how much you pay to express that view and how much upside you're willing to sacrifice in exchange for lower cost and lower risk.

---

## The core idea

When you have a directional view — you believe the stock is going up or down — options let you express that view with defined risk and leverage. This lesson covers the primary directional strategies: long calls/puts for simple bets, and vertical spreads and protective structures for risk-managed directional exposure.

## Common beginner mistakes

**Mistake 1 — Buying long calls as a "cheap" way to make stock gains**  
A $2.00 call seems cheap compared to buying 100 shares. But you need the stock to move above your breakeven within a fixed time window — and you're fighting time decay every day. Many beginners lose money on directional calls even when they correctly predicted the stock's direction, simply because the move took too long or wasn't large enough.

**Mistake 2 — Not understanding that spreads have a capped max profit**  
A bull call spread on a stock that triples will not triple your money — it will hit the maximum profit of the spread width minus the debit. If you genuinely believe a stock will make an enormous move, a spread caps you. In that case, a naked long call might be better despite the higher cost. Match the structure to your conviction level.

**Mistake 3 — Buying protective puts without understanding their cost**  
A married put (buy the stock + buy a put for protection) is like buying insurance. It is genuinely useful but comes with a real cost — the premium you pay for the put reduces your net return. Treating it as "free protection" leads to frustration when the stock goes up but your returns underperform due to the ongoing insurance cost.

---

## Bullish strategies

**Long call** — the simplest bullish position:
- Buy a call option; profit if stock rises above strike + premium paid
- Max loss: premium paid (known at entry)
- Max gain: unlimited (theoretically)
- Works best: low IV, strong upward conviction, time to expiration

**Bull call spread** — a defined-risk bullish position:
- Buy a lower-strike call, sell a higher-strike call (same expiration)
- You pay a net debit: the cost of the long call minus premium received from the short call
- Max profit = (spread width) − debit paid
- Max loss = debit paid
- Example: buy $50C for $3.00, sell $55C for $1.00 = net debit $2.00. Max profit = $3.00. Max loss = $2.00. Breakeven = $52.00.
- Works best: moderately bullish (capped upside), any IV level

**Married put** — stock protection:
- Own 100 shares + buy a put option
- The put acts as insurance — if stock falls below the strike, the put covers the loss
- Works best: you want to hold stock long-term but fear a near-term drop

**Collar** — capped risk in both directions:
- Own 100 shares + buy a put + sell a call (the call premium offsets the put cost)
- Both downside AND upside are capped
- Works best: large stock position you want to protect without selling it

## Bearish strategies

**Long put** — the simplest bearish position:
- Buy a put; profit if stock falls below strike − premium paid
- Max loss: premium paid
- Max gain: strike minus zero (stock can go to zero) minus premium
- Works best: low IV, strong downward conviction, quick move expected

**Bear put spread** — defined-risk bearish:
- Buy a higher-strike put, sell a lower-strike put (same expiration)
- Pay net debit. Max profit = spread width − debit. Max loss = debit paid.
- Example: buy $50P for $3.00, sell $45P for $1.00 = net debit $2.00. Max profit = $3.00. Max loss = $2.00. Breakeven = $48.00.
- Works best: moderately bearish, IV-neutral or low

## Comparing the options

| Strategy | Outlook | Risk | IV Preference |
|---------|---------|------|---------------|
| Long call | Strong bullish | Premium paid | Low IV |
| Bull call spread | Moderate bullish | Debit paid | Any |
| Married put | Bullish + protection | Cost of put | Any |
| Long put | Strong bearish | Premium paid | Low IV |
| Bear put spread | Moderate bearish | Debit paid | Any |

## Key points

- Directional strategies choose between full exposure (long calls/puts) and capped exposure (spreads)
- Spreads always cost less than naked longs but also cap your maximum profit
- Protective structures (married put, collar) are for stock holders who want options as insurance
- IV level matters for entries: in high IV, the debit you pay for directional options is higher — reduce size or switch to spread

---

*[← Previous lesson: The Strategy Selection Framework](./L01-strategy-framework.md)*  
*[Next lesson: Neutral and Volatility Strategies →](./L03-neutral-volatility.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
# The Straddle — Betting on a Large Move

**Module**: M04 · Volatility Strategies and Automation Hooks  
**Type**: core  
**Estimated time**: 20 minutes  
**Claims**: CLAIM-S05

---

## Think of it this way

You've heard a company is announcing something big — a merger, a clinical trial result — but you have no idea whether the news is good or bad. You're completely certain there will be a big reaction, just uncertain which way.

A straddle is buying tickets to both the "stock goes up" game and the "stock goes down" game at the same time. You win as long as one outcome is big enough. You lose only if nothing happens and both tickets expire worthless.

The key word is "big enough." The stock must move *past your total cost* in either direction to profit. That's the volatility hurdle. If the market was already pricing in a large move (high IV), your tickets were already expensive — and you need an even bigger move to profit.

---

## The core idea

A straddle is the cleanest volatility bet: buy both sides (call and put) at the same strike, same expiration. If the stock moves significantly in either direction, one leg profits enough to cover both premiums and generate a gain. If the stock stays flat, both legs expire worthless and you lose the full premium. The straddle is purely a bet on magnitude of movement, not direction.

## The structure

- **Buy one ATM call** (at-the-money, strike ≈ current stock price)
- **Buy one ATM put** (same strike, same expiration)
- Net cost = call premium + put premium (always a net debit)

## P&L at expiration

- **Max profit** = unlimited on the call side; stock price − (strike − total debit) on the put side
- **Max loss** = total premium paid (if stock closes exactly at strike)
- **Upper breakeven** = strike + total debit
- **Lower breakeven** = strike − total debit

## Worked example — Starbucks (from CLAIM-S05)

- SBUX at $50
- Buy the $50 call for $2.90; buy the $50 put for $2.95; total debit = $5.85 = **$585 per straddle**
- **Upper breakeven** = $50 + $5.85 = **$55.85**
- **Lower breakeven** = $50 − $5.85 = **$44.15**
- Max loss = $585 (stock closes exactly at $50)

The stock must move more than $5.85 in either direction (11.7% of $50) to produce a profit. If SBUX closes at $60, the call is worth $10, the put expires worthless; net P&L = $10.00 − $5.85 = +$4.15 = +$415 per straddle.

## Common beginner mistakes

**Mistake 1 — Buying straddles right before earnings because "the stock will definitely move"**  
This is the single most common and costly straddle mistake. Yes, the stock will move at earnings. But the option prices have already been inflated (high IV) to price in *exactly* that move. When earnings pass, IV collapses and both options lose value even if the stock moved — because the move was smaller or equal to what the market expected. You need the stock to move *more* than the market expected. Most of the time, it doesn't.

**Mistake 2 — Confusing "big move" with "profitable move"**  
A 5% earnings move might feel large. But if you paid $5.85 for a straddle on a $50 stock, you need a 11.7% move to break even. A 5% move doesn't cut it. Always calculate your breakeven percentages before entering: total debit ÷ stock price = required % move to break even.

**Mistake 3 — Holding a straddle all the way to expiration hoping for recovery**  
Straddles are long vega — they benefit from IV expansion. If IV has fallen after entry and the stock hasn't moved enough, the straddle is losing. Many beginners hold hoping for a last-minute move. But theta decay accelerates near expiration. If your directional view hasn't materialized and IV has collapsed, close the position early rather than letting time decay eat what's left.

---

## The volatility crush trap

The most dangerous scenario for straddle buyers is earnings. Intuitively it seems like a perfect setup: the company is about to report, the stock will definitely move. But here is the trap:

1. IV rises in the days before earnings — option prices inflate
2. You buy the straddle at peak IV
3. Earnings release: stock moves 5%
4. IV collapses immediately after earnings (IV crush)
5. Both options lose value from IV collapse — even the profitable direction may lose net value

**Result**: stock moved, but you still lost money because you paid for volatility that was priced in and then evaporated.

The solution: either buy straddles *before* IV has elevated (early in the cycle, when IV is still relatively low), or trade implied vs. realized volatility explicitly by comparing IV to actual historical moves. Do not buy straddles when IV rank is already high.

## When straddles make sense

Good conditions:
- IV rank is low (options are cheap relative to history)
- A known catalyst is approaching, but IV has not yet risen to price it in
- You have strong directional uncertainty — you believe a large move is coming but don't know which way
- The underlying is entering a historically high-volatility period (e.g., macro events, sector rotation)

Poor conditions:
- IV rank is high (options are expensive — you are selling, not buying)
- The catalyst is already priced in (post-earnings straddle)
- The underlying has been range-bound with decreasing volatility trend

## Key points

- Straddle: buy ATM call + ATM put (same strike, same expiry) = net debit; profit on large moves either way
- SBUX example: buy $50C + $50P for $5.85 debit; breakevens $44.15 and $55.85; max loss $585
- Max loss = total premium paid; occurs if stock is exactly at strike at expiration
- The volatility crush trap: buying straddles during high IV (pre-earnings) often loses money even when the stock moves
- Buy straddles when IV is relatively low; sell straddles (short straddle) when IV is high

---

*[← Previous lesson: The Iron Condor](./L09-iron-condor.md)*  
*[Next lesson: The Strangle →](./L11-strangle.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
# The Iron Condor — Selling Both Sides

**Module**: M03 · Spread Strategies  
**Type**: applied  
**Estimated time**: 25 minutes  
**Claims**: CLAIM-S03, CLAIM-S01

---

## Think of it this way

Imagine you own a bowling alley. Every lane has gutters on both sides. You're betting that the ball stays out of *both* gutters for the entire game. You collect your lane fee upfront and profit as long as the game stays in bounds.

If the ball veers too far left (stock drops too much), you lose on that side. If it veers too far right (stock rises too much), you lose on that side. But if the ball stays in the lane — even wobbling around — you keep your fee.

An iron condor is that bowling alley. You collect a credit from both sides and profit as long as the underlying stays within your range. The wings (your long options) are the guardrails that cap your maximum loss if the ball completely derails.

---

## The core idea

The iron condor combines a bull put spread and a bear call spread on the same underlying and expiration. You sell both sides simultaneously, collecting two credits. The structure profits as long as the underlying stays within the "profit zone" — between the two short strikes — at expiration. It is the primary professional structure for trading range-bound underlyings with elevated implied volatility.

## The structure

- **Lower side (bull put spread)**: Sell a put at a lower strike; buy a put further below it
- **Upper side (bear call spread)**: Sell a call at a higher strike; buy a call further above it
- **Same expiration for all four legs**

Net effect: you collect a credit from both spreads. Your profit zone is the gap between the two short strikes.

## The complete P&L profile

- **Max profit** = total net credit collected (bull put credit + bear call credit)
- **Max loss** = spread width − total credit (on either the put side or call side, whichever is breached — not both simultaneously)
- **Upper breakeven** = short call strike + total credit
- **Lower breakeven** = short put strike − total credit
- **Profit zone** = lower breakeven to upper breakeven

## Worked example — VOO (from CLAIM-S03)

- VOO (Vanguard S&P 500 ETF) at $450
- **Bull put spread**: Sell $440P / Buy $435P — credit $1.00
- **Bear call spread**: Sell $460C / Buy $465C — credit $1.00
- **Total credit** = $2.00 per share = **$200 per condor**
- **Max loss** = $5 (spread width) − $2.00 = $3.00 = **$300 per condor**
- **Lower breakeven** = $440 − $2.00 = **$438**
- **Upper breakeven** = $460 + $2.00 = **$462**
- **Profit zone** = $438 to $462 at expiration

If VOO stays between $438 and $462, the condor expires worthless and you keep $200. If VOO moves outside this range, the breached spread loses up to $300.

## Selecting strikes and probability

The choice of strikes determines your probability of profit and your credit:
- **Closer strikes** (narrow wings) → higher credit, smaller profit zone, lower probability of profit
- **Wider strikes** (wide wings) → lower credit, larger profit zone, higher probability of profit

Most systematic traders target short strikes at 1 standard deviation OTM, which corresponds to roughly 16% probability of each side being breached, implying approximately 68% probability that the stock stays within the profit zone (using the 68-95-99.7 rule of normal distributions).

## Common beginner mistakes

**Mistake 1 — Entering iron condors in low-IV environments**  
In low IV, the premiums are thin. A 5-point-wide iron condor might only collect $0.50 total credit ($50), but can still lose $450. The math only works in your favour when IV is elevated and you can collect $1.50–$2.50+ on the same spread. Iron condors are a high-IV strategy — entering in low IV is entering at the wrong time.

**Mistake 2 — Not accounting for the full bid-ask cost on 4 legs**  
An iron condor has four contracts. Even a $0.05 wide bid-ask spread per leg means $0.20 in total friction per condor. On a $2.00 credit, that's 10% of your income lost to transaction cost before the trade even starts. Always use limit orders near the midpoint of the spread and check that the total credit is still worthwhile after estimated fill costs.

**Mistake 3 — Only managing the breached side and ignoring the other**  
When one side of a condor gets threatened, beginners often close or roll only that side. But the other side has now appreciated (it's still OTM and decaying favorably). Best practice: when closing or rolling a breached side, simultaneously close the winning side to lock in the credit — this reduces total risk and frees capital for a fresh position.

---

## Delta as a targeting metric

Rather than arbitrary strikes, experienced traders use delta to select strikes:
- Target the 15–20 delta for each short strike
- A 16 delta option has approximately 16% probability of expiring ITM
- Running an iron condor at 16 delta on both sides gives approximately 68% probability of full profit

## When to close

The standard management rule for iron condors:
- **Take profit at 50% of maximum credit** — when the spread has decayed to half its initial value, close and redeploy. This captures most of the available theta without the tail risk of holding to expiration.
- **Close the threatened side at 200% of the credit** — if one side doubles in value (from $1 to $2), the position is now at full max loss on that side; close and consider a repair or accept the loss.

## Best market conditions

- High implied volatility (collect more premium)
- Range-bound price action with clear support and resistance
- No large binary events during the trade's life (earnings, FDA, FOMC)
- Liquid underlying (SPY, QQQ, IWM, VOO) — tight bid-ask spreads are critical for a 4-leg structure

## Key points

- Iron condor = bull put spread + bear call spread = net credit; profit if underlying stays in range
- VOO example: sell $440P/$435P + sell $460C/$465C for $2.00 credit; profit zone $438–$462; max loss $300
- Max profit = total credit; Max loss = spread width − credit; Profit zone = between the two short strikes
- Use delta (~15–20 on each side) to select strikes systematically
- Manage at 50% max profit or close threatened side at 200% of credit

---

*[← Previous lesson: Credit Spreads](./L08-credit-spreads.md)*  
*[Next lesson: The Straddle →](./L10-straddle.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
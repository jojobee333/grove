# Expiration, Assignment, and the Sell-to-Close Rule

**Module**: M04 · The Option Chain and Position Management  
**Type**: core  
**Estimated time**: 18 minutes  
**Claims**: C12, C13 from Strata synthesis

---

## Think of it this way

Imagine you rented a car for the week. The right thing to do on Friday is return the car. You don't need to drive the car off a cliff just because you rented it — you can simply return it. The moment you return it, you're done.

Long options work the same way. When you're done with a position — whether it's profitable or not — you simply **sell it back** (sell-to-close). You don't need to "use" the option by exercising it. Selling it back is almost always the better move because it captures both the intrinsic value and any remaining time value.

Exercising early is like driving the rental car off a cliff instead of returning it — technically an option, never the right move.

---

## The core idea

Most retail options traders will never exercise an option. They will buy or sell an option contract, and when they are done with the position, they will close it by doing the opposite transaction: sell what they bought, or buy back what they sold. This is the sell-to-close rule, and understanding why it exists is critical before you trade a single contract — and essential before you write a single line of automation code.

## Worked example — sell to close vs. exercise

You own 1 AAPL $180 call. AAPL is at $190. Expiration is 10 days away. Option is trading at $11.50.

- Intrinsic value: $190 − $180 = $10.00
- Time value remaining: $11.50 − $10.00 = $1.50

**If you exercise now:**  
You receive 100 shares worth $190 and pay $180 = $10 profit per share = **$1,000 total**.

**If you sell-to-close instead:**  
You sell the option for $11.50 per share = **$1,150 total**.

Selling captures the $1.50 of remaining time value that exercising throws away. **You keep $150 more by selling than by exercising** — and you don't need to deal with owning 100 shares of stock.

The rule: always sell-to-close unless you specifically want to own the shares and the dividend argument applies.

---

## Common beginner mistakes

**Mistake 1 — Holding options through expiration "to see what happens"**  
This is how beginners accidentally get assigned 100 shares they can't afford. If your long option expires even $0.01 in-the-money, the OCC automatically exercises it and you own 100 shares of stock the next morning. If you don't have the capital, your broker liquidates the position at a bad price. Always close before expiration.

**Mistake 2 — Thinking "I'll exercise my call and sell the shares immediately for profit"**  
This works, but it's slower, involves more transaction costs, and forfeits remaining time value (see worked example above). There is almost no scenario where exercising and immediately selling is better than just selling the option.

**Mistake 3 — Not checking short positions for assignment risk**  
If you have sold (short) an option that is deep in-the-money, assignment can happen any night — not just at expiration. You could wake up to find you owe 100 shares of stock you didn't plan to deliver. Check all short positions before market open, especially if they moved deep ITM the prior day.

---

## Why you almost never exercise early

When you exercise a call option early, you convert your option into a stock position. The moment you do that, the time value built into the option's price is gone — you receive only the intrinsic value. If the option had $2.00 of intrinsic value and $0.80 of time value remaining, exercising early forfeits that $0.80. You are better off selling the option in the market for $2.80 and capturing both components.

The one exception is deep ITM calls on dividend-paying stocks where the dividend amount exceeds the remaining time value. In that narrow case, exercising early to capture the dividend can be rational. For beginners, the rule is simpler: **sell to close, do not exercise**.

For puts, the calculation is similar. The time value in an ITM put option almost always exceeds the interest income from converting the position to cash early. Sell the put; do not exercise.

## What happens at expiration

The Options Clearing Corporation (OCC) automatically exercises any option that expires with intrinsic value of $0.01 or more. This is called **automatic exercise**. If you are long a call that expires $0.01 ITM, you will receive 100 shares of the underlying — whether you wanted them or not — unless you explicitly instruct your broker not to exercise.

Practical consequence: if you hold options through expiration and you do not have the cash or margin to take on the resulting stock position, your broker may close the position for you, often at an unfavorable price. **Always close options before expiration if you do not intend to own the shares.**

## Assignment — the seller's side

When an option buyer exercises, someone on the other side must fulfill the obligation. The OCC assigns exercised contracts to short option holders randomly from its pool. You cannot predict when you will be assigned on a short option position.

Assignment happens most often when:
- The option is deep in-the-money (high intrinsic value, little time value left)
- Expiration is approaching
- A dividend is imminent (for call sellers)

If you are short a call and get assigned, you must deliver 100 shares at the strike price. If you do not own those shares (uncovered/naked call), you must buy them in the open market at the current price. This is the unlimited-risk scenario for naked short calls.

## The automation implication

For any automated options system, assignment handling is mandatory infrastructure:

1. **On system startup**: check all short option positions for unexpected assignment. The OCC processes assignments overnight; your positions when markets open may differ from what you held at close.
2. **Near expiration**: your position management logic should close or roll short options before they reach expiration, unless your strategy specifically calls for expiration.
3. **Assignment events**: your broker API will report assignment as a position change. Log all such events to your audit trail for review.

If your code assumes your short option positions will remain intact until you choose to close them, you will be caught off-guard by assignment. Build the check in from the start.

## Key points

- Sell to close (do not exercise) is almost always optimal for retail traders — exercising discards time value
- The OCC auto-exercises options with ≥$0.01 intrinsic value at expiration — always close before expiration if you don't want the stock
- Assignment on short options is random; it happens most for deep ITM options near expiration or near dividends
- Automated systems must check for assignment on startup and handle it before processing new signals
- The one rational early-exercise case: deep ITM calls on dividend stocks where dividend > remaining time value

## Go deeper

- [Strata report: options-fundamentals](../../research/options-fundamentals/04-output/report.md)
- [Research source S001](../../research/options-fundamentals/01-sources/web/S001-investopedia-options-basics.md) — exercise and expiry mechanics

---

*[← Previous lesson: Open Interest and Liquidity](./L11-open-interest-liquidity.md)*  
*[Next course: Options Strategies →](../../curriculum/options-strategies/lessons/)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
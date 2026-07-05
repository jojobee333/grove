# What an Option Is — The Asymmetry That Changes Everything

**Module**: M01 · The Options Contract  
**Type**: core  
**Estimated time**: 18 minutes  
**Claims**: C1, C2 from Strata synthesis

---

## Think of it this way

Imagine you want to buy a house listed at $300,000, but you are not sure yet. You pay the owner $3,000 for the **right** to buy the house at $300,000 within the next 30 days. That $3,000 is gone no matter what. If you decide to buy, great — the owner must sell at $300,000. If you decide not to buy, you simply lose the $3,000. The owner collected $3,000 upfront but is now **obligated** to sell to you at that price if you want it.

That is an option. You purchased a **conditional right** without obligation. The seller accepted the **obligation** in exchange for the $3,000 premium.

Replace "house" with "100 shares of stock" and you have a standard US equity option contract.

---

## The core idea

An option contract is not a stock position. It is a conditional right. The buyer purchases the right to do something — buy or sell an asset — without any obligation to actually do it. The seller of that contract accepts the corresponding obligation: if the buyer decides to exercise, the seller must perform. This asymmetry between buyer and seller is the foundational concept of all options trading. Before anything else — before strikes, expirations, Greeks, or strategies — you must understand this distinction.

Two facts follow directly from this structure:

1. **The buyer's maximum loss is the premium paid.** If the buyer never exercises, they simply lose the money they paid for the right. That loss is known at entry and cannot grow.
2. **The seller's risk depends on the contract type.** The seller collects the premium upfront, but if the option is exercised, the seller must deliver or purchase shares at the agreed price — regardless of where the market price has moved.

This is why options sellers must post margin with their broker, and why retail brokers require account approval levels before you can sell options naked.

## The standard contract size

A standard US equity option contract covers exactly 100 shares of the underlying stock. This is a regulatory standardization that has been in place since the Chicago Board Options Exchange opened in 1973. When you see an option quoted at $2.50, the actual cost to buy one contract is $250 (100 × $2.50). When your strategy has a maximum loss of $300 per contract, that is $300 total — not per share.

The 100-share convention means position sizing is always in multiples of 100 shares of underlying exposure. This is relevant for automation: your order management code should always express option quantities in contracts, not shares.

## American-style vs. European-style

US equity options are American-style — they can be exercised at any time before the expiration date. Index options (SPX, NDX) are typically European-style — they can only be exercised at expiration. For retail equity options traders, American-style is the default. The flexibility to exercise at any time before expiration does not mean you should — it is almost always better to sell the option than to exercise it early (covered in L12).

## Worked example

AAPL is trading at $175. You buy one call option (a contract giving you the right to **buy** shares at a fixed price — the full call vs. put distinction is covered in L02) with a strike price of $180, expiring in 30 days, for a premium of $2.00.

- You paid: $2.00 × 100 shares = **$200 total** (one contract = 100 shares)
- Your right: to buy 100 AAPL shares at $180 anytime before expiration
- Your maximum loss: **$200** — the premium you paid, no more

**Scenario A — AAPL rises to $195 before expiration**  
You can now buy at $180 (your strike) and the stock is worth $195. You close the option — you don't need to exercise it. You receive approximately $15 per share in option value. Profit: ($15 × 100) − $200 = **$1,300**.

**Scenario B — AAPL falls to $165**  
Your right to buy at $180 is worthless when the stock is at $165. You let the option expire. You lose **$200** — no more, no less.

The seller of your call collected $200 upfront. If AAPL rises to $195, the seller owes you the $1,300 gain. That is why sellers must post margin.

---

## Why this matters for automation

If you are building an automated options system, the seller-obligation structure means your code must account for the possibility of assignment at any time on short options. A position you sold yesterday that is now in-the-money can be assigned overnight. Your position management logic must check for assignment events on startup and handle them before processing new signals.

## Common beginner mistakes

**Mistake 1 — Thinking you must exercise to make money**  
Most retail traders never exercise their options. When an option is profitable, you simply sell it in the market (sell-to-close). Exercising converts it to stock and discards any remaining time value. You will cover this in L12.

**Mistake 2 — Forgetting the 100× multiplier**  
An option quoted at $2.50 costs $250, not $2.50. Every calculation involving dollars must multiply by 100 — premium paid, profit, maximum loss. This is the most common arithmetic error beginners make.

**Mistake 3 — Confusing risk for buyer vs. seller**  
The buyer's maximum loss is always the premium paid — no more. The seller has theoretically unlimited risk on calls (contracts giving the right to buy shares — if the stock rises infinitely, the seller's loss is unlimited) and large risk on puts (contracts giving the right to sell shares — maximum loss if the stock goes to zero). These are structurally different positions. Never confuse them.

---

## Key points

- An option is a conditional right (buyer) + corresponding obligation (seller) — not a stock ownership position
- The buyer's max loss is always the premium paid; the seller's risk depends on the contract type
- One standard US equity option contract = 100 shares of underlying exposure
- American-style (equity) = exercisable any time before expiration; European-style (index) = expiration only
- The asymmetry is what makes options useful for both protection and income — it is not a quirk, it is the design

## Go deeper

- [Strata report: options-fundamentals](../../research/options-fundamentals/04-output/report.md) — full evidence base
- [Research source S001: Option (finance) — Wikipedia](../../research/options-fundamentals/01-sources/web/S001-option-wikipedia.md)

---

*[Next lesson: Calls and Puts — The Four Basic Positions →](./L02-calls-and-puts.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
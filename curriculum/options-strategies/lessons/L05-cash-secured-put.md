# The Cash-Secured Put — The Mirror of the Covered Call

**Module**: M02 · Income Strategies  
**Type**: core  
**Estimated time**: 20 minutes  
**Claims**: CLAIM-S06

---

## Think of it this way

Imagine you've been watching a particular house in your neighbourhood for years, hoping to buy it at $350,000. You say to the homeowner: "I'll pay you $5,000 today, and in exchange, if you ever decide to sell, you must sell it to me for $350,000." 

You keep the $5,000 no matter what. If they sell, you buy the house at your target price. If they don't sell, you pocketed $5,000 for nothing.

This is a cash-secured put: you agree to buy 100 shares at your chosen strike price, collect the premium upfront, and hold the cash needed to complete the purchase. If the stock drops to your strike, you buy at your target price (and already got paid to wait). If the stock stays above your strike, the put expires worthless and you keep the premium.

---

## The core idea

A cash-secured put is the mirror of the covered call. Instead of selling a call against stock you own, you sell a put against cash you hold. The buyer of the put has the right to sell you 100 shares at the strike price. If the stock stays above the strike, the put expires worthless and you keep the premium. If the stock falls below the strike, you are assigned and must buy 100 shares — at the strike price you chose — using the cash you reserved.

This is both an income strategy and a disciplined way to buy stocks at prices you want.

## The structure

- **Position 1**: Hold cash equal to 100 × strike price (the "cash-secured" part)
- **Position 2**: Sell one put option at your target purchase price

The put you sell gives the buyer the right to sell you 100 shares at the strike. If it expires worthless: you keep the premium. If assigned: you buy the shares at the strike — a price you were already willing to pay — with the premium reducing your effective cost basis.

## The trade example

- Stock: AAPL at $180
- You want to buy AAPL but would prefer to pay $170
- Sell the $170 put for $2.50 premium; hold $17,000 in cash as collateral
- **If stock stays above $170**: put expires worthless → keep $250 premium. Do it again.
- **If stock falls to $165**: put is exercised → you buy 100 shares at $170, but your effective cost is $167.50 ($170 − $2.50 premium). You paid less than the $170 target, and less than anyone who bought the stock when it was $180.

## Why covered call and cash-secured put are equivalent

Put-call parity (one of the foundational relationships in options theory) states that a covered call and a cash-secured put on the same underlying, at the same strike, for the same expiration, have identical profit and loss profiles. They are different structural expressions of the same bet:

- Both profit most when the stock stays in a range or rises slightly
- Both have the same breakeven: stock price − premium (covered call) / strike − premium (CSP)
- Both are hurt by large stock declines below the breakeven
- Both benefit from high IV (more premium) and time decay (theta positive)

The practical difference: the covered call requires owning the stock already; the CSP is used to acquire stock (or collect income while waiting to acquire it).

## Entry conditions

Best conditions for cash-secured puts:
1. **You want to own the stock** at the strike price or lower
2. **IV is elevated** — collect more premium for the same strike
3. **You have the cash reserved** — never sell a put you cannot fund if assigned
4. **You are comfortable owning the stock** — assignment is a real possibility

## Common beginner mistakes

**Mistake 1 — Selling a CSP without the full cash reserved**  
A cash-secured put requires having the full assignment amount in cash (or buying power equivalent). Selling a put and *not* having $18,000 available to buy 100 shares at $180 turns your CSP into a naked put — which has full loss potential and may be rejected by your broker or trigger a margin call. Always check your buying power before selling.

**Mistake 2 — Treating the CSP as "safe" because you want to own the stock**  
Even if you're happy to own the stock, a 40% drop from assignment is not cushioned by a 2% premium. The stock might fall so far that your thesis is broken and you're now holding a large losing position. Willingness to own doesn't eliminate risk — it just changes your frame. Always define the maximum loss you're comfortable with.

**Mistake 3 — Selling CSPs on volatile single stocks instead of ETFs**  
Beginners often sell puts on individual stocks (TSLA, NVDA) for the high premium, not realising how quickly those can drop 30–50%. Start with liquid, diversified underlyings (SPY, QQQ, IWM) where massive single-day drops are less frequent and premiums are still reasonable.

---

## The income use case

If you never want to own the stock, you can still use cash-secured puts as pure income — just roll or close the position before it goes deep ITM. This is more actively managed but generates consistent cash flow when done on liquid underlyings with elevated IV.

## Key points

- CSP: hold cash + sell put at your target price = premium income or stock at a discount
- If put expires worthless: keep premium, repeat. If assigned: buy stock at strike − premium = reduced cost basis
- CSP is structurally equivalent to covered call at same strike and expiration (put-call parity)
- Best for: acquiring stock you want at lower prices, or generating income in cash accounts
- Always have the full cash reserved — selling a put without the cash to be assigned is a naked put (uncovered)

---

*[← Previous lesson: The Covered Call](./L04-covered-call.md)*  
*[Next lesson: Rolling — Managing Active Income Positions →](./L06-rolling.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
# Calls and Puts — The Four Basic Positions

**Module**: M01 · The Options Contract  
**Type**: core  
**Estimated time**: 20 minutes  
**Claims**: C3, C4 from Strata synthesis

---

## Think of it this way

A **call** is a bet that the price will go **up** (you want to "call" the shares in at today's price when they're worth more tomorrow). A **put** is a bet that the price will go **down** (you want to "put" the shares on someone else at today's higher price when they're worth less tomorrow).

There are only two sides to any position: **long** (you paid, you have the right) or **short** (you collected, you have the obligation). Mix two contract types × two sides = four and only four fundamental positions. Everything else in options trading is a combination of these four.

---

## The core idea

There are only two types of options contracts — calls and puts — and only two sides to any position — long (buyer) and short (seller). Combining these two dimensions yields exactly four basic positions. Every multi-leg strategy you will ever trade is a combination of these four positions. Understanding each one's payoff structure is not optional background — it is the minimum vocabulary for reading any strategy description.

## The four positions

### Long call (buy a call)

You pay a premium for the right to buy 100 shares at the strike price before expiration. You want the underlying to rise above the strike plus the premium you paid.

- **Maximum loss**: premium paid (the contract expires worthless)
- **Maximum gain**: theoretically unlimited (underlying can rise indefinitely)
- **Breakeven at expiration**: strike price + premium paid
- **Use**: bullish bet with defined, capped downside

### Short call (sell a call)

You collect a premium and accept the obligation to sell 100 shares at the strike price if the buyer exercises. You want the underlying to stay below the strike.

- **Maximum gain**: premium collected (the contract expires worthless)
- **Maximum loss**: theoretically unlimited (underlying can rise indefinitely above strike)
- **Breakeven at expiration**: strike price + premium received
- **Use**: income collection when you believe the underlying will not rise significantly; requires margin or ownership of the shares (covered call)

### Long put (buy a put)

You pay a premium for the right to sell 100 shares at the strike price before expiration. You want the underlying to fall below the strike minus the premium paid.

- **Maximum loss**: premium paid (the contract expires worthless)
- **Maximum gain**: strike price minus premium paid (achieved if underlying falls to zero)
- **Breakeven at expiration**: strike price − premium paid
- **Use**: bearish bet or portfolio protection (hedge) with defined, capped downside

### Short put (sell a put)

You collect a premium and accept the obligation to buy 100 shares at the strike price if the buyer exercises. You want the underlying to stay above the strike.

- **Maximum gain**: premium collected
- **Maximum loss**: strike price minus premium received (if underlying falls to zero)
- **Breakeven at expiration**: strike price − premium received
- **Use**: income collection when you are willing to buy the stock at the strike price; cash-secured put requires holding cash equal to the full purchase obligation

## Worked examples with real numbers

**Long call — you're bullish on NVDA**  
NVDA is at $100. You buy a $105 strike call for $3.00 premium.  
- You paid: $3 × 100 = **$300**  
- NVDA rises to $115 at expiration → option is worth $10 → you sell for $1,000 → **profit: $700**  
- NVDA stays at $100 → option expires worthless → **loss: $300** (all you can lose)

**Short call — you're neutral and want income**  
NVDA is at $100. You sell a $105 strike call and collect $3.00.  
- You received: **$300** immediately  
- NVDA stays below $105 → call expires worthless → you **keep $300**, done  
- NVDA rises to $120 → you owe the buyer ($120 − $105) × 100 = $1,500 → **loss: $1,200** (after keeping $300)

**Long put — you're bearish on NVDA**  
NVDA is at $100. You buy a $95 strike put for $2.50.  
- You paid: **$250**  
- NVDA falls to $80 → put is worth $15 → you sell for $1,500 → **profit: $1,250**  
- NVDA stays at $100 → put expires worthless → **loss: $250**

**Short put — you're willing to buy NVDA cheaper**  
NVDA is at $100. You sell a $95 strike put and collect $2.50.  
- You received: **$250**  
- NVDA stays above $95 → put expires worthless → you **keep $250**  
- NVDA falls to $75 → you must buy 100 shares at $95, but they're only worth $75 → **loss: $1,750** (net of $250 collected)

---

## Common beginner mistakes

**Mistake 1 — "I sold a call, does that mean I sold my shares?"**  
No. Selling a call means you *wrote* (created) a new contract and collected premium. You are now obligated to sell shares if the buyer exercises. You do not need to own shares to sell a call (though selling without shares is called a "naked call" and requires significant margin — avoid it as a beginner).

**Mistake 2 — Forgetting which side profits from which direction**  
The memory trick: buyers profit from movement; sellers profit from stillness.
- Long call: profits when stock goes UP above breakeven
- Long put: profits when stock goes DOWN below breakeven
- Short call: profits when stock stays BELOW the strike
- Short put: profits when stock stays ABOVE the strike

**Mistake 3 — Assuming "defined risk" means "small risk"**  
A long call has defined risk — maximum loss is the premium paid. But if you buy an expensive contract on a volatile stock, that premium could be $1,000+. "Defined" just means the loss is known at entry. It doesn't mean it's small.

---

## The risk asymmetry

Notice the pattern: buyers have defined, capped maximum loss and asymmetric upside. Sellers have defined, capped maximum gain and asymmetric risk. This is not a temporary market inefficiency — it is the structural design of the instrument. Sellers are compensated for bearing that risk by collecting the premium upfront.

For automation: the seller-side positions (short call, short put) require capital (margin or cash securing) that must be tracked in your position sizing logic. Your system should never create a short position without first verifying available capital.

## Key points

- **Long call**: right to buy at strike; max loss = premium; unlimited upside; breakeven = strike + premium
- **Short call**: obligation to sell at strike; max gain = premium; unlimited loss; breakeven = strike + premium
- **Long put**: right to sell at strike; max loss = premium; max gain = strike − premium; breakeven = strike − premium
- **Short put**: obligation to buy at strike; max gain = premium; max loss = strike − premium; breakeven = strike − premium
- The buyer always has a defined maximum loss; the seller always has a theoretically unbounded or very large maximum loss

## Go deeper

- [Strata report: options-fundamentals](../../research/options-fundamentals/04-output/report.md)
- [Research source S006: Call option — Wikipedia](../../research/options-fundamentals/01-sources/web/S006-call-option-wikipedia.md)
- [Research source S007: Put option — Wikipedia](../../research/options-fundamentals/01-sources/web/S007-put-option-wikipedia.md)

---

*[Next lesson: Strike, Expiration, and Moneyness →](./L03-strike-expiration-moneyness.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
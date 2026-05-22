# Strike, Expiration, and Moneyness

**Module**: M01 · The Options Contract  
**Type**: core  
**Estimated time**: 15 minutes  
**Claims**: C6 from Strata synthesis

---

## Think of it this way

Imagine you're offered a coupon to buy a jacket at a store for $50, valid for 30 days. The jacket currently costs $80 in the store. That coupon has **intrinsic value** — if you used it today, you'd save $30. The coupon is "in the money."

Now imagine the jacket costs $45 right now. Your $50 coupon is worth nothing today — you'd be paying $50 for something selling for $45. It's "out of the money." But the coupon might still have value if you think the jacket price could rise above $50 before your 30-day deadline.

- The $50 price on the coupon → **strike price (K)**
- The 30-day deadline → **expiration date**
- How much the coupon is worth today → **premium** (intrinsic + time value)

---

## The six terms you must know before anything else

Options trading has precise vocabulary. Six terms appear in every strategy description, every chain display, and every API response. Misunderstanding any one of them creates errors that propagate through every calculation and every line of code.

### 1. Strike price (K)

The price at which the option can be exercised — the agreed price for the transaction. The strike is fixed at contract creation and never changes. For a call with strike 150 on AAPL, the buyer can purchase AAPL shares at $150 regardless of the current market price, as long as the option has not expired.

### 2. Expiration date

The last day on which the option can be traded or exercised. US equity options expire on the third Friday of each month for standard options, and every Friday for weekly options. After expiration, the contract ceases to exist. Time to expiration is commonly expressed in days to expiration (DTE) in trading and automation contexts.

### 3. Premium

The market price of one option contract — what you pay to buy it or collect to sell it. Remember: one contract represents 100 shares, so a quoted premium of $2.00 means $200 actual cash changes hands per contract. Premium is not fixed; it changes every second the market is open based on underlying price, time remaining, and implied volatility.

### 4. Intrinsic value

The immediate exercise value of an option. For calls: max(S − K, 0). For puts: max(K − S, 0). If AAPL is at $160 and you hold a call with strike $150, the intrinsic value is $10. If AAPL is at $140, the intrinsic value is $0 — exercising gives you nothing. Intrinsic value cannot be negative.

### 5. Time value (extrinsic value)

Premium minus intrinsic value. This is the probability-weighted value of favorable future moves. An OTM option has zero intrinsic value; its entire premium is time value. At expiration, time value reaches exactly zero — the option is worth only its intrinsic value or expires worthless.

### 6. Moneyness

The relationship between the current underlying price and the strike price:

- **In-the-money (ITM)**: the option has positive intrinsic value. Call is ITM when S > K. Put is ITM when S < K.
- **At-the-money (ATM)**: strike ≈ current underlying price. This is where time value (and delta) is maximized.
- **Out-of-the-money (OTM)**: the option has zero intrinsic value. Call is OTM when S < K. Put is OTM when S > K.

## Worked example — reading one option contract

You see this in a broker's option chain:

> **AAPL Jan 17 $190 Call — Premium: $4.50 — AAPL currently at $185**

Breaking it down:
- Underlying: AAPL
- Expiration: January 17 → **expiration date**; if today is December 1st, that's 47 DTE
- Strike: $190 → **K = $190**
- Type: Call (right to buy)
- Premium: $4.50 → actual cost per contract = $4.50 × 100 = **$450**

**Moneyness check:**
- Stock is at $185, strike is $190
- For a call: ITM when S > K. Here $185 < $190 → this call is **OTM**
- Intrinsic value: max(185 − 190, 0) = **$0** (it's OTM, so zero intrinsic)
- Time value: $4.50 − $0 = **$4.50** (the entire premium is time value)

AAPL would need to rise above $190 before expiration for this call to gain intrinsic value. The $4.50 premium represents the market's estimate of the probability and magnitude of that move.

---

## Common beginner mistakes

**Mistake 1 — Mixing up ITM/OTM for puts vs. calls**  
For calls: ITM = stock is *above* the strike. For puts: ITM = stock is *below* the strike. They are opposite — and beginners often flip them. Use the shortcut: ITM means you could profit *immediately* if you exercised right now. A $190 put is ITM when AAPL is below $190, because you can "put" the shares to someone at $190 when they're worth less.

**Mistake 2 — Thinking a lower premium = a better deal**  
An OTM option is cheaper because it has a lower probability of expiring profitable. A cheaper option is not a better deal — it's a more likely loss. Premium reflects the market's estimate of value.

**Mistake 3 — Forgetting that premium changes every second**  
The premium you see when you look up an option is the current market price. By the time you place your order, it may be different. This is not a glitch — premium is a live market price driven by stock movement, time passing, and volatility changes.

---

## Why moneyness matters for automation

Option chain data in broker APIs is always organized by strike. Your strategy selection code will filter chains by moneyness: "find the 16-delta put" or "get the ATM straddle for this expiration." Understanding moneyness as a continuous spectrum (not just three buckets) is essential for correct filtering.

## Key points

- Strike (K): fixed exercise price — never changes for a given contract
- Expiration: last trading date — expressed as DTE in automation contexts
- Premium: current market price × 100 = actual dollars per contract
- Intrinsic value: max(S−K,0) for calls; max(K−S,0) for puts
- Time value: premium − intrinsic value; reaches zero at expiration
- Moneyness: ITM (positive intrinsic), ATM (strike ≈ underlying), OTM (zero intrinsic)

---

*[Next lesson: Premium Anatomy — Intrinsic Value and Time Value →](./L04-premium-anatomy.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
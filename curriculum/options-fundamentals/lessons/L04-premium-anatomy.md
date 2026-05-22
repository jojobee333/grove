# Premium Anatomy — Intrinsic Value and Time Value

**Module**: M02 · Pricing, Volatility, and Time Decay  
**Type**: core  
**Estimated time**: 18 minutes  
**Claims**: C5 from Strata synthesis

---

## Think of it this way

Imagine you buy a $100 gift card for a restaurant, and you pay $105 for it (it's a hot restaurant, hard to get a reservation). The $100 is the **intrinsic value** — money you'd use the moment you walk in. The extra $5 you paid is the **time value** — you're paying for the possibility of using that reservation at peak times, on future dates, in ways you can't predict yet.

As the gift card's expiration date gets closer, that $5 "time value" shrinks. When it expires, the gift card is worth exactly $100 — its intrinsic value. The time value has reached zero.

Options work the same way. Before expiration, you're always paying at least a little for "the possibility." At expiration, you're paying only for what it's worth right now.

---

## The core idea

Before expiration, any option's premium has two components: intrinsic value and time value. Understanding this decomposition is the key to understanding why options are priced the way they are, why they change in value when the underlying moves, and why they lose value just by the passage of time — even when nothing else changes.

## The decomposition

**Premium = Intrinsic value + Time value**

For a call option:
- **Intrinsic value** = max(S − K, 0), where S is current underlying price and K is the strike price
- **Time value** = Premium − Intrinsic value

For a put option:
- **Intrinsic value** = max(K − S, 0)
- **Time value** = Premium − Intrinsic value

## Examples

**Example 1: Deep ITM call**
- Stock at $100; call with strike $80; premium = $22
- Intrinsic value: max(100 − 80, 0) = $20
- Time value: $22 − $20 = $2
- This option is mostly intrinsic; there is little time value left because it is so deep in the money

**Example 2: ATM call**
- Stock at $100; call with strike $100; premium = $5
- Intrinsic value: max(100 − 100, 0) = $0
- Time value: $5 − $0 = $5
- This option is entirely time value — its full price reflects the probability of favorable moves

**Example 3: OTM put**
- Stock at $100; put with strike $90; premium = $2
- Intrinsic value: max(90 − 100, 0) = $0
- Time value: $2 − $0 = $2
- Entirely time value; would be worthless at expiration if the stock stays above $90

## What happens at expiration

At expiration, time value reaches exactly zero. The premium collapses to only its intrinsic value:
- An ITM option is worth its intrinsic value (exercised or sold for intrinsic value)
- An OTM or ATM option expires worthless (premium = $0)

This is not a coincidence — it is the definition of time value. Time value is the portion of premium that reflects the *possibility* of future favorable moves. When there is no time left, there is no possibility, so time value = 0.

## Common beginner mistakes

**Mistake 1 — Thinking "time value" means the option is overpriced**  
Time value is not inflation — it is fair compensation for the probability of favorable future moves. An OTM option with $3.00 of time value is priced correctly if the probability and magnitude of future moves justify it.

**Mistake 2 — Expecting an ITM option to grow proportionally with the stock**  
If you own a deep ITM call worth $20 ($18 intrinsic + $2 time value) and the stock rises $5, the option does not rise $5 — it rises roughly $4.50 (because time value barely changes). Only delta tells you the precise sensitivity (covered in L08).

**Mistake 3 — Not understanding why OTM options lose all their value**  
An OTM option at expiration is worth $0 — not because anything unusual happened, but because time value always goes to zero and OTM options have no intrinsic value. This is the normal, expected outcome when an OTM option expires without the stock reaching the strike.

---

## Key insight for strategy selection

- **Options buyers** pay time value, which they lose if the underlying does not move favorably
- **Options sellers** collect time value, which decays to zero in their favor as time passes
- Time value is largest for ATM options and smallest for deep ITM or deep OTM options — ATM options have the most "potential" for favorable moves in either direction

## For automation: decomposing premium in position monitoring

When your code monitors open positions, understanding intrinsic vs. extrinsic value tells you *why* a position's P&L changed:

- **Underlying moved but option barely changed** → likely deep OTM; almost all value is extrinsic (time value) that hasn't been affected by the move yet
- **Option lost value and underlying didn't move** → theta decay eroding extrinsic value — the expected outcome for income sellers
- **Option price didn't move proportionally with the underlying** → extrinsic is shrinking as the option goes deep ITM, offsetting intrinsic gains

A premium decomposition function is useful for position health checks:

```python
def decompose_premium(option_price, underlying_price, strike, option_type):
    if option_type == 'call':
        intrinsic = max(underlying_price - strike, 0)
    else:  # put
        intrinsic = max(strike - underlying_price, 0)
    extrinsic = max(option_price - intrinsic, 0)
    return {'intrinsic': round(intrinsic, 2), 'extrinsic': round(extrinsic, 2)}
```

Use this to separate delta-driven P&L (intrinsic changes) from theta/vega-driven P&L (extrinsic changes) in your daily position review.

## Key points

- Premium = intrinsic value + time value (always, before expiration)
- Intrinsic value = max(S−K, 0) for calls; max(K−S, 0) for puts; cannot be negative
- Time value = premium − intrinsic value; reaches exactly zero at expiration
- OTM options have zero intrinsic value — their entire price is time value
- ATM options have the most time value (highest "potential" for moves in either direction)

---

*[Next lesson: How Options Are Priced — The Five Inputs →](./L05-pricing-inputs.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
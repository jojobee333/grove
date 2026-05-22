# Time Decay — Why Theta Accelerates

**Module**: M02 · Pricing, Volatility, and Time Decay  
**Type**: core  
**Estimated time**: 18 minutes  
**Claims**: C8 (theta section) from Strata synthesis

---

## Think of it this way

Think of an option like a gallon of milk. The day you buy it, it has full value. A week before the expiry date it starts to lose value faster. The day it expires, whatever is left is what it's worth — and an OTM option on expiration day is like spoiled milk: worth nothing.

The key difference from milk: option time decay *accelerates* as expiration approaches, just as milk deteriorates faster in its final days. A carton with 30 days left loses value slowly; a carton with 3 days left is racing toward zero.

---

## The core idea

Time value does not erode at a constant rate. It accelerates. An option with 90 days remaining loses its time value slowly in the early weeks, then with increasing speed as expiration approaches. The practical rule: an option loses approximately one-third of its time value in the first half of its life, and two-thirds in the second half. This non-linear decay — captured by the Greek called theta — is the engine of every income strategy and the cost of every directional bet.

## Worked example — watching theta eat your position

You buy an ATM call on SPY for $5.00 with 60 days to expiration. Theta = −$0.07/day.

*Scenario: SPY stays perfectly flat for the next 60 days.*

| Day | Time value remaining | Loss so far |
|-----|---------------------|-------------|
| Day 0 | $5.00 | — |
| Day 15 | ~$4.13 | $0.87 (17%) |
| Day 30 | ~$3.27 | $1.73 (35%) |
| Day 45 | ~$2.05 | $2.95 (59%) |
| Day 55 | ~$1.10 | $3.90 (78%) |
| Day 60 | $0.00 | $5.00 (100%) |

Notice: you lose only 35% in the first 30 days but lose 65% in the last 30 days. The decay rate doubles in the second half of the option's life. If you buy a 30-day ATM option and the stock barely moves for two weeks, you've already lost a significant portion of your premium to theta — even if you're eventually right about the direction.

---

## Common beginner mistakes

**Mistake 1 — Buying long-dated options and thinking you have "plenty of time"**  
Having 90 DTE feels safe but doesn't mean theta isn't working against you from day one. Every day you hold a long option, you're paying rent just to keep the position alive. You must be right about direction, magnitude, and timing.

**Mistake 2 — Not understanding why "buying cheap OTM options" is often a losing strategy**  
A $0.10 OTM option might seem cheap, but it has almost no delta and is mostly time value heading to zero. Unless the stock makes a very large move quickly, theta will eat it before the stock can save you.

**Mistake 3 — Holding short premium positions too close to expiration**  
The flip side: if you're an income seller with short options near expiration, your daily theta income is highest — but so is your gamma risk. A small move in the stock can cause rapid, large losses in the final weeks. The standard rule is to close at 21 DTE or 50% of max credit to avoid this.

---

## Theta: the daily cost of holding an option

Theta (Θ) is the dollar amount an option loses per calendar day, holding all other inputs constant. For a long option, theta is negative — you pay time decay just for holding the position. For a short option, theta is positive — you collect time decay daily.

Examples:
- A long call with theta = −$0.05 loses $0.05 per day ($5 per contract) just by the passage of time
- A short put with theta = +$0.08 gains $0.08 per day if nothing else changes

## The acceleration curve

If theta were linear, a 60-day option would lose 1/60th of its time value per day, every day. It does not work that way. The decay rate is roughly proportional to the square root of time remaining:

| Days remaining | Approximate % of time value lost so far |
|---------------|----------------------------------------|
| 60 days       | Starting point (0% lost) |
| 30 days       | ~29% of time value lost |
| 14 days       | ~52% of time value lost |
| 7 days        | ~66% of time value lost |
| 2 days        | ~82% of time value lost |
| 0 (expiration)| 100% of time value lost |

The last 2–3 weeks of an option's life are where theta decay is steepest.

## Practical implications

**For options buyers**: time is your enemy. You must be right about direction AND timing. An option that is right about direction but takes too long to move there will lose most of its premium to theta before the move happens.

**For options sellers (income strategies)**: time is your ally. You collect premium at entry; theta works in your favor every day. This is why income traders prefer 30–45 DTE at entry — enough time value to collect a meaningful premium, but close enough to expiration that theta is accelerating.

**For automation**: theta decay is the baseline P&L driver for any short-premium position. Your position monitoring code should track the daily theta of each position and compare it against actual P&L changes to detect when IV or delta movement is overwhelming the theta income.

## The "sweet spot" for income traders

The combination of theta acceleration and manageable gamma risk makes the 21–45 DTE window the standard entry range for short-premium strategies like iron condors. The industry-standard rule: enter at 30–45 DTE, close at 50% of max credit received (which typically occurs around 21 DTE). Closing at 21 DTE avoids the highest-gamma period where small underlying moves can cause large, rapid losses.

## Key points

- Time value decays non-linearly — approximately 1/3 lost in the first half of the option's life, 2/3 in the second half
- Theta = daily time decay; negative for long options (cost), positive for short options (income)
- Theta accelerates in the last 2–3 weeks before expiration
- Income sellers prefer 30–45 DTE to balance premium collection vs. gamma risk
- Standard close rule: exit at 50% max credit (around 21 DTE) to avoid peak theta/gamma period

---

*[Next lesson: Delta — The First and Most Important Greek →](./L08-delta.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
# Gamma, Theta, Vega — The Supporting Greeks

**Module**: M03 · The Greeks  
**Type**: core  
**Estimated time**: 22 minutes  
**Claims**: C9b (gamma, theta, vega sections) from Strata synthesis

---

## Think of it this way

If **delta** is your car's current speed (50 mph), then **gamma** is your acceleration (how fast speed is changing — flooring the gas pedal). A high-gamma option is like a car with a powerful engine: small changes in the underlying create large, rapid changes in how fast the option gains or loses value.

**Theta** is fuel consumption — the amount of fuel (time value) you burn just by being on the road, regardless of speed. Your fuel tank empties faster when you're in the final miles (near expiration).

**Vega** is the wind — a headwind if you're a buyer (rising volatility pushes your option's value up), a tailwind if you're a seller (falling volatility makes your short options cheaper, working in your favor).

---

## The core idea

Delta tells you how much you gain or lose on a given underlying move. But delta itself is not constant — it changes as the underlying moves, as time passes, and as volatility shifts. Gamma, theta, and vega measure those changes. Understanding them is the key to understanding *why* a position that looked safe can become dangerous, and why options sellers spend much of their time managing these three forces.

## Gamma — The rate of change of delta

Gamma (Γ) measures how much delta changes for a $1 move in the underlying. If a call has delta 0.40 and gamma 0.05, after a $1 rise in the underlying, the call's new delta is approximately 0.45.

**Why this matters:**
- Long options have *positive* gamma — as the underlying moves in your favor, delta increases, accelerating your gains. As it moves against you, delta decreases, slowing your losses.
- Short options have *negative* gamma — the opposite. If the underlying moves against a short position, delta increases in the wrong direction, compounding the loss.

**Gamma is highest for ATM options near expiration.** This is the critical risk for income sellers in the final weeks before expiry: a small underlying move can cause a large, rapid delta change that quickly produces large losses. This is why the standard rule is to close short positions at 21 DTE — the period before peak gamma risk.

| Scenario | Gamma effect |
|---------|-------------|
| Long ATM call, near expiration | High gamma — large delta swings on small underlying moves |
| Short OTM option, 45 DTE | Low gamma — position is more stable, delta changes slowly |
| Short ATM option, <14 DTE | High gamma — dangerous; position can go from safe to underwater fast |

## Theta — Already covered, now in context

Theta (Θ) was covered in the time decay lesson (L07). Here, place it alongside the other Greeks:

- **Long options**: negative theta (daily cost)
- **Short options**: positive theta (daily income)
- Theta and gamma are natural opposites for short premium positions: you earn theta every day, but you carry gamma risk. The closer to expiration, the more theta you earn — but also the more gamma risk you hold.

**The gamma-theta tradeoff** is the core tension in income trading:
- Far from expiration: low theta income, low gamma risk
- Near expiration: high theta income, high gamma risk
- The 30–45 DTE entry, 21 DTE exit window is designed to harvest theta income while exiting before gamma risk peaks

## Vega — Sensitivity to volatility changes

Vega (V) measures how much an option's price changes for a 1-percentage-point change in implied volatility. If a call has vega = $0.15 and IV rises by 1%, the option price increases by $0.15.

**Sign:**
- Long options: positive vega — you benefit when IV rises
- Short options: negative vega — you benefit when IV falls

**Why vega matters for income sellers:**
- When you sell premium (iron condors, credit spreads), you are *short vega*. If IV spikes — as it does before earnings or during market selloffs — the value of your short options rises, creating a loss.
- This is why income strategies prefer entering in *high IV* environments: if IV subsequently falls (the most common pattern after elevated uncertainty resolves), vega works in your favor — the options you sold decrease in value even if the underlying doesn't move much.

**Vega by expiration:**
- Longer-dated options have higher vega — they are more sensitive to IV changes
- Shorter-dated options have lower vega — IV changes affect them less
- Calendar spreads (next module) exploit this: long a far-dated option (high vega) and short a near-dated option (low vega), creating net positive vega

## The full Greek profile of an iron condor

An iron condor is the archetypal income strategy. At entry, its Greek profile is:

| Greek | Iron condor value | What it means |
|-------|-----------------|--------------|
| Delta | ~0 (neutral) | No strong directional bet |
| Gamma | Negative | Losses accelerate if underlying moves far |
| Theta | Positive | Earns money each day that passes |
| Vega | Negative | Benefits when IV falls; hurt when IV spikes |

This profile defines the strategy: you profit from time passing (theta) and IV falling (vega), and you risk loss from large underlying moves (gamma). Managing an iron condor means monitoring all four of these simultaneously.

## Common beginner mistakes

**Mistake 1 — Ignoring gamma when holding short options close to expiration**  
This is how beginners get blindsided. A short put position that looked safe for 6 weeks can become a large loss overnight in the final week if the stock drops sharply. The gamma near expiration means delta is changing fast — a $2 stock drop can triple the loss compared to the same move 30 days earlier.

**Mistake 2 — Thinking theta only matters for sellers**  
Theta matters for everyone. Buyers are paying theta daily just to hold their option. If you're long a call and the stock doesn't move for two weeks, you've lost two weeks of time value — and you may need a larger move than expected just to break even. Always factor in the theta cost of your holding period.

**Mistake 3 — Buying options before high-IV events without understanding vega**  
As a buyer, you have positive vega — you want IV to rise. But if IV is already elevated before an earnings announcement, there's little room for it to rise further. After the event, IV collapses. Your positive vega position loses money as IV falls. This is the same IV crush concept from L06, described through the lens of vega.

---

## For automation: reading Greeks from the chain

When you fetch an option chain from a broker API, each contract will include:
- `delta` — direction and probability proxy
- `gamma` — rate of delta change (use to assess adjustment risk)
- `theta` — daily income (use to confirm DTE is in the optimal window)
- `vega` — IV sensitivity (use to confirm favorable IV environment)

Portfolio-level Greeks are the *sum* of all position Greeks. Your automation code should track portfolio gamma (maximum acceptable negative gamma), portfolio theta (minimum acceptable daily income), and portfolio vega (total IV exposure) as part of position monitoring.

## Key points

- Gamma = rate of delta change per $1 underlying move; positive for long options, negative for short
- Negative gamma is dangerous near expiration: small moves cause large delta changes and rapid losses
- Close short positions at 21 DTE to avoid peak gamma risk
- Vega = option price change per 1% IV change; positive for long, negative for short options
- Short premium = short vega = profits when IV falls
- The gamma-theta tradeoff defines income trading: theta income vs. gamma risk
- Iron condor Greek profile: ~zero delta, negative gamma, positive theta, negative vega

---

*[Next lesson: Reading an Option Chain →](./L10-option-chain.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
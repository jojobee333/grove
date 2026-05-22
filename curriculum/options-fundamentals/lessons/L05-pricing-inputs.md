# How Options Are Priced — The Five Inputs

**Module**: M02 · Pricing, Volatility, and Time Decay  
**Type**: core  
**Estimated time**: 15 minutes  
**Claims**: C7 from Strata synthesis

---

## Think of it this way

Think about car insurance pricing. The insurer looks at:
- The car's value (underlying price)
- The coverage amount (strike price)
- How long the policy lasts (time to expiration)
- The risk-free savings rate (interest rate, minor factor)
- **How recklessly the driver tends to drive** (volatility — the dominant factor)

A new driver who frequently speeds gets quoted 3× more than a cautious driver, even if their cars are identical. Volatility is the "reckless driver" factor of options pricing. Everything else is secondary.

---

## The core idea

The Black-Scholes model (1973) established a mathematical formula for option pricing based on five inputs. Every option pricing model — including the more sophisticated models used today — is derived from or validated against this framework. For a trader or developer, you do not need to know the formula's mathematics. You need to know what the five inputs are and why one of them dominates all the others.

## The five inputs

| Input | Symbol | Description |
|-------|--------|-------------|
| Current underlying price | S | Where the stock is trading right now |
| Strike price | K | The option's exercise price (fixed at creation) |
| Time to expiration | T | In years (30 days = 30/365 ≈ 0.082) |
| Risk-free interest rate | r | The risk-free rate (e.g., Treasury bill yield) |
| Volatility | σ | The dominant driver of time value |

## Why volatility is the dominant input

The first four inputs are either fixed (K), directly observable (S, r), or mechanically decaying (T). Volatility is the one input that must be estimated or inferred — and its effect on premium is the largest of the five.

Doubling the time to expiration increases option value, but roughly by the square root of 2 (not linearly). Changing the risk-free rate by 1% barely moves the premium. But increasing the assumed volatility from 20% to 40% roughly doubles the time value of an ATM option. Volatility is the lever.

This is why implied volatility (IV) is the central concept for options traders: it is the market's consensus estimate of volatility, and it drives whether options are "expensive" or "cheap" relative to historical norms.

## Worked example — seeing volatility's dominance

Same option, different volatility assumptions:

| Scenario | Stock (S) | Strike (K) | DTE | Rate (r) | Volatility (σ) | Call premium |
|----------|-----------|-----------|-----|----------|---------------|-------------|
| Low vol  | $100      | $100 ATM  | 30  | 5%       | 20%           | ~$2.30      |
| High vol | $100      | $100 ATM  | 30  | 5%       | 40%           | ~$4.60      |
| Very high| $100      | $100 ATM  | 30  | 5%       | 80%           | ~$9.20      |

Doubling volatility roughly doubles the premium. Changing the interest rate from 5% to 10% would move the premium by only a few cents. Volatility is the lever that matters.

---

## Common beginner mistakes

**Mistake 1 — Thinking you need to understand the Black-Scholes formula**  
You do not. The formula is the foundation, but in practice you simply read the implied volatility from the option chain. The broker's platform has already done the math.

**Mistake 2 — Thinking interest rates are important for retail trading**  
The risk-free rate matters for very long-dated options and for professional hedgers. For standard 30–45 day options, a 1% change in interest rates moves option prices by pennies. Focus on volatility, not rates.

**Mistake 3 — Treating the four known inputs as equally important**  
They are not. In terms of practical impact on option prices: **volatility >> time >> underlying price >> rate**. Always think about volatility first.

---

## For automation: volatility is what you read

When you fetch an option chain from a broker API, every contract will have an implied volatility field. That field is not given to you by a model — it is derived by the market. The broker takes the current market price of the option and back-solves the Black-Scholes model to find the volatility that would produce that price. That is implied volatility. Your strategy code will read this field and compare it against historical ranges to decide whether it is a favorable environment to buy or sell options.

## Key points

- Five Black-Scholes inputs: underlying price (S), strike (K), time to expiration (T), risk-free rate (r), volatility (σ)
- Four of the five are observable or fixed; volatility must be estimated or implied from market prices
- Volatility is the dominant driver of option time value — the other four inputs have smaller effects
- Implied volatility (IV) is the market's current volatility estimate, derived by inverting the pricing formula from current option prices

---

*[Next lesson: Implied Volatility — The Master Lever →](./L06-implied-volatility.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
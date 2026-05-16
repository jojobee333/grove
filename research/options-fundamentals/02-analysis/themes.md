# Themes — Options Fundamentals

Extracted from 4 sources (S001–S004). Themes appearing in 2+ independent sources.

---

## T1: Options Are Contracts That Grant Rights, Not Obligations

**Sources**: S001, S003
Options are financial contracts giving the buyer the right (not the obligation) to buy or sell an underlying asset at a fixed price before a set date. This right/obligation asymmetry — buyer has rights, seller has obligations — is foundational and repeated across all sources. S001 explains call/put definitions and 4 positions; S003 explains this asymmetry in the context of pricing.

---

## T2: An Option's Price Has Two Components — Intrinsic and Extrinsic Value

**Sources**: S001, S003
All sources distinguish between the portion of premium that reflects actual in-the-money-ness (intrinsic value) and the portion reflecting time and volatility (extrinsic/time value). S003 provides the clearest example: stock at $49, $45 strike, $5 premium → $4 intrinsic + $1 time value. S001 references breakeven calculations that depend on this split.

---

## T3: Time Decay (Theta) Erodes Option Value — It Accelerates Near Expiry

**Sources**: S002, S003
Both S002 (Greeks article) and S003 (pricing article) emphasize that option time value decreases as expiry approaches, with decay accelerating sharply in the final weeks. S002 provides a worked example: theta goes from $45.40/day at T+0 to $93.30/day six days before expiry. S003 states options lose roughly one-third of their time value in the first half of their life.

---

## T4: The Greeks (Delta, Gamma, Theta, Vega) Quantify Options Risk Dimensions

**Sources**: S002, S003, S004
S002 covers all four primary Greeks in detail. S003 references Greeks as pricing factors. S004 references vega (IV sensitivity) as a driver of option cost. The Greeks framework is the universal vocabulary for options risk — assumed across all sources.

---

## T5: Implied Volatility (IV) Is Forward-Looking and Drives Extrinsic Value

**Sources**: S003, S004
Both sources agree that IV — derived from market option prices by working backward through Black-Scholes — is the key driver of extrinsic premium. S004 shows the mathematical relationship (IV as annualized %, monthly 1SD move = IV × stock price / √12). S004 also introduces the VIX as the IV of the S&P 500 and explains IV crush following events.

---

## T6: American vs. European Exercise Styles Have Different Rules

**Sources**: S001, S003, S004
Three sources mention exercise styles. S001 and S003 note American options can be exercised anytime before expiry; European only at expiry. S004 notes Black-Scholes was designed for European options; Binomial model handles American/early exercise. US equity options are American-style; most index options are European-style.

---

## T7: Black-Scholes Is the Foundational Pricing Model but Has Limitations

**Sources**: S003, S004
S003 introduces Black-Scholes as the standard model (1970s), identifying its inputs: stock price, strike, time, risk-free rate, volatility. S004 explains that IV is extracted by working Black-Scholes backward. Both note Black-Scholes is best for European-style options and has limitations for American-style or early exercise scenarios.

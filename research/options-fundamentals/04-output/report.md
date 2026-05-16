# Research Report — Options Fundamentals

**Author**: Strata Research Pipeline
**Date**: 2026-05-12
**Sources**: 4 (S001–S004, all Investopedia, high credibility)

---

## 1. Introduction

This report presents the findings from a structured research inquiry into options trading fundamentals. The goal was to establish a complete conceptual foundation covering contract mechanics, pricing theory, risk measurement (Greeks), implied volatility, and exercise mechanics — sufficient for a learner to understand how options work before studying strategies or automation.

## 2. Research Questions and Coverage

| Q# | Question | Answered By | Confidence |
|----|----------|-------------|------------|
| Q1 | What is an options contract, and what are calls and puts? | S001, S003 | Strong |
| Q2 | How is an option priced? | S003 | Strong |
| Q3 | What are the Greeks and what do they measure? | S002 | Strong |
| Q4 | What is implied volatility and how does it affect option pricing? | S004 | Strong |
| Q5 | How do options expire, exercise, and settle? | S001, S003 | Strong |

## 3. Key Findings

### 3.1 Contract Mechanics (CLAIM-F01)
An option is a contract granting the buyer the right (not obligation) to buy (call) or sell (put) 100 shares of the underlying asset at the strike price on or before the expiration date. The seller accepts the obligation in exchange for the premium. Four positions exist: long call, long put, short call, short put.

### 3.2 Option Pricing (CLAIM-F02)
Option premium = intrinsic value + time value. Intrinsic value = max(0, stock price − strike price) for calls. Time value reflects the probability of additional favorable movement before expiry and is driven by time remaining and implied volatility.

### 3.3 Time Decay (CLAIM-F03)
Theta measures daily time value erosion. Decay is non-linear — accelerating as expiry approaches. Approximately one-third of time value is lost in the first half of an option's life; two-thirds in the second half. This creates structural advantages for option sellers over buyers.

### 3.4 The Greeks (CLAIM-F04)
- **Delta** (0–1.0 for calls, 0–−1.0 for puts): measures price sensitivity. ATM delta ≈0.50. Also approximates probability of expiring in-the-money.
- **Gamma**: measures rate of delta change. Highest for ATM options near expiry — a risk source for short gamma positions.
- **Theta**: daily time decay. Accelerates near expiry.
- **Vega**: sensitivity to 1% change in IV. Buyers are long vega (want IV to rise); sellers are short vega (want IV to fall).

### 3.5 Implied Volatility (CLAIM-F05, CLAIM-F06)
IV is derived from observed option prices by inverting the Black-Scholes model. It is forward-looking — what the market expects to happen, not what has happened. A 20% IV on a $100 stock implies a monthly 1 standard deviation move of approximately $5.77. High IV favors premium sellers; low IV favors option buyers.

### 3.6 Exercise and Expiry (CLAIM-F07)
American options: can exercise any time before expiry. European options: exercise at expiry only. US equity options are American-style. Most index options (SPX, NDX) are European-style. Early exercise of American calls is rarely optimal because selling the option preserves remaining time value.

## 4. Research Gaps

1. **G1 (Order mechanics)**: Bid-ask spread dynamics and option chain navigation not covered. Learners need practical order placement knowledge.
2. **G2 (Tax treatment)**: Short-term vs. long-term capital gains on options not covered.
3. **G3 (OCC/settlement)**: Options clearing and assignment risk mechanics not covered.
4. **G4 (Active Greeks management)**: Greeks-based position adjustments (delta-hedging, managing gamma risk) not addressed.

## 5. Sources

| ID | Title | Author | Date |
|----|-------|--------|------|
| S001 | What Is Options Trading? A Beginner's Overview | Lucas Downey, Investopedia | May 2026 |
| S002 | Option Greeks: The 4 Factors to Measure Risk | Peter Gratton, Investopedia | Dec 2025 |
| S003 | Understanding Option Prices | Ryan Campbell, Investopedia | Nov 2025 |
| S004 | How Implied Volatility (IV) Works | Akhilesh Ganti, Investopedia | Dec 2025 |

## 6. Conclusion

Options fundamentals are well-established and consistently documented across high-quality sources. All 5 research questions were answered to a strong confidence level. The four conceptual pillars — contract mechanics, pricing (intrinsic + time value), Greeks, and implied volatility — provide a complete foundation for the options strategies and automation tracks.
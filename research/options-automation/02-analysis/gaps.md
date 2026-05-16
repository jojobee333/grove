# Gaps — Options Automation

Knowledge gaps not answered by the current 4 sources.

---

## G1: Specific API / Code Examples for Options Order Placement

**Unanswered**: No source provides concrete code examples for placing options orders via IBKR TWS API, Alpaca, or Tastytrade API. Learners need to know: how to authenticate, fetch option chains, construct an order object, and submit. This gap must be addressed in the Grove course with practical coding examples.

---

## G2: Options-Specific Backtesting Libraries

**Unanswered**: S002 discusses backtesting in general but does not cover options-specific backtesting tools (Backtrader, Zipline, QuantLib, or dedicated options backtesting platforms like OptionNet Explorer, OptionsAlpha). Options backtesting is significantly harder than equity backtesting due to Greeks, expiry, and assignment.

---

## G3: Regulatory Requirements for Algorithmic Traders

**Partially answered**: S001 mentions the SEC 2018 statement that algo trading is "widespread and integral" but does not cover Pattern Day Trader (PDT) rule, margin requirements for options automation, or broker-specific approval levels for options (Level 1–4 at most brokers).

---

## G4: Latency and Infrastructure for Real-Time Options Data

**Unanswered**: No source addresses the practical infrastructure needed: real-time options data feeds, Greeks streaming, IV updates, and the cost of market data subscriptions. For most retail options automation, data latency is not critical (unlike HFT), but the cost and setup are not covered.

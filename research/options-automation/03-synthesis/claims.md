# Claims — Options Automation

---

## CLAIM-A01: Algorithmic trading uses pre-programmed rules to automatically place trades, removing emotional bias and enabling consistent execution at optimal prices.
**Confidence**: Strong
**Sources**: S001
**Evidence**: S001 (Investopedia algo trading, Aug 2025): "A computer program that follows a defined set of instructions to place a trade." Benefits include best-price execution, accuracy, no emotional interference, backtesting capability.

---

## CLAIM-A02: Python is the recommended language for retail algorithmic options traders. C++ is required only for high-frequency trading where microsecond latency matters.
**Confidence**: Strong
**Sources**: S001, S003
**Evidence**: S001 explicitly recommends Python for beginner algo traders. S003 identifies IBKR as the dominant API platform for retail algo trading — IBKR provides an official Python client (ib_insync). C++ is noted only for HFT.

---

## CLAIM-A03: Interactive Brokers (IBKR) with the Trader Workstation (TWS) API is the industry-standard platform for retail automated options trading, providing access to 170 markets and full API support.
**Confidence**: Strong
**Sources**: S001, S003
**Evidence**: S003 (Investopedia brokers, May 2026): IBKR — 170 markets, 40 countries, TWS platform with API, $0.65/contract options commission. S001 establishes Python as the implementation language, completing the IBKR + Python stack.

---

## CLAIM-A04: Backtesting is mandatory before live deployment. An effective backtest spans diverse market conditions, includes all transaction costs, and uses out-of-sample data to avoid overfitting.
**Confidence**: Strong
**Sources**: S001, S002
**Evidence**: S002 (Investopedia backtesting, Sep 2025): "a well-conducted backtest that yields positive results assures traders that the strategy is fundamentally sound." Must avoid survivorship bias (include bankrupt stocks) and data dredging (out-of-sample validation required).

---

## CLAIM-A05: The 1% rule — never risk more than 1% of total account capital on a single trade — is the foundational position-sizing rule that preserves capital through losing streaks.
**Confidence**: Strong
**Sources**: S004
**Evidence**: S004 (Investopedia risk management, Feb 2025): $10,000 account → max $100 at risk per trade. Configurable as a code parameter in any automated system.

---

## CLAIM-A06: Pre-defining stop-loss and take-profit levels before entering any trade — and automating their execution — is the core discipline that separates professional trading from gambling.
**Confidence**: Strong
**Sources**: S001, S004
**Evidence**: S004: "Plan the trade and trade the plan." Stop-loss = pre-programmed exit at specified loss level; take-profit = pre-programmed exit at profit target. S001: algo trading enforces these rules without emotional override.

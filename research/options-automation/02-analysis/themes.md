# Themes — Options Automation

Extracted from 4 sources (S001–S004). Themes appearing in 2+ independent sources.

---

## T1: Automation Removes Emotional Bias and Enforces Systematic Discipline

**Sources**: S001, S004
Both sources identify emotion as a core problem in manual trading. S001 lists "removes emotional trading decisions" as a primary benefit of algorithmic trading. S004 states that traders who enter without pre-defined exit rules let "emotions begin to take over" and that losses provoke holding and hoping while profits provoke greed. Automating the 1% rule, stop-loss, and take-profit into code directly addresses this.

---

## T2: Backtesting Is Mandatory Before Live Deployment

**Sources**: S001, S002
S001 states that a backtesting platform is a core requirement for any algo trading system and that the ability to backtest is one of algo trading's primary advantages. S002 dedicates its entire content to backtesting methodology, calling it the essential step between strategy design and live trading. Both sources treat live trading without backtesting as unacceptably risky.

---

## T3: Risk Parameters Must Be Defined Before Entry and Enforced Programmatically

**Sources**: S001, S004
S001 notes that algorithms execute "at best possible prices" and can process predefined rules for stop-loss and take-profit without hesitation. S004 explicitly states: "Plan the trade and trade the plan" — set S/L and T/P before entering. Both sources frame pre-defined risk parameters not as optional but as the core discipline that separates professional from amateur trading.

---

## T4: Survivorship Bias and Overfitting Are the Primary Backtesting Failure Modes

**Sources**: S002 (primary), supported by S001
S002 identifies the two main pitfalls: survivorship bias (using only surviving stocks produces inflated returns) and data dredging/overfitting (testing many strategies on same data produces false positives). S001 implicitly addresses this by noting that backtesting over historical data quality matters. Both emphasize that a reliable backtest must span diverse market conditions and use out-of-sample validation.

---

## T5: IBKR/TWS Is the Industry Standard Platform for Retail Algo Options Trading

**Sources**: S001, S003
S001 recommends Python as the primary language for retail algo traders (vs. C++ for HFT). S003 identifies Interactive Brokers as the broker with the broadest API access, deepest market coverage (170 markets, 40 countries), and the TWS platform as the primary programmatic access point. Together these sources establish the IBKR + Python TWS API stack as the entry point for retail options automation.

---

## T6: Position Sizing (1% Rule) Preserves Capital Through Inevitable Losing Streaks

**Sources**: S004 (primary), S001 (supporting)
S004 provides the 1% rule with a worked example: $10,000 account, max $100 at risk per trade. S001 notes that algo systems remove the psychological temptation to over-size positions. Both reinforce that capital preservation is the primary risk objective — generating returns is secondary.

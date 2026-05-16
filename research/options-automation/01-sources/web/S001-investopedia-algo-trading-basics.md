## Citation block
- **ID**: S001
- **Title**: Basics of Algorithmic Trading: Concepts and Examples
- **Author / org**: Shobhit Seth / Investopedia
- **URL**: https://www.investopedia.com/articles/active-trading/101014/basics-algorithmic-trading-concepts-and-examples.asp
- **Date published**: unknown (updated August 25, 2025)
- **Date accessed**: 2026-05-12
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Shobhit Seth is an experienced finance writer; reviewed by Gordon Scott CMT
- **Publication credibility**: high — Investopedia, full editorial process
- **Methodology disclosed**: n/a — educational explainer with case studies
- **Conflicts of interest**: possible — broker affiliate links, editorially independent
- **Overall credibility**: high

## Summary
Comprehensive overview of algorithmic trading — what it is, the main strategy types (trend-following, arbitrage, mean reversion, VWAP/TWAP execution), technical requirements for building an algo trading system, and practical implementation notes. Covers the business case for algo trading (speed, accuracy, backtesting), strategy examples with code, and the role of Python vs. C++ in algo system development.

## Key points
- "Algorithmic trading (also called automated trading, black-box trading, or algo-trading) uses a computer program that follows a defined set of instructions (an algorithm) to place a trade."
- Benefits: executes trades at best possible prices; instantaneous and accurate; reduced manual errors; can backtest using historical data; removes emotional trading decisions.
- Common strategy types: trend-following (moving averages, channel breakouts, price level movements — most common, no prediction needed); arbitrage (price differential between markets); index rebalancing (pre-programmed trades to rebalance index funds); mathematical model-based (delta-neutral strategies); mean reversion; VWAP; TWAP.
- VWAP/TWAP: execution algorithms that minimize market impact by breaking large orders into smaller pieces over time.
- Technical requirements: programming knowledge (Python for beginners, C++ for high-frequency), network connectivity, access to market data feeds, infrastructure to place and monitor orders.
- SEC 2018: "algorithmic trading is now widespread and is an integral part of the market."
- Python is recommended for most retail algo traders; C++ needed only for microsecond-level high-frequency trading.
- Backtesting is essential before going live — historical data quality matters.

## Data and statistics
| Claim | Value | Context |
|---|---|---|
| SEC statement year | 2018 | "algo trading widespread and integral" |
| Languages | Python (beginner), C++ (HFT) | Choice depends on latency requirements |

## Questions this source addresses
- Q1: Broker APIs and execution infrastructure for algo trading
- Q2: Algorithmic framework concepts and order lifecycle (VWAP, TWAP, order types)
- Q3: Backtesting requirements and pitfalls
- Q4: Risk management in automated trading (systematic approach, removes emotion)
- Q5: Regulatory context for algorithmic trading (SEC statement)

## Connections to other sources
- Agrees with: S002 (backtesting methodology), S004 (risk management framework)
- Extends: foundational source for automation track

# Summary — Options Automation

**Research completed**: 2026-05-12
**Sources**: 4 (Investopedia)
**Confidence**: High across all 6 claims

---

## What We Know

Algorithmic options trading uses Python code and a broker API to execute pre-defined trading rules automatically — removing emotional bias, enforcing discipline, and enabling consistent execution.

**The stack**: Python + Interactive Brokers TWS API is the industry-standard entry point for retail options automation. IBKR provides access to 170 markets, full options support, and an official Python client.

**Backtest before trading**: Every strategy must be validated on historical data before live deployment. Critical pitfalls: survivorship bias (only testing on surviving stocks) and overfitting (data dredging on in-sample data). Out-of-sample validation and forward paper trading are required.

**Risk parameters are code**: The 1% rule (max 1% of account at risk per trade), stop-loss levels, and take-profit levels are not judgment calls — they are parameters defined once and enforced automatically on every trade.

## Key Gaps
- Specific API code examples for options order placement not in sources (will be addressed in Grove course)
- Options-specific backtesting libraries not covered
- Pattern Day Trader rule and broker options approval levels not covered

## What Comes Next
The Grove course will fill the code-level gap with practical Python examples for IBKR TWS API options trading.

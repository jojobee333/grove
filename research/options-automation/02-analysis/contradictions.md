# Contradictions — Options Automation

No major factual contradictions found. Sources complement each other. Tensions noted below.

---

## C1: Broker Choice for Automation — API Depth vs. Simplicity

**Sources in tension**: S001 vs. S003

S001 recommends Python as beginner-appropriate for algo trading without specifying a broker. S003 identifies IBKR TWS as the most capable but notes it "requires a learning curve." Robinhood (S003) offers the simplest interface with the lowest fees but has no documented API for automated options trading. The tension: beginners may gravitate toward simpler brokers (Robinhood) but find they cannot automate; IBKR is the correct choice for automation but harder to learn. Resolution: Alpaca (not covered in sources) offers a simpler REST API specifically for algo trading but has limited options support.

---

## C2: Sufficiency of Backtesting vs. Forward Testing

**Sources in tension**: S001 ("can backtest using historical data") vs. S002 (emphasizes forward/paper testing as mandatory bridge)

S001 lists backtesting as a benefit of algo trading. S002 argues that backtesting alone is insufficient — forward performance testing (paper trading) is the required step before live deployment. This is not a contradiction but a completeness gap: S001 implies backtesting is sufficient; S002 clarifies that forward testing is additionally required.

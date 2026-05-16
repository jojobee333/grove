## Citation block
- **ID**: S002
- **Title**: Backtesting in Trading: Definition, Benefits, and Limitations
- **Author / org**: James Chen / Investopedia
- **URL**: https://www.investopedia.com/terms/b/backtesting.asp
- **Date published**: unknown (updated September 01, 2025)
- **Date accessed**: 2026-05-12
- **Status**: active

## Credibility assessment
- **Author expertise**: high — James Chen, reviewed by Gordon Scott CMT, fact-checked by Ryan Eichler
- **Publication credibility**: high — Investopedia, full editorial and fact-check process
- **Methodology disclosed**: n/a — educational explainer
- **Conflicts of interest**: possible — broker affiliate links, editorially independent
- **Overall credibility**: high

## Summary
Defines backtesting, explains how it works (applying a strategy to historical data to generate simulated trades), how to create an effective backtesting environment, the difference between backtesting and forward performance testing (paper trading), and critical pitfalls to avoid (data dredging, survivorship bias, look-ahead bias). Emphasizes that reliable backtesting requires diverse market conditions, full cost accounting, and out-of-sample validation.

## Key points
- "Backtesting allows a trader to simulate a trading strategy using historical data to generate results and analyze risk and profitability before risking any actual capital."
- Positive backtest results do not guarantee live performance — they confirm soundness, not certainty.
- Effective backtesting: use diverse data spanning multiple market conditions; include ALL trading costs (commissions, slippage, bid-ask spread).
- Critical pitfall — survivorship bias: "The dataset should represent a variety of stocks, including those from companies that went bankrupt or were sold." Using only surviving stocks produces artificially high backtest returns.
- Critical pitfall — data dredging/overfitting: "traders must avoid data dredging, in which they test a wide range of hypothetical strategies against the same set of data." A strategy that works by chance on in-sample data will fail live.
- Correct methodology: develop strategy first, then backtest with out-of-sample data. In-sample and out-of-sample results should correlate.
- Forward performance testing (paper trading): run the strategy in real-time with hypothetical funds before deploying real capital. Critical bridge between backtesting and live trading.
- Walk-forward testing: best practice for time-series strategies — use rolling in-sample/out-of-sample windows.

## Data and statistics
| Claim | Value | Context |
|---|---|---|
| Survivorship bias | Artificially inflates returns | Using only currently-active stocks |
| Overfitting risk | High if strategy was developed on same data | Data dredging pitfall |

## Questions this source addresses
- Q3: Backtesting methodology, pitfalls, and walk-forward validation for options automation

## Connections to other sources
- Agrees with: S001 (algo trading requires backtesting before live deployment)
- Extends: S001 — provides the detailed methodology and pitfalls for backtesting

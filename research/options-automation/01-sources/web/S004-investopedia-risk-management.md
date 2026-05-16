## Citation block
- **ID**: S004
- **Title**: Risk Management Techniques for Active Traders
- **Author / org**: Justin Kuepper / Investopedia
- **URL**: https://www.investopedia.com/articles/trading/09/risk-management.asp
- **Date published**: unknown (updated February 03, 2025)
- **Date accessed**: 2026-05-12
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Justin Kuepper, reviewed by Gordon Scott CMT, fact-checked by Yarilet Perez
- **Publication credibility**: high — Investopedia, full editorial and fact-check process
- **Methodology disclosed**: n/a — educational explainer with formulas
- **Conflicts of interest**: possible — broker affiliate links, editorially independent
- **Overall credibility**: high

## Summary
Practical risk management guide for active traders covering the key techniques: the 1% rule for position sizing, stop-loss and take-profit mechanics, expected return calculation, diversification, and hedging with put options. Directly applicable to automated options strategies — all these rules can be programmed into an algo system to enforce discipline automatically.

## Key points
- "Plan the trade and trade the plan" — pre-define entry and exit rules before executing any trade.
- 1% rule: never risk more than 1% of total account on a single trade. In a $10,000 account, max loss per trade = $100. Most algo systems allow configuring max risk per trade.
- Stop-loss: pre-programmed exit at a specified loss level. Prevents "it will come back" emotional holding.
- Take-profit: pre-programmed exit at a specified profit level. Prevents greed from eroding gains.
- Stop-loss placement: use 1.5× current high-to-low range (ATR-based); align with moving averages or support/resistance levels. For volatile stocks, use wider stops.
- Expected return formula: (P(gain) × take-profit %) + (P(loss) × stop-loss %) — compute before entering any trade.
- Diversification: never concentrate all capital in one position; spread across strategies, sectors, and time frames.
- Hedging: use put options to cap downside on long stock positions. Example: own XYZ at $100, buy $80 put for $1 — effective floor at $79.
- For options automation: these rules become code — max position size, stop-loss price, take-profit price, portfolio exposure limits are all configurable parameters.

## Data and statistics
| Claim | Value | Context |
|---|---|---|
| 1% rule | Max 1% of account at risk per trade | For accounts under $100K |
| Max risk threshold | 2% upper limit | Any more = substantial account risk |
| Protective put example | Own XYZ at $100, buy $80 put for $1 | Effective floor at $79 |
| Stop-loss rule of thumb | ≥ 1.5× current high-to-low range | Avoids premature stop-out |

## Questions this source addresses
- Q4: Risk management for automated options trading — position sizing, stop-loss, expected return framework

## Connections to other sources
- Agrees with: S001 (algo trading removes emotional bias), S002 (need for systematic rules)
- Extends: S001 — provides the specific risk framework that should be implemented in code

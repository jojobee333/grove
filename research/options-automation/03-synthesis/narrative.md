# Narrative — Options Automation

## Why Automate?

Manual options trading has an enemy that no amount of skill eliminates: emotion. Losses provoke holding and hoping; gains provoke greed. Automation removes the human from the loop at execution time, enforcing the rules you designed when rational rather than the impulses you feel when scared or greedy. This is not a nice-to-have — it is the primary reason professional trading firms use algorithms.

## The Stack: What You Actually Need

Automating options trading requires four components: (1) a broker with programmatic API access — IBKR with TWS is the industry standard; (2) a programming environment — Python is the right choice for retail traders; (3) a backtesting framework — to validate a strategy before risking real capital; and (4) a risk management framework — encoded as parameters, not judgment calls.

## Backtest First, Trade Second

Every automated strategy must be validated on historical data before it touches a live account. But backtesting is treacherous. Survivorship bias (testing on stocks that survived) and overfitting (tuning a strategy until it looks good on the same data you used to design it) can make any strategy look profitable in hindsight. The correct methodology: design the strategy on one data set, validate on a separate out-of-sample set, then paper trade in live markets before deploying real capital.

## Risk Parameters Become Code

The 1% rule, stop-loss levels, maximum drawdown limits, position concentration limits — all of these are not judgment calls in an automated system. They are parameters you define once, in code, and the system enforces on every trade. This is the compounding advantage of automation: discipline is free once it's coded. In manual trading, discipline costs attention and emotional energy on every single trade.

## The Full Pipeline

An automated options strategy starts with a market signal (e.g., IV rank above 50%, underlying in a range), generates candidate trades (e.g., sell an iron condor with 45 DTE), checks risk parameters (account exposure, max loss per position), submits the order via API, and monitors for stop-loss/take-profit conditions. This pipeline can run while you sleep. Building it is the goal of this track.
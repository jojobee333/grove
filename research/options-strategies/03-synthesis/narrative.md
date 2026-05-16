# Narrative — Options Strategies

## From Vocabulary to Tools

Knowing what an option is — a right, a premium, a Greek — is only the foundation. The real power of options comes from combining them into strategies that express a specific market view while precisely controlling risk. Every strategy is a thesis: "I believe the market will rise," "I believe the market will stay in a range," "I believe a big move is coming."

## The Income-Seeking Trader

The most popular strategies among retail traders are premium-selling strategies: covered calls and cash-secured puts. These strategies exploit theta decay — the structural erosion of time value — by collecting premium that bleeds toward zero as expiry approaches. They work best when implied volatility is elevated (premium is expensive) and when the underlying stays range-bound. The covered call is the entry point for most options traders: you own 100 shares, sell a call above the current price, collect income. Simple, repeatable, and defined-risk.

## Spreads: Defined Risk, Defined Reward

Naked options are too risky for most retail traders. Spreads solve this: by buying the outer leg, you cap your maximum loss in exchange for also capping your maximum gain. A bull call spread says "I think the stock will rise, but not more than X." A bear put spread says "I think the stock will fall." An iron condor combines both sides to profit from a range-bound market. Spreads are the backbone of structured options trading.

## Volatility Trading

Sometimes the direction is uncertain but a big move is expected — before earnings, before a major announcement. Straddles and strangles are built for this. They profit from the underlying moving significantly in either direction. The catch: the move must exceed the premium paid to reach breakeven. This makes timing critical — buying a straddle too early means paying for volatility that hasn't arrived yet.

## Strategies as Building Blocks for Automation

Every options strategy is ultimately a set of rules: buy/sell these strikes, at this premium, at this expiry, close when profit reaches X or loss reaches Y. That rule-based nature is what makes options strategies ideal for automation. The next track builds directly on this — translating each strategy's logic into code.
# Claims — Options Strategies

---

## CLAIM-S01: Options strategies are classified by market outlook: bullish strategies profit from rising prices, bearish from falling, and neutral strategies (iron condor, butterfly) profit when the underlying stays in a range.
**Confidence**: Strong
**Sources**: S001, S002
**Evidence**: S002 (Investopedia 10 strategies, Dec 2025): covers covered call/married put (bullish), bear put spread (bearish), straddle/strangle (volatile), iron condor/butterfly (neutral range). S001 confirms iron condor is neutral: profits when price stays between two short strikes.

---

## CLAIM-S02: A covered call generates income by selling a call option against owned shares, capping upside at the strike price in exchange for premium collected.
**Confidence**: Strong
**Sources**: S002, S003
**Evidence**: S003 (Investopedia covered calls, Jan 2026): TSJ example — stock $25, sell $27 call for $0.75 ($75 premium per contract). Max profit = premium + (strike − purchase price). S002 confirms the structure.

---

## CLAIM-S03: An iron condor consists of four legs (bull put spread + bear call spread) that define a profit zone between two short strikes. Max profit = net credit received; max loss = spread width minus credit.
**Confidence**: Strong
**Sources**: S001
**Evidence**: S001 (Investopedia iron condor, Feb 2025): VOO example — long $435P/short $440P/short $460C/long $465C; net credit $2 ($200); max loss $300; breakevens $438/$462. Confirms negative vega and positive theta.

---

## CLAIM-S04: Spread strategies (bull call spread, bear put spread, butterfly, iron condor) define both maximum gain and maximum loss at entry, making them lower-risk than naked options positions.
**Confidence**: Strong
**Sources**: S001, S002
**Evidence**: Both sources consistently show that buying the outer leg of a spread caps the maximum loss to the spread width minus the premium collected/paid. This is contrasted with naked options or stock positions.

---

## CLAIM-S05: A straddle (buy ATM call + ATM put, same strike and expiry) profits from large moves in either direction. Breakeven = strike ± total premium paid.
**Confidence**: Strong
**Sources**: S002
**Evidence**: S002: Starbucks strangle example (slightly different — OTM strikes) — buy $52C + $48P for $585 total; lower breakeven $42.15, upper breakeven $57.85. Straddle uses ATM strikes; strangle uses OTM. Both profit from large moves.

---

## CLAIM-S06: Premium-selling strategies (covered calls, iron condors, cash-secured puts) benefit from high implied volatility at entry and positive theta; they are hurt by large underlying moves and IV expansion after entry.
**Confidence**: Strong
**Sources**: S001, S002, S003
**Evidence**: S001 confirms iron condor is "negative vega, positive theta." S003 confirms covered calls collect premium that decays toward zero at expiry. S002 confirms this property for all income strategies.

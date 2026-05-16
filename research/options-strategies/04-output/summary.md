# Summary — Options Strategies

**Research completed**: 2026-05-12
**Sources**: 3 (Investopedia)
**Confidence**: High across all 6 claims

---

## What We Know

Options strategies organize trades by market outlook: **bullish** (covered call, married put, bull call spread, collar), **bearish** (bear put spread), **neutral/range** (iron condor, butterfly), and **volatility** (straddle, strangle).

**Premium-selling strategies** — covered calls, cash-secured puts, iron condors — benefit from theta decay and falling IV. They work best when IV is elevated and the underlying stays in a range. They are hurt by large moves and IV expansion.

**Spread strategies** define both maximum gain and maximum loss at entry, providing lower-risk alternatives to naked options. An iron condor: sell a bull put spread + bear call spread; collect net credit; profit if underlying stays between the two short strikes at expiry. Max loss = spread width − net credit.

**Volatility strategies** (straddles, strangles) are direction-neutral bets on movement. They profit if the underlying moves more than the premium paid implies.

Covered calls and cash-secured puts are mirror strategies with equivalent risk/reward profiles (put-call parity in practice). Rolling — extending or adjusting existing positions — is a standard active management technique.

## Key Gaps
- IV rank / IV percentile (when to enter premium strategies) not covered
- Position sizing for multi-leg strategies not covered
- Adjustment and repair techniques for losing positions not covered

## What Comes Next
Each strategy here is a rule set that can be encoded in code. The automation track translates these rules into executable algorithms.

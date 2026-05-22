# Reading an Option Chain

**Module**: M04 · Option Chain and Position Management  
**Type**: core  
**Estimated time**: 18 minutes  
**Claims**: C11 from Strata synthesis

---

## Think of it this way

An option chain is like a restaurant menu, but for contracts. Imagine a menu where:
- The **sections** are different expiration dates (appetizers, entrees, desserts)
- The **rows** are different strike prices (small, medium, large portion sizes)
- The **left column** shows call options; the **right column** shows put options

The stock's current price is like a highlighted line running across the menu — everything above it (for calls) is out of the money; everything below it (for calls) is in the money. You'll scan the menu to find the combination of price, expiration, and risk level that fits what you want to order.

---

## The core idea

The option chain is your primary interface for options trading — the table that displays every available contract for a given underlying. Reading a chain efficiently means knowing which columns matter, how to navigate strikes and expirations, and how to identify the contracts most relevant to your strategy. Automation code that fetches a chain returns the same structure; understanding the visual layout first makes the data model intuitive.

## Chain structure

An option chain is organized as a matrix:

- **Rows**: strike prices, arranged from lowest to highest
- **Columns**: contract data — bid, ask, last price, volume, open interest, IV, delta, and other Greeks
- **Calls and puts**: most platforms display calls on the left, puts on the right, sharing the same strike row

The underlying's current price is usually highlighted — strikes above it are OTM calls and ITM puts; strikes below it are ITM calls and OTM puts.

## The columns that matter

| Column | What it shows | Why it matters |
|--------|--------------|----------------|
| **Bid** | Highest price a buyer will pay | Your fill if selling to open |
| **Ask** | Lowest price a seller will accept | Your fill if buying to open |
| **Mark / Mid** | Midpoint of bid-ask spread | Fair value estimate; target for limit orders |
| **Volume** | Contracts traded today | Liquidity signal; prefer >100 for execution |
| **Open Interest (OI)** | Total open contracts | Deeper liquidity; prefer >1000 for strike selection |
| **IV** | Implied volatility for this strike | Compare against IV rank to assess richness |
| **Delta** | Rate of price change per $1 underlying | Strike selection; probability proxy |
| **Bid-ask spread** | Ask − Bid | Width = transaction cost; prefer narrow spreads |

## Expiration selection

Most platforms show a dropdown or tabs to switch between expiration dates. Each expiration is a separate chain. When selecting an expiration:
- Find the expiration closest to your target DTE (30–45 days for income strategies)
- Look for "monthlies" (third-Friday of the month) — they typically have the highest OI and tightest spreads
- Weekly expirations exist for high-volume underlyings (SPY, QQQ) but often have wider spreads

## Strike selection using delta

Delta is the most useful column for strike selection:
- **Income strategies**: look for the 0.16 delta strike on each side (approximately 1 standard deviation OTM)
- The chain naturally organizes strikes so lower deltas are further OTM; find the 0.16–0.20 delta strikes as a starting point
- Some platforms display "probability OTM" instead of delta — numerically equivalent

**Example — finding iron condor strikes:**
1. Pull the 35-DTE chain for SPY
2. On the call side: find the strike where delta ≈ 0.16 → short call
3. One or two strikes higher: buy the wing call → long call
4. On the put side: find the strike where delta ≈ −0.16 → short put
5. One or two strikes lower: buy the wing put → long put

## Common beginner mistakes

**Mistake 1 — Using market orders for options**  
Never use a market order for options. Unlike stocks, options can have wide bid-ask spreads. A market order to buy will fill at the ask; a market order to sell fills at the bid — you instantly lose the spread. Always use a limit order at the mid (mark) price. You can adjust if you don't get filled.

**Mistake 2 — Looking only at the premium price without checking the bid-ask spread**  
An option that shows a "last price" of $2.00 might have a bid of $1.50 and an ask of $2.50. That $1.00 wide spread means you lose $50 per contract the moment you enter. Always look at the spread before deciding whether a trade is viable.

**Mistake 3 — Picking strikes based on premium amount rather than delta**  
Beginners often say "I want to spend about $200, so I'll buy the option that costs $2.00." But $2.00 might be a 0.10 delta, low-probability option that expires worthless 90% of the time. Use delta as your strike selection guide, not the dollar amount of the premium.

---

## The bid-ask spread as transaction cost

Every trade costs you the bid-ask spread. When you buy, you pay the ask; when you sell, you receive the bid; the mid is the fair value. A wide spread on an illiquid contract means you lose money the moment you enter the trade.

For practical trading:
- On liquid underlyings (SPY, QQQ, AAPL), bid-ask spreads are often $0.01–0.05 wide
- On illiquid underlyings, spreads can be $0.50–$1.00, making strategies impractical
- Always enter limit orders at the mid (mark) price; never use market orders for options

## For automation: chain as a data structure

When you fetch an option chain via a broker API, you receive a list of contract objects. Each object contains:
- Expiration date
- Strike price
- Option type (call or put)
- Bid, ask, mark
- Volume, open interest
- Greeks (delta, gamma, theta, vega)
- IV for this contract

Your strategy code will:
1. Filter contracts by expiration (target DTE range)
2. Filter by delta (target delta range for strike selection)
3. Check OI and volume (liquidity filters)
4. Calculate net credit / debit for the position
5. Submit a multi-leg order

## Key points

- The option chain is a matrix of strikes × contract data; calls on left, puts on right
- Key columns: bid, ask, mark (mid), volume, OI, IV, delta
- Use delta to select strikes (0.16 delta ≈ 1 standard deviation OTM for income strategies)
- Always trade liquid contracts: prefer OI >1000, tight bid-ask spreads
- Enter limit orders at the mid price — never market orders for options
- In automation, chain fetch returns contract objects with all Greeks; filter by DTE and delta to select strikes

---

*[Next lesson: Open Interest and Liquidity →](./L11-open-interest-liquidity.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-fundamentals/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
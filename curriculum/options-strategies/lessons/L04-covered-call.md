# The Covered Call — Structure, P&L, and Strategy

**Module**: M02 · Income Strategies  
**Type**: core  
**Estimated time**: 25 minutes  
**Claims**: CLAIM-S02

---

## Think of it this way

You own a house and rent it out while you live elsewhere. You collect rent every month — that's your income. But there's a catch: your tenant has an option to buy the house at a set price. If the house skyrockets in value, they exercise that option and you're obligated to sell at the agreed price — missing out on the extra gain.

A covered call works the same way. You own 100 shares (the house). You sell a call option (sign a rental agreement with purchase option). You collect the premium (rent). If the stock rises above the strike, you'll sell your shares at that price — missing the extra upside. If the stock stays flat or falls modestly, you keep the shares *and* the premium.

---

## The core idea

The covered call is the entry-level income strategy for options traders. It generates cash flow from a stock you already own by selling someone else the right to buy those shares at a higher price. You collect premium now; in exchange, you cap your upside at the strike price. If you repeat this systematically — selling calls every month on positions you hold — you turn stock ownership into a regular income stream.

## The structure

- **Position 1**: Own 100 shares of the underlying stock (the "covered" part)
- **Position 2**: Sell one OTM call option against those 100 shares

The call you sell gives the buyer the right to purchase your 100 shares at the strike price. You collect the premium immediately. If the stock stays below the strike at expiration, the call expires worthless and you keep the premium — and your shares. Repeat next month.

## The trade example (from Strata S003 — TSJ Pharmaceuticals)

- Stock price: $25.00
- Sell the $27 strike call (OTM) for $0.75 premium
- **Max profit**: $0.75 premium + ($27.00 − $25.00) stock gain = $2.75 per share = **$275 total** (if stock is at or above $27 at expiration)
- **Breakeven**: $25.00 − $0.75 = **$24.25** (you still profit unless stock falls below this)
- **Max loss**: $24.25 per share (if stock goes to zero) = $2,425 total
- **Profit zone**: Stock anywhere from $24.25 upward at expiration

## What happens at expiration

| Stock price at expiration | Outcome |
|--------------------------|---------|
| Above $27.00 (strike) | Call is exercised; you sell 100 shares at $27 + keep $0.75 premium. Total gain: $2.75/share. |
| Between $24.25 and $27.00 | Call expires worthless; you keep shares + keep $0.75 premium. Net: positive. |
| Below $24.25 (breakeven) | Call expires worthless, but stock loss exceeds premium collected. Net: negative. |
| At $0.00 | Maximum loss: $24.25/share = $2,425 (same as owning stock, but $0.75 lower due to premium offset). |

## The risk: capped upside

The covered call's defining trade-off is capped upside. If you own TSJ at $25, sell the $27 call, and the stock shoots to $40, you are still obligated to sell at $27. You miss the $13 additional gain above the strike. This is the "opportunity cost" of the covered call — you gave up the right to that upside in exchange for the $0.75 premium.

This is why covered calls are best suited for stocks you expect to move sideways to moderately up — not for high-conviction stocks you believe will make large moves.

## Common beginner mistakes

**Mistake 1 — Selling covered calls on high-conviction positions**  
If you own a stock specifically because you believe it will rise significantly, selling a covered call caps your upside. Many beginners sell covered calls on their favourite stock, then watch it soar past the strike and get called away — missing a 30% gain while collecting a 3% premium. Reserve covered calls for holdings you're comfortable selling or stocks where you're mildly bullish.

**Mistake 2 — Selling calls when IV is low**  
A covered call during low-IV collects minimal premium. If you sell a $0.20 call to "generate income," you're not generating meaningful income — you're just adding paperwork. The premium should be worth the capped upside. Only sell covered calls when IV is high enough that the premium is genuinely attractive (typically IV rank > 30).

**Mistake 3 — Ignoring dividend dates**  
If your covered call is in-the-money before an ex-dividend date, there's a real risk of early assignment. The buyer of your call may exercise early specifically to capture the dividend. Be aware of upcoming dividends and avoid selling deep ITM calls when dividends approach.

---

## Entry conditions for covered calls

Best conditions:
1. **You own the stock already** (or plan to own it regardless)
2. **IV is elevated** — higher IV = more premium collected
3. **You are neutral-to-moderately bullish** on the stock
4. **The stock has a clear resistance level** that aligns with your strike

Avoid covered calls on stocks with upcoming binary events (earnings, FDA decisions) — the stock may make a large move that either caps your gains or creates losses your premium does not cover.

## Key points

- Covered call: own 100 shares + sell 1 OTM call = premium income + capped upside
- TSJ example: stock $25, sell $27C for $0.75. Max profit $275. Breakeven $24.25.
- Sold call expires worthless → keep premium and shares → sell another call next cycle
- Best for: neutral-to-moderately bullish outlook, elevated IV, stock you plan to hold
- Risk: if stock rises sharply, you cap your upside; if stock falls, premium only partially offsets loss

---

*[← Previous lesson: Neutral and Volatility Strategies](./L03-neutral-volatility.md)*  
*[Next lesson: The Cash-Secured Put →](./L05-cash-secured-put.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
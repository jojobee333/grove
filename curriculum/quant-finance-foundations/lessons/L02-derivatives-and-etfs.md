# Derivatives and ETFs

**Module**: M01 · Instruments · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O1 · **Atoms**: A010, A011, A012, A013, A014, A015, A016, A017, A018, A019, A020, A021, A022, A023, A024

## Why this matters
Futures, options and ETFs are where beginners most often meet risk they did not expect: a contract that can lose more than you put in, or a fund whose return resets every day. You do not need to trade these to need to understand them. This lesson supports outcome O1 and stays at the level of definitions. It is education, not advice.

## Prior knowledge check
1. What does the coupon on a bond represent?
2. Who is paid first in a company failure: bondholders or common stockholders?

<details><summary>Answers</summary>

1. The fixed interest payment, a percentage of par value.
2. Bondholders.
</details>

## Core idea
**Futures.** A futures agreement fixes the price and quantity of the underlying commodity on the day it is made A010. Delivery is possible, but most positions are closed out before the delivery date A011. Customer accounts are adjusted to current market value at the close of every trading day A012. That daily settlement means gains and losses arrive in cash every day, and losses can exceed what you first deposited. US regulators describe speculating in futures and options as volatile, complex and risky A013.

**Options.** An option gives its buyer the right, but not the obligation, to buy or sell at a set price A014. A call option is normally exercised only when the strike price is below the market price of the underlying A015. A put is normally exercised only when the strike is above the market price A016. The buyer pays a premium up front, and that premium is normally lost if the option is never exercised A017. An option's value depends on the underlying price, time to expiry, volatility, the risk-free rate and the strike A018. The asymmetry is the key idea: the buyer's loss is capped at the premium, while a seller can face a much larger loss.

**ETFs.** An exchange-traded fund owns assets such as stocks, bonds, currencies or futures and trades like a stock A019. Most equity and bond ETFs are index funds that passively replicate an index A020. Authorized participants create and redeem ETF shares in large blocks, which keeps the share price near the fund's net asset value A021. ETFs account for roughly one-third of US stock market dollar volume A024.

**Traps inside funds.** ETFs that track assets through derivatives can show tracking error and counterparty risk A023. Leveraged and inverse ETFs target a daily multiple of an index and must rebalance every day A022; over longer periods their return need not equal that multiple.

## Worked example
A call option on a share with a strike of 50 costs a premium of 3 (illustrative numbers).

- At expiry the share is at 58. The holder exercises: pays 50 for something worth 58, and the premium cost 3, so the net gain is 58 − 50 − 3 = 5 A015 A017.
- At expiry the share is at 47. The strike is above the market price, so exercising makes no sense; the option expires and the holder loses the 3 premium A015 A017.
- A put with the same strike behaves in mirror image: it pays when the price is below 50 A016.

Now a daily-reset fund. An index is 100, falls 10% to 90, then rises 10% to 99. A 2x leveraged daily fund starts at 100, falls 20% to 80, then rises 20% to 96. The index lost 1%, but the fund lost 4%, because each day's multiple applies to the new base A022.

## Try it
1. One blank. Most futures positions are ____ before the delivery date A011.
2. Two blanks. A put option is normally exercised only when the strike price is ____ the market price, and the buyer's maximum loss is the ____ A016 A017.
3. Fresh problem. Which carries more counterparty risk: an ETF that holds the index stocks directly, or one that tracks the index with swaps?

<details><summary>Solutions</summary>

1. Closed out (liquidated).
2. Above; premium.
3. The swap-based one, since derivatives involve a counterparty A023.
</details>

## Common mistakes
- **"An option obliges the buyer to trade."** It is a right, not an obligation A014.
- **"Futures are always delivered."** Most are liquidated before delivery A011.
- **"A leveraged ETF just doubles the index over any period."** It targets a daily multiple and resets daily A022.
- **"An ETF price can drift arbitrarily from its holdings."** Creation and redemption by authorized participants works against that A021.

## Retrieval practice
1. (Recall) What does a futures contract fix at the time it is made?
2. (Why) Why is a call usually exercised only when the strike is below the market price?
3. (Apply) You pay a premium of 2 for a put with a strike of 40, and the price at expiry is 45. What happens?

<details><summary>Answers</summary>

1. The price and the amount of the underlying A010.
2. Exercising lets the holder buy below market value; otherwise there is nothing to gain A015.
3. The put is not exercised since the strike is below the market price; the holder loses the premium of 2 A016 A017.
</details>

## Summary & links
- Futures fix price and quantity and are settled daily A010 A012.
- Options give a right for a premium A014 A017.
- ETFs bundle assets; creation and redemption anchor the price, and daily-reset funds carry compounding traps A021 A022.

---

**Atoms**: A010, A011, A012, A013, A014, A015, A016, A017, A018, A019, A020, A021, A022, A023, A024 · ← [Previous](./L01-stocks-and-bonds.md) · [Next](./L03-returns.md) →

Go deeper: [S003](../../../../vault/research/quant-finance-foundations/01-sources/web/S003-cftc-basics-of-futures-trading.md) · [S018](../../../../vault/research/quant-finance-foundations/01-sources/web/S018-exchange-traded-fund-wikipedia.md) · [S020](../../../../vault/research/quant-finance-foundations/01-sources/web/S020-option-finance-wikipedia.md)

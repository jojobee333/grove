# Microstructure, costs and survivorship bias

**Module**: M07 · Market mechanics and Python hygiene · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O7 · **Atoms**: A118, A119, A120, A121, A122, A123, A124, A125, A126, A127, A128, A129, A130, A131, A132, A133

## Why this matters
A strategy or a model can look good on paper and still lose to trading costs, or be built on a dataset that quietly dropped its failures. This lesson covers how orders meet in a market, what trading really costs, and one classic data trap. It delivers outcome O7.

## Prior knowledge check
1. What is the price at which you can sell immediately called?
2. Why can a "return" series look better than reality if losers are removed?

<details><summary>Answers</summary>

1. The bid.
2. The removed failures would have lowered the average.
</details>

## Core idea
**The spread.** The bid–ask spread is the gap between the ask for an immediate purchase and the bid for an immediate sale A118. Liquidity demanders place market orders and liquidity suppliers place limit orders A119. The quoted spread is the lowest ask minus the highest bid, often shown as a percent of the midpoint A120. The effective spread is twice the absolute gap between trade price and midpoint, divided by the midpoint A121. In currencies, EUR/USD quoted at bid 1.5760 and offer 1.5763 has a spread of 3 pips A122.

**Costs.** On a standardized exchange, brokerage fees and bid–ask spreads make up almost all transaction cost A123. Transaction costs include order processing, adverse selection, inventory holding and monopoly power A128.

**The order book.** An order book lists buy orders and sell orders, each with a price and a quantity A124. The top of the book signals the prevalent market and the price needed to get an order filled A125. Book depth is the number of price levels available at a particular time A126. A book where a bid is at or above the lowest ask is crossed, which signals an error or odd condition A127.

**Why prices move.** Prices move on new information (fundamental volatility) or on impatient traders' liquidity effects (transitory volatility) A129.

**Data hygiene: survivorship bias.** Survivorship bias creates overly optimistic beliefs because failures drop out of view A130. If closed funds are counted, 70% of surviving funds could truthfully claim first-quartile performance A131. Elton, Gruber and Blake estimated survivorship bias in US mutual funds at 0.9% a year A132. Testing on today's S&P 500 members back to 1990 adds survivorship bias A133.

## Worked example
A stock shows bid 50.00 and ask 50.10.

1. Quoted spread = 50.10 − 50.00 = 0.10. Midpoint = 50.05. As a percent: 0.10 / 50.05 ≈ 0.20% A120.
2. You buy at 50.10 with a market order. Effective spread = 2 × |50.10 − 50.05| / 50.05 = 0.10 / 50.05 ≈ 0.20%, the same here because you traded at the ask A121.
3. If you buy and immediately sell at the bid, you lose about 0.10 per share, or roughly 0.20% of the price, before any fee A123.
4. A strategy that trades 50 round trips a year would pay about 50 × 0.20% = 10% of price in spreads alone (illustrative), which can dwarf a small edge.

Data check: a researcher tests a rule on "today's S&P 500 members since 1990". Companies that failed or were removed are absent, so the sample is tilted toward winners A133. The result is biased upward, by an unknown amount A130.

## Try it
1. One blank. A market order is placed by liquidity ____ A119.
2. Two blanks. A book where the bid is at or above the lowest ask is ____, which signals an ____ A127.
3. Fresh problem. Bid 20.00, ask 20.04. Quoted spread as a percent of the midpoint?

<details><summary>Solutions</summary>

1. Demanders.
2. Crossed; error or odd condition.
3. 0.04 / 20.02 ≈ 0.20% A120.
</details>

## Common mistakes
- **Ignoring the spread.** It is almost all the cost on a standard exchange A123.
- **Confusing quoted and effective spread.** The effective one uses the actual trade price A120 A121.
- **Treating a crossed book as an opportunity.** It signals an error or odd condition A127.
- **Testing on current index members.** That adds survivorship bias A133.
- **Assuming the bias is tiny.** One study estimated 0.9% a year A132.

## Retrieval practice
1. (Recall) What does the top of the book show?
2. (Why) Why can 70% of surviving funds claim top-quartile performance?
3. (Apply) Bid 99.90, ask 100.10. Spread in price and as a percent of the midpoint?

<details><summary>Answers</summary>

1. The prevalent market and the price needed to get an order filled A125.
2. Closed funds drop out of view, so the survivors look better A131.
3. 0.20, or 0.20% of the 100.00 midpoint A120.
</details>

## Summary & links
- The spread and brokerage are most of the cost A118 A123.
- The order book shows depth and the top of book A124 A125 A126.
- Survivorship bias flatters results A130 A132 A133.

---

**Atoms**: A118, A119, A120, A121, A122, A123, A124, A125, A126, A127, A128, A129, A130, A131, A132, A133 · ← [Previous](./L12-factors-and-efficiency.md) · [Next](./L14-python-numeric-hygiene.md) →

Go deeper: [S013](../../../../vault/research/quant-finance-foundations/01-sources/web/S013-bid-ask-spread-wikipedia.md) · [S014](../../../../vault/research/quant-finance-foundations/01-sources/web/S014-survivorship-bias-wikipedia.md) · [S017](../../../../vault/research/quant-finance-foundations/01-sources/web/S017-market-microstructure-wikipedia.md) · [S022](../../../../vault/research/quant-finance-foundations/01-sources/web/S022-order-book-wikipedia.md)

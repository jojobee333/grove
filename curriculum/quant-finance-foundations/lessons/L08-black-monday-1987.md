# Case study: Black Monday 1987

**Module**: M04 · Fat tails and crashes · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O4 · **Atoms**: A071, A072, A073, A074, A075, A076, A077, A078, A079

## Why this matters
19 October 1987 is the standard case study for what a fat tail looks like in real time: a one-day collapse that no normal model had room for, followed by a global spread and a strain on the machinery of the market. It is the evidence behind outcome O4, and a lesson in separating what is documented from what is only guessed.

## Prior knowledge check
1. What does a tail exponent below 2 imply about variance?
2. Name two events cited as fat-tailed.

<details><summary>Answers</summary>

1. Variance is mathematically undefined.
2. For example the 1929 crash and Black Monday in 1987.
</details>

## Core idea
**The run-up.** During a five-year bull market the S&P 500 tripled from 102.42 in August 1982 to 336.77 in August 1987 A071. By late August 1987 the Dow Jones Industrial Average had gained 44 percent in seven months, stoking concerns of an asset bubble A078.

**The week before.** The Dow fell 95.46 points (3.81 percent) on 14 October, another 2.39 percent on 15 October and 4.6 percent on Friday 16 October A079.

**The day.** The Dow finished down 508 points, or 22.6 percent, on 19 October 1987 A072. By the end of the day the S&P 500 had fallen 20 percent and the Wilshire 5000 index had fallen 18 percent A073.

**Plumbing.** Of the 2,257 NYSE-listed stocks, there were 195 trading delays and halts that day A074. Computer and communications systems were overwhelmed. That matters because prices you can see are not always prices you can trade at.

**Global reach.** In the most severe case, New Zealand's stock market fell 60 percent A075.

**The response.** The Federal Reserve's response set a precedent for the central bank's use of liquidity to stem financial crises A076.

**The explanation problem.** Sources list several possible causes for the initial fall, including overvaluation fears, trade deficits, rising interest rates and a declining dollar, without a single settled cause A077. Honest analysis states that the crash is documented but its cause is not.

## Worked example
Use the Dow's one-day record (figures from the sources) to see the scale.

1. Open to close: 2,246.74 to 1,738.74 is a fall of 508 points. 508 / 2,246.74 = 22.6% A072.
2. The previous three sessions: 0.9619 × 0.9761 × 0.954 ≈ 0.8957, so the Dow had already lost about 10% in the three sessions before the crash A079.
3. Suppose (illustratively) that the daily deviation of the index before the event was about 1%. A 22.6% fall is then about 22.6 standard deviations. A normal model assigns that a probability that is effectively zero (around 10⁻¹¹³) A063. The event happened, so the model's distribution was the wrong tool.
4. The halts: 195 / 2,257 = 8.6% of NYSE stocks had trading delays or halts A074. Even a correct probability estimate would not have captured the inability to trade.
5. Contagion: 60% in New Zealand against 22.6% in the US shows how the damage differed across markets A075.

## Try it
1. One blank. On 19 October 1987 the Dow fell ____ percent A072.
2. Two blanks. The S&P 500 fell about ____ percent and the Wilshire 5000 about ____ percent A073.
3. Fresh problem. Name one fact showing that the crash strained trading itself, not only prices.

<details><summary>Solutions</summary>

1. 22.6.
2. 20; 18.
3. 195 of 2,257 NYSE stocks had trading delays or halts, and some orders went unfilled for an hour or more A074.
</details>

## Common mistakes
- **Naming a single cause.** The sources give several candidates and no settled one A077.
- **Treating one crash as a frequency estimate.** It illustrates fat tails; it does not measure them A072.
- **Thinking it was only a US event.** Markets worldwide were hit, with New Zealand down 60 percent A075.
- **Ignoring the run-up.** The market had tripled in five years and gained 44 percent in seven months A071 A078.
- **Assuming prices were tradable.** Halts and overwhelmed systems blocked orders A074.

## Retrieval practice
1. (Recall) By what percentage did the Dow fall on 19 October 1987?
2. (Why) Why is a single crash weak evidence for a tail exponent?
3. (Apply) You compute a daily standard deviation of 1% and see a 20% fall. What does a normal model say, and what should you conclude?

<details><summary>Answers</summary>

1. 22.6 percent, 508 points A072.
2. One observation cannot estimate how often such events occur A077.
3. A normal model treats it as effectively impossible; conclude the model understates tails A063.
</details>

## Summary & links
- The Dow fell 22.6 percent in one day after a long run-up A072 A078.
- The fall spread worldwide and halted trading in many stocks A074 A075.
- Central bank liquidity set a precedent A076; the cause remains unsettled A077.

---

**Atoms**: A071, A072, A073, A074, A075, A076, A077, A078, A079 · ← [Previous](./L07-fat-tails.md) · [Next](./L09-correlation-and-diversification.md) →

Go deeper: [S016](../../../../vault/research/quant-finance-foundations/01-sources/web/S016-black-monday-1987-wikipedia.md) · [S023](../../../../vault/research/quant-finance-foundations/01-sources/web/S023-stock-market-crash-of-1987-federal-reserve-histo.md)

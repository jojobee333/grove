# Fat tails and why normal is not enough

**Module**: M04 · Fat tails and crashes · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O4 · **Atoms**: A063, A064, A065, A066, A067, A068, A069, A070

## Why this matters
Volatility summarises typical spread, but risk lives in the extremes. If returns were exactly normal, a five-standard-deviation day would essentially never happen. Markets have produced such days repeatedly. Understanding fat tails is outcome O4, and it changes how much you trust any risk number built on a bell curve.

## Prior knowledge check
1. What does a standard deviation of 0.01 mean for daily returns?
2. Why is the Sharpe ratio blind to a rare large loss?

<details><summary>Answers</summary>

1. Daily returns typically deviate from their mean by about 1%.
2. It uses only standard deviation, and a rare event barely moves it until it happens.
</details>

## Core idea
**Fat tails.** In a normal distribution, events that deviate from the mean by five or more standard deviations are far less likely than under fat-tailed distributions A063. "Fat-tailed" means the tails decay slowly, so extreme outcomes carry much more probability than a bell curve implies.

**A precise version.** A power-law tail is a fat tail when the tail exponent alpha is below 2, in which case the variance of the distribution is mathematically undefined A064. When variance is undefined, the sample standard deviation does not settle on a stable number as you collect more data. Mandelbrot looked at cotton prices and found a Lévy alpha-stable distribution with alpha = 1.7 A070.

**What it breaks.** The Black–Scholes model is built on a normal distribution, so if returns are fat-tailed it will under-price far out-of-the-money options A065. A related example: if a strategy has an expected one-year return five times its standard deviation, a normal model says failure is less than one in a million, but in practice it may be higher A066. The mistake is not the arithmetic; it is the assumed distribution.

**Why not always fat?** Normal distributions emerge in finance when the factors influencing a price are well-behaved and the central limit theorem applies A067. Sums of many small independent effects look normal. Problems appear when a few large effects dominate.

**Where tails come from.** Historical examples of fat-tailed events include the 1929 crash, Black Monday in 1987, the 2008 financial crisis and the 2010 flash crash A068. Fat tails in market returns also have behavioral origins, such as investor excessive optimism or pessimism leading to large market moves A069.

## Worked example
Under a normal distribution the one-sided probability of falling five or more standard deviations is about 2.9 in 10 million, roughly one in 3.5 million. If daily returns have a standard deviation of 1% (illustrative), a normal-model five-sigma day is a fall of about 5%. In a history of 10,000 trading days, about 40 years, the normal model expects such a fall to happen essentially never: 10,000 × 2.9×10⁻⁷ ≈ 0.003 times A063. Real market histories contain several days like that A068, so the model badly understates the frequency.

Check the tail exponent logic. With alpha = 1.7 A070, a power-law tail has undefined variance A064. Computing a standard deviation from a finite sample still gives a number, but adding more data does not make it converge. Anything built on it, such as the Sharpe ratio or a value-at-risk figure, inherits that fragility.

Then price consequences. If real returns are fatter-tailed than the model, a far out-of-the-money option is worth more than Black–Scholes says A065. The model's normal curve gives away too little for deep crashes.

## Try it
1. One blank. A power-law tail is fat when alpha is below ____ A064.
2. Two blanks. Black–Scholes assumes a ____ distribution, so fat tails make it ____ far out-of-the-money options A065.
3. Fresh problem. When does the central limit theorem make a normal model reasonable?

<details><summary>Solutions</summary>

1. 2.
2. Normal; under-price.
3. When price influences are well-behaved sums of many small effects A067.
</details>

## Common mistakes
- **"Returns are normal, so five-sigma never happens."** Observed fat tails say otherwise A063 A068.
- **"Fat tails mean returns are never normal."** Normality can hold when the central limit theorem applies A067.
- **Trusting a sample standard deviation when the tail exponent is below 2.** Variance is undefined A064.
- **Explaining tails by math alone.** Behavior contributes too A069.

## Retrieval practice
1. (Recall) What tail exponent makes a power-law variance undefined?
2. (Why) Why does fat-tailed risk make Black–Scholes under-price far out-of-the-money options?
3. (Apply) A normal model says a loss has a one-in-a-million chance. What should you suspect?

<details><summary>Answers</summary>

1. Alpha below 2 A064.
2. It assumes a normal distribution, which puts too little probability on extremes A065.
3. That the true probability may be higher, because actual returns are fatter-tailed A066.
</details>

## Summary & links
- Fat tails mean extremes are more likely than a normal curve says A063.
- Alpha below 2 means undefined variance A064; Mandelbrot found 1.7 for cotton A070.
- Normal-based models understate far out-of-the-money risk A065.

---

**Atoms**: A063, A064, A065, A066, A067, A068, A069, A070 · ← [Previous](./L06-sharpe-ratio.md) · [Next](./L08-black-monday-1987.md) →

Go deeper: [S007](../../../../vault/research/quant-finance-foundations/01-sources/web/S007-volatility-finance-wikipedia.md) · [S011](../../../../vault/research/quant-finance-foundations/01-sources/web/S011-fat-tailed-distribution-wikipedia.md)

# Simple, log and geometric returns

**Module**: M02 · Returns and time value · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O2 · **Atoms**: A025, A026, A027, A028, A029, A030, A031, A032

## Why this matters
"I made 10%" is not a complete sentence. Over what period? Including dividends? In which currency? And how do you combine a good year and a bad one? Return arithmetic is the foundation of nearly every later measure, and the mistakes people make here are quiet ones. This lesson serves outcome O2.

## Prior knowledge check
1. A price goes from 80 to 100. What is the percentage change?
2. If something rises 10% and then falls 10%, is it back where it started?

<details><summary>Answers</summary>

1. (100 − 80) / 80 = 25%.
2. No. 1.10 × 0.90 = 0.99, so it is 1% lower.
</details>

## Core idea
**Simple (holding period) return.** For one period, the return is the final value including dividends and interest, minus the initial value, divided by the initial value A025. Buying 100 shares at 10, collecting 0.50 per share in dividends and ending at 9.80 gives a final value of 1,030 and a return of 3% A026. Note how the dividends turn a price fall into a gain.

**Log return.** The logarithmic return is the natural logarithm of the final value divided by the initial value A027. A stock closing at 3.570 and then 3.575 has a log return of ln(3.575/3.570), about 0.14% A028. For small moves it is almost the same as the simple return, which is why the two are often confused.

**Combining periods.** This is where the two differ. Simple returns compound by multiplying growth factors, (1 + R1)(1 + R2) and so on, while log returns over several periods simply add A029. Log returns are convenient for sums; simple returns are what you actually earn and are the right input when you aggregate across assets in a portfolio at one date.

**Average return over time.** The arithmetic average of returns can mislead. For annual returns of 50%, −20%, 30% and −40%, the arithmetic average is +5%, yet the cumulative return is −6.40% and the geometric average is −1.64% a year A030. The geometric average is the constant yearly rate that would compound to the same ending value. A rate over several years relates to an annual rate through 1 + R = (1 + r)^t A032.

**Context matters.** A return depends on the currency in which it is measured: a 2% dollar deposit can show 12.2% when measured in yen if the dollar rises 10% against the yen A031.

## Worked example
Use these closing prices with a dividend of 2 paid in period 2 (illustrative):

| Period | Price | Dividend |
|---|---|---|
| 0 | 100 | |
| 1 | 110 | |
| 2 | 99 | 2 |

Period 1 simple return: (110 − 100)/100 = 10%. Period 2: (99 + 2 − 110)/110 = −8.18% A025.

Cumulative: 1.10 × 0.9182 = 1.0100, so +1.0%. Check directly: ending value including the dividend is 101, from 100 A029.

Log returns: ln(1.10) = 0.0953 and ln(0.9182) = −0.0854. Their sum is 0.0099, and e^0.0099 = 1.0100, the same cumulative growth A027 A029. Adding logs reproduced the multiplication.

Now the 50, −20, 30, −40 sequence: 1.5 × 0.8 × 1.3 × 0.6 = 0.936, so −6.4%. The fourth root of 0.936 is 0.9836, so −1.64% a year A030. Someone quoting "5% average" would be describing a path that lost money.

## Try it
1. One blank. The return that adds across periods is the ____ return A029.
2. Two blanks. Simple returns combine by ____ growth factors, and the constant rate that gives the same final value is the ____ average A029 A030.
3. Fresh problem. A fund returns +20% then −20%. What is the cumulative return, and the log return sum?

<details><summary>Solutions</summary>

1. Log (logarithmic).
2. Multiplying; geometric.
3. 1.2 × 0.8 = 0.96, so −4%. Logs: ln 1.2 + ln 0.8 = 0.1823 − 0.2231 = −0.0408, and e^−0.0408 = 0.96 A029.
</details>

## Common mistakes
- **Averaging returns arithmetically to describe growth.** Use the geometric average for the compound rate A030.
- **Ignoring dividends.** The return includes income as well as price change A025 A026.
- **Adding simple returns across periods.** Multiply the growth factors; only log returns add A029.
- **Dropping the currency.** The same asset has different returns in different currencies A031.
- **Treating the 0.14% log return as different from the simple return.** For small moves they are nearly equal; the gap grows with size A028.

## Retrieval practice
1. (Recall) How is a log return defined?
2. (Why) Why does a −50% return need a +100% return to recover?
3. (Apply) Annual returns are +10% and +21%. What single annual rate gives the same two-year result?

<details><summary>Answers</summary>

1. The natural logarithm of final value divided by initial value A027.
2. Growth factors multiply: 0.5 × 2.0 = 1.0, so recovering needs the factor 2 A029.
3. 1.10 × 1.21 = 1.331; the square root is 1.1537, so about 15.4% a year A032. (This is the geometric average.)
</details>

## Summary & links
- Simple return = (final including income − initial) / initial A025.
- Simple returns multiply across periods; log returns add A029.
- The geometric average, not the arithmetic one, gives the compound rate A030.
- Always state the period, the income included and the currency A031.

---

**Atoms**: A025, A026, A027, A028, A029, A030, A031, A032 · ← [Previous](./L02-derivatives-and-etfs.md) · [Next](./L04-compounding-and-time-value.md) →

Go deeper: [S005](../../../../vault/research/quant-finance-foundations/01-sources/web/S005-rate-of-return-wikipedia.md)

# Compounding and the time value of money

**Module**: M02 · Returns and time value · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O2 · **Atoms**: A033, A034, A035, A036, A037, A038, A039, A040, A041, A042, A043

## Why this matters
A pound today is worth more than a pound next year because you could earn interest on it. That one idea prices bonds, evaluates projects and underlies every discount rate in finance. This lesson turns it into formulas you can compute by hand and in code, supporting outcome O2.

## Prior knowledge check
1. Annual returns are +21% and −10%. What is the geometric average? (Multiply 1.21 × 0.9, then take the square root.)
2. Do simple returns add or multiply across periods?

<details><summary>Answers</summary>

1. 1.21 × 0.9 = 1.089; the square root is 1.0436, so about +4.36% a year.
2. They multiply; log returns add.
</details>

## Core idea
**Interest as compensation.** Interest is paid because it compensates the lender for the loss of use of their money. Invested at a constant rate i, an amount PV grows to FV = PV(1 + i)^n after n periods A033.

**Discounting.** Reverse the arithmetic and you get present value: the value today of a sure amount FV due at time n is FV / (1 + i)^n A034. For several dated cash flows, the present value is the discounted sum of each one, which is the idea behind net present value A035. For instance, 100 now and 105 in one year have the same value to someone who expects 5% interest and zero inflation A036.

**Simple versus compound.** Simple interest never adds earned interest to the principal; compound interest does A038. With n compounding periods per year, the accumulated amount is A = P(1 + r/n)^(nt) A039. The compounding frequency can be yearly, quarterly, monthly, daily or continuous.

**Effective annual rate.** The effective annual rate is the interest accumulated over one year divided by the principal A040. It is how you compare a rate compounded monthly with one compounded yearly. Bonds usually pay interest twice a year, so the compounded yearly rate is higher than the stated rate A041. With continuous compounding the effective annual rate approaches an upper limit, e^r − 1 A043.

**Rule of 72.** Divide 72 by the percentage rate to estimate the doubling time, a rule that appears in Pacioli's 1494 text A042.

**A hazard.** Mixing nominal and real conventions changes results mechanically even when the economics is unchanged A037. Discount nominal cash flows with a nominal rate and real ones with a real rate.

## Worked example
1. Future value: 1,000 at 5% for two years is 1,000 × 1.05 × 1.05 = 1,102.50 A033. For ten years it is 1,000 × 1.05^10 = 1,628.89.
2. Present value: what is 1,000 due in 3 years worth today at 6%? 1,000 / 1.06^3 = 1,000 / 1.1910 = 839.62 A034.
3. Net present value of 100 due in one year and 100 due in two, at 5%: 100/1.05 + 100/1.1025 = 95.24 + 90.70 = 185.94 A035.
4. Effective rate: 12% a year compounded monthly gives (1 + 0.12/12)^12 − 1 = 1.01^12 − 1 = 12.68% A039 A040. Continuous compounding at 12% gives e^0.12 − 1 = 12.75%, the upper limit A043.
5. Rule of 72 at 8%: 72/8 = 9 years. The exact figure is ln 2 / ln 1.08, about 9.01 years A042.
6. Semiannual bond: a stated 5% paid twice a year is worth (1.025)^2 − 1 = 5.0625% effective A041.

## Try it
1. One blank. The present value of FV due at time n is FV divided by (1 + i) to the power ____ A034.
2. Two blanks. Compound interest adds earned interest to the ____, while ____ interest does not A038.
3. Fresh problem. How long does money take to double at 6%, using the Rule of 72?

<details><summary>Solutions</summary>

1. n.
2. Principal; simple.
3. 72 / 6 = 12 years A042.
</details>

## Common mistakes
- **Comparing rates with different compounding.** Convert to effective annual rates first A040.
- **Treating the stated bond rate as the yearly return.** Semiannual payments make the effective rate higher A041.
- **Discounting real cash flows at a nominal rate.** Keep conventions consistent A037.
- **Thinking more frequent compounding has no limit.** It approaches e^r − 1 A043.
- **Using the Rule of 72 for large rates.** It is an estimate, best at moderate rates A042.

## Retrieval practice
1. (Recall) What is the formula for future value after n periods at rate i?
2. (Why) Why is the effective annual rate of a monthly-compounded 12% above 12%?
3. (Apply) What is 5,000 due in 4 years worth today at 5%?

<details><summary>Answers</summary>

1. FV = PV(1 + i)^n A033.
2. Interest earned in earlier months itself earns interest in later months A039 A040.
3. 5,000 / 1.05^4 = 5,000 / 1.2155 = 4,113.51 A034.
</details>

## Summary & links
- FV = PV(1 + i)^n and PV = FV / (1 + i)^n A033 A034.
- NPV is the discounted sum of dated cash flows A035.
- Compare rates by effective annual rate; frequency raises it toward e^r − 1 A040 A043.

---

**Atoms**: A033, A034, A035, A036, A037, A038, A039, A040, A041, A042, A043 · ← [Previous](./L03-returns.md) · [Next](./L05-volatility.md) →

Go deeper: [S006](../../../../vault/research/quant-finance-foundations/01-sources/web/S006-time-value-of-money-wikipedia.md) · [S021](../../../../vault/research/quant-finance-foundations/01-sources/web/S021-compound-interest-wikipedia.md)

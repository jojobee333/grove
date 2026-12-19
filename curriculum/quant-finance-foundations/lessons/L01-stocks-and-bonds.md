# Stocks and bonds

**Module**: M01 · Instruments · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O1 · **Atoms**: A001, A002, A003, A004, A005, A006, A007, A008, A009

## Why this matters
Every number in quantitative finance describes some instrument, and each instrument is a different bundle of rights. If you confuse a share with a bond, you will misread what a return means, where the risk comes from and who gets paid first when things go wrong. This lesson builds the vocabulary for outcome O1. It is education, not advice.

## Prior knowledge check
1. What is the percentage change from 40 to 46?
2. If you lend a friend 100 and they repay 105 a year later, what did the 5 pay for?

<details><summary>Answers</summary>

1. (46 − 40) / 40 = 15%.
2. It paid for the use of your money for a year: interest.
</details>

## Core idea
**Stocks.** Buying stock gives you an ownership share in a company, which is why stocks are also called equities A001. A share earns a return in two ways: dividends, which the company may pay out of profits, and capital gains, which you realise when you sell above your purchase price A002. Dividends on common stock are not guaranteed; a company can cut or eliminate them A003. So "a profitable company pays me" is not a rule.

**Bonds.** A bond is a loan. The issuer pays interest and repays the face (par) value at maturity A005. The interest is the coupon, quoted as a percentage of par. A bond with $1,000 par and a 4.5 percent coupon pays $45 a year, or $22.50 twice a year if paid semiannually A006. Bonds are grouped by time to maturity: one to three years is short-term, four to ten intermediate-term, beyond ten long-term A007. Some bonds are callable, which lets the issuer retire them before maturity A009.

**Who gets paid first.** A bondholder owns no part of the company, but is more likely than a common stockholder to recover some money in bankruptcy A008. The order in failure is bondholders, then preferred stockholders, then common stockholders A004. This priority is why bonds usually carry less price risk than stocks, and also why they usually promise a smaller upside.

A useful mental model: a stock is a claim on whatever is left after everyone else is paid; a bond is a claim on a fixed schedule of payments. Everything else in this course, from volatility to factor models, is a way of measuring how uncertain those claims are.

## Worked example
Two investors each put 1,000 into one year of exposure (numbers are illustrative).

- Investor A buys 25 shares at 40. During the year the company pays 1 per share in dividends and the price rises to 46. Capital gain: 25 × 6 = 150. Dividends: 25 × 1 = 25. Total gain 175 on 1,000, a 17.5% return A002.
- Investor B buys one $1,000-par bond with a 4.5% coupon, paid semiannually. They receive 22.50 twice, 45 in total, and still hold the bond A006. If the issuer defaults, B stands ahead of any stockholder in the queue for what remains A004.

If A's shares had instead fallen to 36, the 4 per share fall is a capital loss of 100; the 25 of dividends offsets only part of it. A's total return would be −7.5%, while B's coupons would still arrive as long as the issuer pays.

## Try it
1. One blank. A bond's face value, repaid at maturity, is called ____ value A005.
2. Two blanks. A stock earns a return through ____ and ____ A002.
3. Fresh problem. A bond has $5,000 par and a 3% coupon paid semiannually. How much is each payment?

<details><summary>Solutions</summary>

1. Par.
2. Dividends; capital gains.
3. Annual coupon 5,000 × 0.03 = 150, so each semiannual payment is 75 A006.
</details>

## Common mistakes
- **"Stocks always pay dividends."** Common dividends are not guaranteed and can be cut or eliminated A003.
- **"A bond gives me a share of the company."** Bondholders are lenders with no ownership rights A008.
- **"Bonds can never lose money."** Issuers can fail, and a callable bond can be retired early A009. Priority only improves your odds of recovery A004.
- **Mixing up the coupon and the return.** The coupon is a fixed cash payment on par value, not the total return you earn if you pay a different price A006.

## Retrieval practice
1. (Recall) What are the two ways a stock earns a return?
2. (Why) Why do bondholders usually recover more than common stockholders in a failure?
3. (Apply) A $1,000 par bond has a 6% coupon paid twice a year. What is each payment?

<details><summary>Answers</summary>

1. Dividends and capital gains A002.
2. They rank ahead of preferred and common holders in the order of claims A004.
3. 1,000 × 0.06 / 2 = 30 A006.
</details>

## Summary & links
- Stock is ownership; its return is dividends plus capital gains A001 A002.
- A bond is a loan with a coupon and par value A005 A006.
- Priority in failure runs bonds, preferred, common A004.

---

**Atoms**: A001, A002, A003, A004, A005, A006, A007, A008, A009 · [Next](./L02-derivatives-and-etfs.md) →

Go deeper: [S001](../../../../vault/research/quant-finance-foundations/01-sources/web/S001-finra-investment-products-stocks.md) · [S002](../../../../vault/research/quant-finance-foundations/01-sources/web/S002-finra-investment-products-bonds.md)

# Numeric hygiene and the pandas workflow

**Module**: M07 · Market mechanics and Python hygiene · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O8 · **Atoms**: A134, A135, A136, A137, A138, A139, A140, A141, A142, A143, A144, A145, A146, A147, A148, A149, A150

## Why this matters
Most quantitative mistakes are not mathematical; they are mechanical: a missing value, a float compared with ==, a default that divides by the wrong number. This lesson collects the numeric and pandas habits that keep analysis honest. It delivers outcome O8.

## Prior knowledge check
1. Does the sample or population standard deviation divide by N−1?
2. What is the simple return of a move from 90 to 91?

<details><summary>Answers</summary>

1. The sample one.
2. 1/90 ≈ 1.11%.
</details>

## Core idea
**Missing values.** NaN values make median, mode and quantiles behave in surprising ways A134. Data with NaNs gives a median of 17.55, but after stripping NaNs the median is 18.75 A135. The sum of map(isnan, data) counts the missing values in a list A136.

**Floating point.** Binary floats store 0.1 as 3602879701896397 / 2**55, which is close to but not exactly one tenth A137. Summing three values of 0.1 may not equal exactly 0.3, so floats should not be compared with == A138. Format specifiers like .2f change displayed digits without changing the stored value A139.

**The statistics module.** It provides mean, fmean, geometric_mean, harmonic_mean, median, mode and quantiles A149.

**pandas.** A pandas Series is a one-dimensional labeled array that can hold data of any type A140. A DataFrame is a two-dimensional table of rows and columns A141. pd.date_range creates a DatetimeIndex that can label the rows of a DataFrame A142. DataFrame.describe() reports count, mean, std, min, quartiles and max for each numeric column A143. Passing a single label to a DataFrame selects a column as a Series A144.

**Returns in pandas.** pct_change on [90, 91, 85] returns NaN, 0.011111 and -0.065934 A145. The first value is NaN because no earlier element exists to compare A146. A series with a gap can be forward-filled with ffill before calling pct_change A147.

**Defaults to watch.** numpy.std defaults to ddof zero, so it divides by N unless you pass ddof=1 A148. For integer arrays numpy.std computes in float64 by default A150.

## Worked example
A daily price list has one missing value: [90, 91, None, 85] (illustrative).

1. As a pandas Series, the gap is NaN. pct_change on the raw series gives NaN for the first value because nothing precedes it A146, and the gap spoils the neighbouring values too.
2. Forward-fill first, giving [90, 91, 91, 85], then pct_change: NaN, 0.0111, 0.0, −0.0659 A147 A145. The forward fill invented a flat day; that is a choice to document, not a fact.
3. Summarize with describe(); remember its std is a sample figure, while numpy.std on the same values divides by N unless ddof=1 is passed A143 A148.
4. Test a computed total with a tolerance, not ==: 0.1 + 0.1 + 0.1 == 0.3 is False A138. Format output with .2f for display only; the stored value is unchanged A139.

Habit list: count missing values first A136, decide how to treat them, record the decision, then compute.

## Try it
1. One blank. The first value of pct_change is ____ A146.
2. Two blanks. numpy.std defaults to ddof ____, so pass ddof=____ for the sample figure A148.
3. Fresh problem. Series [50, 55, 44]. What are the two pct_change values?

<details><summary>Solutions</summary>

1. NaN.
2. 0; 1.
3. 55/50 − 1 = 0.10 and 44/55 − 1 = −0.20 A145.
</details>

## Common mistakes
- **Computing a median with NaNs in the data.** The answer can be wrong without any error A134 A135.
- **Comparing floats with ==.** Use a tolerance A138.
- **Believing .2f rounds the value.** It changes only the display A139.
- **Forgetting numpy's ddof=0 default.** It differs from the sample std A148.
- **Forward-filling without noting it.** It invents data A147.

## Retrieval practice
1. (Recall) What does a DataFrame hold?
2. (Why) Why is the first pct_change value NaN?
3. (Apply) How do you count missing values in a list called data?

<details><summary>Answers</summary>

1. A two-dimensional table of rows and columns A141.
2. No earlier element exists to compare A146.
3. sum(map(isnan, data)) A136.
</details>

## Summary & links
- Handle NaN deliberately and count it first A134 A136.
- Floats are approximate; compare with tolerance A137 A138.
- Know the library defaults, especially ddof A148, and use pct_change with care A145 A146 A147.

---

**Atoms**: A134, A135, A136, A137, A138, A139, A140, A141, A142, A143, A144, A145, A146, A147, A148, A149, A150 · ← [Previous](./L13-microstructure-and-data-bias.md)

Go deeper: [S004](../../../../vault/research/quant-finance-foundations/01-sources/web/S004-10-minutes-to-pandas.md) · [S024](../../../../vault/research/quant-finance-foundations/01-sources/web/S024-numpy-std-reference-documentation.md) · [S025](../../../../vault/research/quant-finance-foundations/01-sources/web/S025-pandas-dataframe-pct-change-reference.md) · [S026](../../../../vault/research/quant-finance-foundations/01-sources/web/S026-python-tutorial-floating-point-arithmetic-issues.md) · [S028](../../../../vault/research/quant-finance-foundations/01-sources/web/S028-python-statistics-module-documentation.md)

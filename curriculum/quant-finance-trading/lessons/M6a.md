# Lesson M6a: Python Setup and Market Data Acquisition

**Course:** Quantitative Financial Analysis and Trading Fundamentals
**Module:** M6 | Weeks 14–15 | Lesson 1 of 3 | 100-Level
**Estimated Time:** 55 minutes

---

## Learning Objectives

By the end of this lesson, you will be able to:

1. **Set up** a Python environment with the core quantitative finance libraries
2. **Download** historical OHLCV data using `yfinance` with correct parameters
3. **Describe** the structure of a pandas DataFrame for time series data
4. **Explain** why adjusted close prices are required for return calculations
5. **Apply** data cleaning techniques to handle missing values and outliers
6. **Retrieve** data for multiple tickers simultaneously and access per-ticker data

---

## 1. Setting Up the Quantitative Python Environment

### 1.1 Why Python for Quantitative Finance?

Python has become the dominant language for quantitative analysis because:
- **pandas:** Exceptional time series data handling with date-aware indexing
- **NumPy:** Fast vectorized numerical operations essential for large datasets
- **matplotlib / seaborn:** High-quality financial charts with minimal code
- **yfinance / pandas-datareader:** Free access to decades of market data
- **scipy / statsmodels:** Statistical testing, regression, cointegration tests
- **scikit-learn:** Machine learning pipeline integration

For small-to-medium strategies, Python is the complete toolkit. Only at high-frequency or institutional scale does performance require C++ or Julia.

### 1.2 Installation

**Option A — Anaconda (recommended for beginners):**
Anaconda is a Python distribution that pre-installs most scientific libraries.
- Download from: anaconda.com
- Installs: Python, Jupyter Lab, NumPy, pandas, matplotlib in one step

**Option B — pip:**
```bash
pip install pandas numpy matplotlib yfinance scipy statsmodels
```

**Verify the installation:**
```python
import pandas as pd
import numpy as np
import yfinance as yf
import matplotlib.pyplot as plt

print(pd.__version__)   # Should be 1.5+ or 2.x
print(yf.__version__)   # Should be 0.2+
```

### 1.3 Jupyter Lab vs. VS Code

Both are valid environments. Jupyter Lab has interactive cells, which is ideal for exploratory analysis. VS Code with the Jupyter extension provides both notebook and script capabilities. For building production backtests, a `.py` script is cleaner. For exploration, `.ipynb` notebooks are preferred.

---

## 2. Downloading Data with yfinance

### 2.1 The Basic Download

```python
import yfinance as yf

# Download AAPL for the last 5 years
ticker = yf.Ticker("AAPL")
data = ticker.history(period="5y")

print(data.head())
print(data.shape)   # (number of rows, number of columns)
```

Output preview:
```
            Open    High     Low   Close    Volume  Dividends  Stock Splits
Date
2019-07-15  200.1  204.3  198.6  202.5  23456789        0.0           0.0
2019-07-16  201.0  202.5  197.4  199.8  28901234        0.0           0.0
...
```

### 2.2 Downloading With Explicit Date Ranges

```python
import yfinance as yf

data = yf.download(
    tickers="AAPL",
    start="2010-01-01",
    end="2024-01-01",
    progress=False    # Suppress download progress bar
)

print(f"Shape: {data.shape}")          # (3521, 6) approximately
print(f"Date range: {data.index[0]} to {data.index[-1]}")
print(f"Columns: {data.columns.tolist()}")
```

Columns returned: `['Adj Close', 'Close', 'High', 'Low', 'Open', 'Volume']`

### 2.3 Key Parameters Explained

| Parameter | Values | Notes |
|-----------|--------|-------|
| `start` | date string "YYYY-MM-DD" | Inclusive |
| `end` | date string "YYYY-MM-DD" | Exclusive (use day after intended end) |
| `period` | "1d", "5d", "1mo", "3mo", "6mo", "1y", "2y", "5y", "10y", "ytd", "max" | Alternative to start/end |
| `interval` | "1m", "5m", "15m", "30m", "60m", "1d", "1wk", "1mo" | Data frequency |
| `progress` | True/False | Whether to show a progress bar |

For most backtesting purposes: daily data (`interval="1d"`) is the correct choice.

---

## 3. Understanding the Data Structure

### 3.1 pandas DataFrame for Time Series

A pandas DataFrame is a 2D table where:
- **Rows** are indexed by date (a `DatetimeIndex`)
- **Columns** are OHLCV fields (Open, High, Low, Close, Volume) plus Adj Close

```python
# Inspect the index
print(type(data.index))         # <class 'pandas.core.indexes.datetimes.DatetimeIndex'>
print(data.index.freq)          # B (Business days)
print(data.index[:3])           # First 3 dates

# Inspect columns
print(data.dtypes)
```

Output:
```
Adj Close    float64
Close        float64
High         float64
Low          float64
Open         float64
Volume         int64
dtype: object
```

### 3.2 Accessing Data

```python
# Access a single column (returns a pandas Series)
close_prices = data['Close']
adj_close    = data['Adj Close']

# Access a single row by date
row = data.loc['2023-01-03']

# Access a range of dates
subset = data.loc['2022-01-01':'2022-12-31']

# Access the last n rows
last_20 = data.tail(20)

# Compute daily returns from Adj Close
returns = data['Adj Close'].pct_change()
print(returns.head())
```

---

## 4. Adjusted vs. Raw Close Prices

### 4.1 What Adjustment Means

Raw (unadjusted) close prices show the actual market price on each day. However, corporate actions create discontinuities that distort return calculations:

**Stock splits:** If AAPL splits 4-for-1, the raw price drops from $400 to $100 on the split date — a "loss" of 75% that never actually happened. An investor holding 100 shares at $400 now holds 400 shares at $100 — same total value.

**Dividends:** When a stock pays a $2.00 dividend, its price typically drops by approximately $2.00 on the ex-dividend date. A raw price series shows this as a loss, even though the investor received the $2.00 in cash.

**Adjusted close prices** retroactively scale all historical prices to account for these events, creating a continuous price series that accurately reflects investment returns.

### 4.2 Return Calculation Requires Adjusted Prices

**Example:** AAPL closes at $400 on day $t$. Splits 4:1 overnight. Opens at $100 on day $t+1$ (raw price).

Using raw Close:
$$r_t = \frac{100 - 400}{400} = -75\%$$
This is **wrong** — no investor lost 75%. The return was actually approximately 0%.

Using Adj Close: The adjusted series retroactively divides all pre-split prices by 4, so the adjusted close on day $t$ is $100, and the return is:
$$r_t = \frac{100 - 100}{100} = 0\%$$
**Correct.**

**Rule: Always use `Adj Close` for computing returns, signals, and indicators. Never use raw `Close` for return calculations.**

### 4.3 yfinance and Auto-Adjustment

When using `yf.download()`, the returned `Adj Close` column is already adjusted. When using `ticker.history()`, all returned prices are pre-adjusted by default. Verify:

```python
# Check: Adj Close and Close should be equal on the most recent date
# (no adjustment needed for the current price)
print(data[['Close', 'Adj Close']].tail(3))
# Typically identical for the last few trading days
# But will differ for prices from years ago if splits/dividends occurred
```

---

## 5. Data Cleaning and Quality Checks

Real market data has imperfections. Before running any backtest, clean and validate the data.

### 5.1 Checking for Missing Values

```python
# Count missing values per column
print(data.isnull().sum())

# View rows with any missing values
missing_rows = data[data.isnull().any(axis=1)]
print(f"Rows with missing data: {len(missing_rows)}")
```

Causes of missing data:
- **Market holidays:** Trading halts for national holidays (correct — don't fill)
- **Suspended trading:** Stock temporarily halted (may need special handling)
- **Data feed gaps:** Provider errors (should be filled or flagged)

### 5.2 Handling Missing Values

```python
# Strategy 1: Forward-fill (use last known price)
# Appropriate when missing data is due to short trading halts
data_filled = data.ffill()

# Strategy 2: Drop rows with missing data
# Appropriate when missing data is sporadic and minimal
data_clean = data.dropna()

# Strategy 3: Check missing proportion before deciding
missing_pct = data.isnull().mean() * 100
print(missing_pct)
# If < 1% missing: forward-fill or drop; if > 5%: investigate the data source
```

### 5.3 Detecting Outliers in Price Data

Price spikes (sudden large one-day moves followed by an immediate reversal) often indicate data errors.

```python
returns = data['Adj Close'].pct_change()

# Flag returns more than 5 standard deviations from mean
mean_ret  = returns.mean()
std_ret   = returns.std()
outliers  = returns[abs(returns - mean_ret) > 5 * std_ret]

print(f"Suspected outlier dates:")
print(outliers)
```

**Caution:** Not all extreme returns are errors. AAPL may legitimately move 20% on a major product announcement. Verify large returns against news before removing them.

---

## 6. Multiple Tickers

### 6.1 Downloading Multiple Tickers at Once

```python
import yfinance as yf

tickers = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META']

data = yf.download(
    tickers=tickers,
    start='2015-01-01',
    end='2024-01-01',
    progress=False
)

print(data.shape)        # (rows, 5 columns × 6 fields = 30 columns)
print(data.columns[:6])  # MultiIndex: (field, ticker)
```

### 6.2 Navigating Multi-Ticker Data

When downloading multiple tickers, yfinance returns a DataFrame with a multi-level column index:

```python
# Access all Adj Close prices for all tickers
adj_close = data['Adj Close']
print(adj_close.head())
#               AAPL    AMZN   GOOGL    META    MSFT
# Date
# 2015-01-02  105.3  312.6   523.4   78.4   40.1
# 2015-01-05  102.4  308.9   521.1   76.9   39.8

# Access all data for a single ticker
aapl_data = data.xs('AAPL', axis=1, level=1)
print(aapl_data.columns)  # Index(['Adj Close', 'Close', 'High', 'Low', 'Open', 'Volume'])

# Compute returns for all tickers at once
returns = adj_close.pct_change()
print(returns.head())
```

### 6.3 Computing Cross-Sectional Statistics

```python
# Average daily return across all tickers
avg_daily_return = returns.mean()
print(avg_daily_return)

# Annualized volatility for each ticker
ann_vol = returns.std() * (252 ** 0.5)
print(ann_vol)

# Correlation matrix between all tickers
corr_matrix = returns.corr()
print(corr_matrix.round(3))
```

---

## 7. A Complete Data Acquisition Template

Here is a reusable template for all backtesting sessions:

```python
import pandas as pd
import numpy as np
import yfinance as yf

# === CONFIGURATION ===
TICKERS   = ['AAPL', 'MSFT', 'GOOGL']
START     = '2015-01-01'
END       = '2024-01-01'

# === DOWNLOAD ===
raw = yf.download(tickers=TICKERS, start=START, end=END, progress=False)

# === EXTRACT ADJ CLOSE ===
prices = raw['Adj Close'].copy()

# === CLEAN ===
# Forward-fill up to 3 days of missing data
prices = prices.ffill(limit=3)
# Drop any remaining rows with NaN
prices = prices.dropna()

# === VALIDATE ===
print(f"Shape: {prices.shape}")
print(f"Date range: {prices.index[0].date()} to {prices.index[-1].date()}")
print(f"Missing values: {prices.isnull().sum().sum()}")

# === COMPUTE RETURNS ===
returns = prices.pct_change().dropna()
print(f"\nAnnualized returns:")
print((returns.mean() * 252).round(4))
print(f"\nAnnualized volatility:")
print((returns.std() * np.sqrt(252)).round(4))
```

Run this template at the start of every backtesting session to validate data quality before writing strategy logic.

---

## Key Takeaways

- The core quant Python stack: pandas, NumPy, matplotlib, yfinance; installable via pip or Anaconda
- `yf.download(ticker, start, end)` is the standard method for retrieving daily OHLCV data
- pandas DataFrame uses a DatetimeIndex; `data['Adj Close']` returns a time-indexed Series
- Always use Adj Close for returns — raw Close prices are distorted by splits and dividends
- Data cleaning: check `isnull().sum()`, forward-fill short gaps, detect outliers with Z-scores
- For multiple tickers: `yf.download(['AAPL', 'MSFT'], ...)` returns multi-level columns; access with `data['Adj Close']`

---

## Exercises

**Exercise 1:** Write Python code that:
- (a) Downloads 10 years of daily data for SPY (S&P 500 ETF)
- (b) Prints the shape, date range, and column names
- (c) Verifies there are no missing values
- (d) Computes the total return from start to end using Adj Close

**Exercise 2:** You download data for a thinly traded small-cap stock and find that 8% of rows have missing values in the Volume column. Outline your data quality investigation process: what would you check, and what decision would you make about whether to use this stock in your strategy?

**Exercise 3:** Write Python code that downloads 5 years of daily data for AAPL, MSFT, AMZN, and GOOGL, computes the annualized return and annualized volatility for each, and prints a summary table showing: ticker, annualized return (%), annualized volatility (%), and Sharpe ratio (assume risk-free rate = 4%).

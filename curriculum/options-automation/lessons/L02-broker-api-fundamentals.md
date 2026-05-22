# Broker API Fundamentals — Market Data and Order Infrastructure

**Module**: M01 · The Automation Foundation  
**Type**: core  
**Estimated time**: 22 minutes  
**Claims**: CA02

---

## Think of it this way

Imagine a trading floor from old movies — a room full of people shouting buy and sell orders, physically handing slips of paper. You, as an automated trader, need to participate in that market without being physically present.

A broker API is your remote connection to that floor. Instead of shouting, you send structured HTTP requests. Instead of a slip of paper, you send JSON. The broker's system translates your digital request into the same real-world market activity as if you were there in person.

The API has two "desks": the **data desk** (give me quotes, option chains, my current positions) and the **order desk** (place this trade, cancel that order).

---

## The core idea

An API (Application Programming Interface) is a standardised way for two programs to communicate. Broker APIs expose two main capabilities:

1. **Market data**: option chain quotes, underlying prices, Greeks, bid/ask spreads, IV
2. **Order management**: place orders, cancel orders, check order status, view positions

Every automated options system is essentially a loop that:
1. Reads market data from the API
2. Evaluates whether entry or exit conditions are met
3. Sends order instructions to the API
4. Reads the updated position state

## Authentication

Before your code can access any API, the broker must know you are who you say you are. Most modern brokers use one of two authentication methods:

**API Key + Secret** (simpler, common for paper trading):
```python
import requests

headers = {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
}

response = requests.get(
    "https://api.example-broker.com/v1/quotes",
    headers=headers,
    params={"symbol": "AAPL"}
)
```

**OAuth 2.0** (more secure, common for live trading):
- You exchange a refresh token for a short-lived access token
- Access tokens expire (typically 30 minutes to 24 hours)
- Your system must handle token refresh automatically

> **Security note**: Never hardcode API keys in your code. Store them in environment variables or a secrets manager. A leaked API key gives someone full control of your brokerage account.

```python
import os

API_KEY = os.environ["BROKER_API_KEY"]    # correct
API_KEY = "sk-abc123..."                   # NEVER do this
```

## The request/response cycle

Every API interaction follows the same pattern:

```
Your code → HTTP Request → Broker API server
Your code ← HTTP Response ← Broker API server
```

A response includes:
- **Status code**: 200 (success), 400 (your request was malformed), 401 (authentication failed), 429 (rate limit exceeded), 500 (broker server error)
- **Body**: JSON data containing the requested information or confirmation

```python
response = requests.get("https://api.broker.com/v1/options/chain", 
                        headers=headers,
                        params={"symbol": "SPY", "expiration": "2026-06-20"})

if response.status_code == 200:
    chain_data = response.json()
    print(f"Fetched {len(chain_data['options'])} contracts")
elif response.status_code == 429:
    print("Rate limit hit — wait before retrying")
else:
    print(f"Error: {response.status_code} — {response.text}")
```

## Rate limits

Broker APIs limit how many requests you can make per minute to prevent overload. Common limits are 60–120 requests per minute for market data, and 10–20 for order operations.

Your automated system must respect these limits. Exceeding them results in temporary bans (your requests are rejected for a period). Always add a small delay between requests and implement exponential backoff for retries:

```python
import time

def fetch_with_retry(url, headers, params, max_retries=3):
    for attempt in range(max_retries):
        response = requests.get(url, headers=headers, params=params)
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 429:
            wait_seconds = 2 ** attempt  # 1, 2, 4 seconds
            time.sleep(wait_seconds)
        else:
            raise Exception(f"API error: {response.status_code}")
    raise Exception("Max retries exceeded")
```

## Paper trading vs. live trading

All serious brokers offer a **paper trading** (simulated) environment alongside the live environment. Paper trading uses real market data but fake money — orders are simulated, not executed.

**Always develop and test your automated system in paper trading before going live.** A bug in your order logic in paper trading costs you nothing. The same bug in live trading could blow up a position in seconds.

Most broker APIs use the same endpoints for paper and live — just different base URLs and different credentials.

## Common beginner mistakes

**Mistake 1 — Storing API credentials in source code**  
Hardcoding API keys is a critical security vulnerability. If your code is ever pushed to a public GitHub repository, your credentials are compromised immediately. Use environment variables (`os.environ`) or a `.env` file that is listed in `.gitignore`.

**Mistake 2 — Not handling API errors**  
Beginners write code that assumes the API always returns 200. In production, API calls fail: the market is closed, the broker is experiencing issues, your request was malformed. Every API call in your automated system needs error handling — what should happen when a request fails?

**Mistake 3 — Starting with live trading before validating in paper trading**  
Even if your strategy logic is correct, your API integration code will have bugs. Maybe you're sending order quantities of 10 instead of 1. Maybe your limit price calculation is off by a factor of 100. Paper trading lets you find these bugs safely. Expect to spend 2–4 weeks in paper trading before going live.

---

## Key points

- Broker APIs expose two capabilities: market data and order management
- Authentication: use API keys or OAuth 2.0; never hardcode credentials — use environment variables
- Every API interaction is a request/response cycle; handle non-200 status codes explicitly
- Rate limits are real — implement delays and exponential backoff for retries
- Always build and test in paper trading before deploying with live capital

---

*[← Previous lesson: Why Automate](./L01-why-automate.md)*  
*[Next lesson: Fetching and Parsing an Option Chain →](./L03-fetching-option-chain.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
# The Complete Automated System — Putting It All Together

**Module**: M04 · Automation in Practice  
**Type**: synthesis  
**Estimated time**: 30 minutes  
**Claims**: CA12

---

## Think of it this way

Think of a well-maintained factory production line. Each station does one job: raw materials in, finished components out, assembled product checked, packed, and shipped. If any station breaks, a light turns red, the line halts, and a human investigates. No station tries to do another's job, and no product ships without passing quality control.

Your automated trading system is the same. Each component you've built (signal generation, order execution, position tracking, risk management, rolling) is a station on the line. The main event loop connects them in sequence. Monitoring lights tell you when a station is failing. And there's always a manual kill switch.

This final lesson assembles all components into a working system and covers the discipline needed to deploy it safely.

---

## The core idea

A complete automated options system has five layers running in a coordinated loop:

1. **Signal check** — is it time to open a new position? (L04)
2. **Entry execution** — assemble and submit the order (L03, L05, L06)
3. **Position management** — track open positions, check exits (L07)
4. **Risk enforcement** — verify all positions pass risk limits (L08, L09)
5. **Roll management** — identify and execute qualifying rolls (L10)

Each layer is independent. Each can be tested and debugged in isolation. The main loop calls them in sequence on each trading day.

## The main event loop

```python
import time
from datetime import date

def run_trading_system(
    strategy_params: dict,
    account_value: float,
    headers: dict,
    mode: str = "paper"     # "paper" or "live"
) -> None:
    """
    Main event loop for the automated options system.
    
    Runs once per trading day. In production, scheduled via cron at 9:35 AM EST
    (5 minutes after market open to let opening prints settle).
    
    Args:
        strategy_params: Strategy configuration (delta targets, DTE, limits, etc.)
        account_value: Current account value (refreshed from broker at start)
        headers: Authenticated API headers (refreshed via refresh_auth())
        mode: "paper" for paper trading, "live" for real money
    """
    today = date.today()
    print(f"\n{'='*60}")
    print(f"Running trading system — {today} — Mode: {mode.upper()}")
    print(f"{'='*60}")
    
    # Step 0: Safety checks before doing anything
    starting_value = load_starting_value()   # saved at start of each week
    hard_stop = check_hard_stops(account_value, starting_value)
    
    if hard_stop["halt"]:
        print(f"HALT: {hard_stop['reason']}")
        send_alert(f"Trading system halted: {hard_stop['reason']}")
        return
    
    # Step 1: Refresh position register with current market prices
    register = load_position_register()
    register = refresh_all_positions(register, headers)
    
    # Step 2: Portfolio-level Greek check
    portfolio_greeks = calculate_portfolio_greeks(register)
    delta_check = check_delta_limits(portfolio_greeks)
    
    print(f"Portfolio delta: {portfolio_greeks['delta']:+.1f} | "
          f"Daily theta: ${portfolio_greeks['theta']:+.2f} | "
          f"Status: {delta_check['status'].upper()}")
    
    if delta_check["status"] == "alert":
        send_alert(f"Delta alert: {delta_check['message']}")
    
    # Step 3: Check open positions for exits and rolls
    for position_id, position in list(register.items()):
        
        # Exit at profit target (50% of max profit)
        pnl_pct = position.unrealized_pnl / position.entry_net_credit * 100
        if pnl_pct >= 50:
            print(f"Closing {position.underlying} at {pnl_pct:.0f}% profit")
            execute_close(position, headers)
            del register[position_id]
            continue
        
        # Exit at stop loss
        if check_stop_loss(position):
            print(f"Stop loss: closing {position.underlying}")
            execute_close(position, headers)
            del register[position_id]
            continue
        
        # Check for roll
        roll_check = should_roll(position)
        if roll_check["should_roll"]:
            available_credit = estimate_roll_credit(
                position.underlying, strategy_params, position, headers=headers
            )
            if available_credit >= strategy_params["min_roll_credit"]:
                print(f"Rolling {position.underlying} — credit ${available_credit:.2f}")
                execute_roll(position, build_new_order(position, strategy_params, headers), 
                             headers, register)
            else:
                print(f"No roll credit for {position.underlying} — closing")
                execute_close(position, headers)
                del register[position_id]
    
    # Step 4: Check entry signal for new positions
    portfolio_check = check_portfolio_limits(
        register, 
        new_position_max_loss=estimate_max_loss(strategy_params),
        account_value=account_value
    )
    
    if portfolio_check["approved"]:
        signal = check_entry_signal(strategy_params["underlying"], strategy_params, headers)
        
        if signal["fire"]:
            print(f"Entry signal: {signal['reason']}")
            new_position = enter_position(
                strategy_params, account_value, headers, mode=mode
            )
            if new_position:
                register[new_position.position_id] = new_position
        else:
            print(f"No entry: {signal['reason']}")
    else:
        print(f"No new entry: {portfolio_check['reason']}")
    
    # Step 5: Save state and report
    save_position_register(register)
    print_daily_summary(register, portfolio_greeks)
    print(f"\nSystem run complete — {len(register)} open positions\n")
```

## Paper trading deployment checklist

Before switching from paper to live, complete every item:

```
PAPER TRADING CHECKLIST
───────────────────────────────────────────────────────────
[ ] Signal logic tested: signal fires at the right IV rank thresholds
[ ] Order submission tested: combo orders submit and fill correctly  
[ ] Position tracking verified: register matches broker account positions
[ ] Stop loss tested: positions close when loss threshold is hit
[ ] Roll logic tested: rolls execute when DTE ≤ 7 and credit is available
[ ] Portfolio limits enforced: system refuses entry when at max positions
[ ] Delta limits tested: alert fires when delta exceeds threshold
[ ] Hard stops tested: system halts when daily/drawdown limits hit
[ ] Logging verified: every order, fill, and decision is logged
[ ] Manual kill switch tested: can halt the system manually in < 60 seconds
[ ] Alert notifications verified: alerts arrive when expected
[ ] 30+ days of paper trading completed with positive expectancy
───────────────────────────────────────────────────────────
All items must be checked before switching to mode="live"
```

## Monitoring and alerting

A system that runs silently and fails is more dangerous than a system that doesn't run:

```python
def send_alert(message: str, level: str = "warning") -> None:
    """
    Send an alert to your monitoring channel.
    level: "info", "warning", "critical"
    
    Implementation: email, Slack, SMS — pick one and make it reliable.
    """
    # Example: send to a webhook
    import requests as req
    req.post(
        os.environ["ALERT_WEBHOOK_URL"],
        json={"text": f"[{level.upper()}] {message}"}
    )
    print(f"Alert sent: {message}")


# Events that must always trigger an alert:
ALERT_EVENTS = [
    "Hard stop triggered (daily/drawdown limit)",
    "Order rejected by broker",
    "Position fill not confirmed within 2 minutes",
    "API authentication failure",
    "Position register mismatch with broker account",
    "Delta alert threshold breached",
    "Exception in main loop (unhandled error)"
]
```

## Common failure modes in production

| Failure Mode | Symptom | Prevention |
|---|---|---|
| API auth expiry | All orders rejected with 401 | Refresh token before each run; alert on auth failure |
| Rate limit hit | Requests return 429 | Add exponential backoff; reduce polling frequency |
| Partial fill left open | Position has 2 of 4 legs | Always verify all legs filled; cancel and retry if not |
| Stale position data | P&L calculations wrong | Refresh positions at start of every loop |
| System crash mid-roll | Close executed but no new open | Check for orphaned close orders at startup; log roll steps atomically |

## Common beginner mistakes

**Mistake 1 — Going live before 30+ days of paper trading**  
Paper trading feels boring once you understand the strategy. "It's working on paper, I'm confident." But paper trading reveals edge cases: API errors, unexpected order rejections, quote data gaps, earnings dates that sneak through the buffer. Run paper long enough to encounter at least one edge case in each failure mode category.

**Mistake 2 — Running without monitoring — the "silent failure" trap**  
The system runs on a cloud server. An API key expires. All orders are silently rejected. The system logs "Order rejected" but no human sees it. Positions roll into expiry unmanaged. Set up alerts for every failure condition and test them before going live. If you can't be alerted, you can't be safely absent.

**Mistake 3 — Not having a manual kill switch**  
Automation is powerful until the market does something you didn't model. A flash crash, a circuit breaker halt, a volatility event that breaks your assumptions — in any of these cases, you need to halt all automated activity within seconds. Implement a kill switch (a flag file, an environment variable, a simple REST endpoint) that stops the main loop. Test it. Know exactly how to trigger it at 2am on your phone.

---

## Key points

- The main loop runs in five stages: safety checks → position refresh → exits/rolls → entry signal → save state
- Never skip the hard stop check at the top of every loop — it can prevent catastrophic losses
- Paper trade for 30+ days minimum; verify every edge case before switching to live mode
- Every significant system event (fill, rejection, alert, halt) must be logged and monitored
- Build and test your manual kill switch before going live — you will need it eventually

---

*[← Previous lesson: Backtesting](./L11-backtesting.md)*  
*[↑ Back to course: Options Automation](../course.json)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-automation/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].
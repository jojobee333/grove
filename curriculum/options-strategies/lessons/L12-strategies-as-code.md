# Strategies as Code — The Bridge to Automation

**Module**: M04 · Volatility Strategies and Automation Hooks  
**Type**: applied  
**Estimated time**: 25 minutes  
**Claims**: CLAIM-S06

---

## Think of it this way

Imagine you're teaching a friend to trade your strategy while you're on holiday. You can't just say "use your judgment" — they'll make different decisions than you would. You need to write down every rule explicitly: when to enter, what to buy, when to take profit, when to cut the loss, how much to risk.

Encoding strategies as code is exactly that process — writing the rules down so clearly and precisely that a computer (or a less experienced person) could follow them exactly. If you can't express your strategy as unambiguous code, you don't have a strategy yet. You have an intuition.

---

## The core idea

Every options strategy taught in this course is, at its core, a set of rules. An entry condition, a position structure, a set of exit conditions, and risk parameters. These rules exist in your head when you trade manually. Automation means encoding those rules explicitly — in code — so a system can execute them without you being present. This lesson is the conceptual bridge between the strategy tier and the automation tier. Before you write a single line of Python, you must be able to express every strategy as a clean, unambiguous rule set.

## The universal strategy template

Every strategy can be expressed in five components:

```
Strategy: [Name]
1. Entry signal: [Condition that triggers opening the position]
2. Position structure: [Exact legs, strikes, expirations]
3. Exit: profit target [Condition or price to close for profit]
4. Exit: stop loss [Condition or price to close for loss]
5. Risk parameters: [Max position size, allocation limits]
```

## Covered call as code

```python
# COVERED CALL STRATEGY DEFINITION
strategy = {
    "name": "covered_call",
    "entry": {
        "condition": "owns_100_shares AND iv_rank > 30 AND delta_short_call <= 0.30",
        "structure": {
            "sell": {"type": "call", "delta": 0.30, "expiry": "next_monthly"}
        }
    },
    "exit": {
        "profit_target": "option_value <= 0.10 OR days_to_expiry <= 2",
        "stop_loss": "option_value >= entry_credit * 2",
        "roll_condition": "days_to_expiry <= 7 AND underlying_not_challenged"
    },
    "risk": {
        "max_allocation_pct": 5.0,  # Max 5% of portfolio per covered call
        "avoid_during": ["earnings_within_7_days", "major_economic_events"]
    }
}
```

## Iron condor as code

```python
# IRON CONDOR STRATEGY DEFINITION
strategy = {
    "name": "iron_condor",
    "entry": {
        "condition": "iv_rank > 50 AND underlying_in_range",
        "structure": {
            "sell_put": {"delta": 0.16, "expiry": "next_monthly"},
            "buy_put":  {"delta": 0.05, "expiry": "next_monthly"},
            "sell_call": {"delta": 0.16, "expiry": "next_monthly"},
            "buy_call":  {"delta": 0.05, "expiry": "next_monthly"},
            "wing_width": 5  # Points between long and short on each side
        }
    },
    "exit": {
        "profit_target": "current_credit <= entry_credit * 0.50",
        "stop_loss": "threatened_side_value >= threatened_side_entry * 2",
        "days_to_expiry_close": 7  # Close all positions with < 7 DTE
    },
    "risk": {
        "max_allocation_pct": 10.0,
        "max_concurrent_condors": 3
    }
}
```

## Straddle as code

```python
# LONG STRADDLE STRATEGY DEFINITION
strategy = {
    "name": "long_straddle",
    "entry": {
        "condition": "iv_rank < 30 AND expected_catalyst_within_days <= 14",
        "structure": {
            "buy_call": {"delta": 0.50, "expiry": "nearest_monthly"},
            "buy_put":  {"delta": -0.50, "expiry": "nearest_monthly"}
        }
    },
    "exit": {
        "profit_target": "straddle_value >= entry_debit * 1.50",  # 50% profit
        "stop_loss": "straddle_value <= entry_debit * 0.50",      # 50% loss
        "days_to_expiry_close": 14                                # Close before final 2 weeks
    },
    "risk": {
        "max_allocation_pct": 3.0,  # Lower allocation — debit strategy
        "avoid_entry": "iv_rank > 50"  # Never buy when IV is expensive
    }
}
```

## Common beginner mistakes

**Mistake 1 — Having an incomplete strategy definition**  
"I'll buy a straddle when I think a big move is coming" is not a strategy — it's a vague intention. Where's the entry condition? How do you define "big move coming"? What's your profit target? When do you cut the loss? Incomplete strategies lead to inconsistent decisions under pressure. Force yourself to fill in every slot of the five-component template.

**Mistake 2 — Setting profit targets and stop losses in percentage terms without knowing dollar impact**  
"50% profit target" on a straddle costing $585 means closing at $292.50 gain per contract. Run 5 contracts and that's $1,462 in profit — or $1,462 in loss if the stop fires. Make sure you understand the dollar amounts, not just the percentages. Your position size should be set based on the maximum dollar loss you can tolerate.

**Mistake 3 — Deploying a coded strategy without backtesting the encoded rules**  
Beginners will encode a strategy into code and immediately deploy it live because "I've been using this strategy for months." But encoding a strategy often reveals edge cases you never consciously handled: what happens at earnings? What if IV is exactly 30? These corners only become visible through testing against historical data. Always backtest the encoded rules — not your memory of the strategy.

---

## Why this encoding matters

**Disambiguation**: When you encode a strategy as rules, you are forced to make every decision explicit. "I'll exit when it feels right" becomes an illegal instruction. Systems require specificity — and that specificity forces you to think through edge cases you would otherwise ignore.

**Consistency**: A rule-based system applies the same logic on the 1,000th trade that it applied on the first. Human traders drift — they override their rules when uncomfortable, they hesitate, they size up on high-conviction trades. Automation removes these biases by definition.

**Backtestability**: Once a strategy is encoded as rules, you can test those exact rules against historical data before deploying live capital. This is the core of the automation track (Course 3).

## The three required exit conditions

Every automated strategy must have all three exit conditions defined before deployment:

1. **Profit target** (when to close for a win)
2. **Stop loss** (when to close for a loss)
3. **Time-based exit** (close before a specific DTE to avoid gamma risk)

A strategy missing any of these three is incomplete and should not be deployed.

## Key points

- Every strategy = entry condition + position structure + profit target + stop loss + risk parameters
- Covered call, iron condor, straddle — all expressible as explicit rule dictionaries
- Encoding strategies as rules forces disambiguation; systems require specificity humans can avoid
- Three required exit types: profit target, stop loss, time-based close
- Strategies without all three exit conditions defined are incomplete — do not deploy them

---

*[← Previous lesson: The Strangle](./L11-strangle.md)*  
*[Continue to Course 3: Options Automation →](../../options-automation/)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].